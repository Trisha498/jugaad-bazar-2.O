
import React, { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Repeat2,
  Search,
  Package,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Clock,
  LoaderCircle,
  RefreshCw,
  AlertCircle,
  MessageSquare,
  X,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./Exchange.css";

const IMAGE_BASE = "http://localhost:5000";

const getImage = (image) => {
  if (!image) return "";

  const path =
    typeof image === "string" ? image : image.url || image.path;

  if (!path) return "";
  return path.startsWith("http") ? path : `${IMAGE_BASE}${path}`;
};

const getId = (value) =>
  String(value?._id || value?.id || value || "");

const formatPrice = (price) =>
  `₹${Number(price || 0).toLocaleString("en-IN")}`;

const statusClass = (status) =>
  String(status || "Requested").toLowerCase();

const Exchange = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [tab, setTab] = useState("browse");
  const [products, setProducts] = useState([]);
  const [myProducts, setMyProducts] = useState([]);
  const [exchanges, setExchanges] = useState([]);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [offeredProduct, setOfferedProduct] = useState("");
  const [message, setMessage] = useState("");

  const requestedProductId = searchParams.get("productId");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [productResponse, exchangeResponse] = await Promise.all([
        api.get("/products", {
          params: {
            listingType: "Exchange",
            limit: 50,
            sort: "newest",
          },
        }),
        user ? api.get("/exchanges/my-exchanges") : Promise.resolve(null),
      ]);

      const productData = productResponse.data || {};
      const exchangeData = exchangeResponse?.data || {};

      const productList =
        productData.products ||
        productData.data?.products ||
        (Array.isArray(productData.data) ? productData.data : []);

      const exchangeList =
        exchangeData.exchanges ||
        exchangeData.data?.exchanges ||
        exchangeData.data ||
        [];

      setProducts(
        Array.isArray(productList)
          ? productList.filter(
              (product) =>
                product.status === "Available" &&
                getId(product.seller) !== getId(user)
            )
          : []
      );

      setExchanges(
        Array.isArray(exchangeList) ? exchangeList : []
      );

      if (user) {
        const myProductResponse = await api.get("/products/my-listings");
        const myProductData = myProductResponse.data || {};

        const ownProducts =
          myProductData.products ||
          myProductData.data?.products ||
          myProductData.data ||
          [];

        setMyProducts(
          Array.isArray(ownProducts)
            ? ownProducts.filter(
                (product) =>
                  ["Exchange", "Both"].includes(product.listingType) &&
                  product.status === "Available"
              )
            : []
        );
      } else {
        setMyProducts([]);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load exchange information."
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!requestedProductId || products.length === 0) return;

    const product = products.find(
      (item) => getId(item) === requestedProductId
    );

    if (product) {
      setSelectedProduct(product);
      setTab("browse");
    }
  }, [requestedProductId, products]);

  const openExchangeModal = (product) => {
    if (!user) {
      window.location.href = "/login";
      return;
    }

    setSelectedProduct(product);
    setOfferedProduct("");
    setMessage("");
    setError("");
    setSuccess("");
  };

  const closeExchangeModal = () => {
    setSelectedProduct(null);
    setOfferedProduct("");
    setMessage("");
  };

  const submitExchange = async (event) => {
    event.preventDefault();

    if (!offeredProduct) {
      setError("Please select one of your products to offer.");
      return;
    }

    if (!selectedProduct) return;

    try {
      setActionLoading("create");
      setError("");

      await api.post("/exchanges", {
        offeredProduct,
        requestedProduct: getId(selectedProduct),
        message: message.trim(),
      });

      setSuccess("Your exchange request has been sent!");

      closeExchangeModal();
      await loadData();
      setTab("requests");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to send exchange request."
      );
    } finally {
      setActionLoading("");
    }
  };

  const performAction = async (exchangeId, action) => {
    try {
      setActionLoading(`${exchangeId}-${action}`);
      setError("");
      setSuccess("");

      await api.patch(`/exchanges/${exchangeId}/${action}`);

      setSuccess(
        action === "accept"
          ? "Exchange request accepted."
          : action === "reject"
            ? "Exchange request rejected."
            : action === "cancel"
              ? "Exchange request cancelled."
              : "Exchange marked as completed."
      );

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to complete this action."
      );
    } finally {
      setActionLoading("");
    }
  };

  const filteredProducts = products.filter((product) => {
    const searchText = search.toLowerCase();

    return (
      product.title?.toLowerCase().includes(searchText) ||
      product.category?.toLowerCase().includes(searchText) ||
      product.college?.toLowerCase().includes(searchText)
    );
  });

  const getExchangeRole = (exchange) => {
    const proposerId = getId(exchange.proposer);
    return proposerId === getId(user) ? "proposer" : "receiver";
  };

  const getProduct = (value) =>
    typeof value === "object" ? value : null;

  const getOtherUser = (exchange) => {
    const role = getExchangeRole(exchange);

    return role === "proposer"
      ? exchange.receiver
      : exchange.proposer;
  };

  const renderExchangeCard = (exchange) => {
    const role = getExchangeRole(exchange);
    const otherUser = getOtherUser(exchange);
    const offered = getProduct(exchange.offeredProduct);
    const requested = getProduct(exchange.requestedProduct);

    const isRequested = exchange.status === "Requested";
    const isAccepted = exchange.status === "Accepted";
    const busy = actionLoading.startsWith(
      `${getId(exchange)}-`
    );

    return (
      <article
        className="exchange-request-card"
        key={getId(exchange)}
      >
        <div className="exchange-request-top">
          <div>
            <span className="exchange-request-label">
              {role === "proposer"
                ? "You sent this request"
                : "You received this request"}
            </span>

            <h3>
              {otherUser?.name || "Student"}
            </h3>

            <p>
              {otherUser?.college || "Student community"}
            </p>
          </div>

          <span
            className={`exchange-status ${statusClass(exchange.status)}`}
          >
            {exchange.status}
          </span>
        </div>

        <div className="exchange-items-row">
          <div className="exchange-item-preview">
            {offered?.images?.[0] ? (
              <img
                src={getImage(offered.images[0])}
                alt={offered.title}
              />
            ) : (
              <div className="exchange-image-placeholder">
                <Package size={24} />
              </div>
            )}

            <div>
              <small>Offered</small>
              <strong>{offered?.title || "Offered product"}</strong>
            </div>
          </div>

          <Repeat2
            className="exchange-middle-icon"
            size={22}
          />

          <div className="exchange-item-preview">
            {requested?.images?.[0] ? (
              <img
                src={getImage(requested.images[0])}
                alt={requested.title}
              />
            ) : (
              <div className="exchange-image-placeholder">
                <Package size={24} />
              </div>
            )}

            <div>
              <small>Requested</small>
              <strong>
                {requested?.title || "Requested product"}
              </strong>
            </div>
          </div>
        </div>

        {exchange.message && (
          <div className="exchange-request-message">
            <MessageSquare size={14} />
            {exchange.message}
          </div>
        )}

        <div className="exchange-request-actions">
          {isRequested && role === "receiver" && (
            <>
              <button
                className="exchange-accept-button"
                disabled={busy}
                onClick={() =>
                  performAction(getId(exchange), "accept")
                }
              >
                <CheckCircle2 size={15} />
                Accept
              </button>

              <button
                className="exchange-reject-button"
                disabled={busy}
                onClick={() =>
                  performAction(getId(exchange), "reject")
                }
              >
                <XCircle size={15} />
                Reject
              </button>
            </>
          )}

          {isRequested && role === "proposer" && (
            <button
              className="exchange-cancel-button"
              disabled={busy}
              onClick={() =>
                performAction(getId(exchange), "cancel")
              }
            >
              <X size={15} />
              Cancel request
            </button>
          )}

          {isAccepted && (
            <button
              className="exchange-complete-button"
              disabled={busy}
              onClick={() =>
                performAction(getId(exchange), "complete")
              }
            >
              <CheckCircle2 size={15} />
              Mark completed
            </button>
          )}

          {busy && (
            <LoaderCircle
              size={17}
              className="exchange-spin"
            />
          )}
        </div>
      </article>
    );
  };

  return (
    <main className="exchange-page">
      <section className="exchange-hero">
        <div className="exchange-hero-content">
          <span>TRADE SMARTER, SPEND LESS</span>

          <h1>
            One student's extra
            <br />
            is another student's <em>treasure.</em>
          </h1>

          <p>
            Exchange books, gadgets and college essentials
            with students. No cash needed for a direct swap.
          </p>

          <button
            onClick={() => {
              document
                .getElementById("exchange-explore")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            Explore exchanges
            <ArrowRight size={17} />
          </button>
        </div>

        <div className="exchange-hero-visual">
          <div className="exchange-hero-circle">
            <Repeat2 size={70} />
          </div>
          <div className="exchange-floating-tag">
            <Package size={17} />
            <span>Swap. Save. Repeat.</span>
          </div>
        </div>
      </section>

      <section
        className="exchange-main"
        id="exchange-explore"
      >
        <div className="exchange-heading">
          <div>
            <span>COMMUNITY EXCHANGE</span>
            <h2>Exchange marketplace</h2>
            <p>Find something you need. Offer something you own.</p>
          </div>

          <button
            className="exchange-refresh-button"
            onClick={loadData}
            disabled={loading}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        <div className="exchange-tabs">
          <button
            className={tab === "browse" ? "active" : ""}
            onClick={() => setTab("browse")}
          >
            <Search size={16} />
            Browse items
          </button>

          <button
            className={tab === "requests" ? "active" : ""}
            onClick={() => setTab("requests")}
          >
            <Repeat2 size={16} />
            My requests
            {exchanges.length > 0 && (
              <span>{exchanges.length}</span>
            )}
          </button>
        </div>

        {error && (
          <div className="exchange-alert error">
            <AlertCircle size={16} />
            {error}
            <button onClick={() => setError("")}>Dismiss</button>
          </div>
        )}

        {success && (
          <div className="exchange-alert success">
            <CheckCircle2 size={16} />
            {success}
            <button onClick={() => setSuccess("")}>Dismiss</button>
          </div>
        )}

        {loading ? (
          <div className="exchange-loading">
            <LoaderCircle size={34} className="exchange-spin" />
            <p>Loading exchange marketplace...</p>
          </div>
        ) : tab === "browse" ? (
          <>
            <div className="exchange-search">
              <Search size={17} />

              <input
                placeholder="Search books, gadgets, college..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            {filteredProducts.length === 0 ? (
              <div className="exchange-empty">
                <Package size={36} />
                <h3>No exchange products found</h3>
                <p>
                  Try another search or check back later.
                </p>
              </div>
            ) : (
              <div className="exchange-product-grid">
                {filteredProducts.map((product) => {
                  const seller = product.seller || {};

                  return (
                    <article
                      className="exchange-product-card"
                      key={product._id}
                    >
                      <div className="exchange-product-image">
                        {product.images?.[0] ? (
                          <img
                            src={getImage(product.images[0])}
                            alt={product.title}
                          />
                        ) : (
                          <Package size={42} />
                        )}

                        <span>
                          {product.condition || "Used"}
                        </span>
                      </div>

                      <div className="exchange-product-body">
                        <small>{product.category}</small>

                        <h3>{product.title}</h3>

                        <p>
                          {product.description?.slice(0, 95) ||
                            "Available for a student-to-student exchange."}
                        </p>

                        <div className="exchange-product-owner">
                          <span>
                            {seller.name || "Student"}
                          </span>
                          <span>
                            {product.college || seller.college || "Student community"}
                          </span>
                        </div>

                        <div className="exchange-product-bottom">
                          <strong>
                            {formatPrice(product.price)}
                          </strong>

                          <button
                            onClick={() => openExchangeModal(product)}
                          >
                            <Repeat2 size={15} />
                            Request swap
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        ) : !user ? (
          <div className="exchange-empty">
            <Clock size={35} />
            <h3>Login to view your requests</h3>
            <Link to="/login">Login now</Link>
          </div>
        ) : exchanges.length === 0 ? (
          <div className="exchange-empty">
            <Repeat2 size={38} />
            <h3>No exchange requests yet</h3>
            <p>Your sent and received requests will appear here.</p>
            <button onClick={() => setTab("browse")}>
              Browse exchange items
            </button>
          </div>
        ) : (
          <div className="exchange-request-list">
            {exchanges.map(renderExchangeCard)}
          </div>
        )}
      </section>

      {selectedProduct && (
        <div
          className="exchange-modal-backdrop"
          onClick={closeExchangeModal}
        >
          <div
            className="exchange-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="exchange-modal-header">
              <div>
                <span>START AN EXCHANGE</span>
                <h2>What will you offer?</h2>
              </div>

              <button
                onClick={closeExchangeModal}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <div className="exchange-selected-product">
              <div>
                {selectedProduct.images?.[0] ? (
                  <img
                    src={getImage(selectedProduct.images[0])}
                    alt={selectedProduct.title}
                  />
                ) : (
                  <Package size={25} />
                )}
              </div>

              <section>
                <small>You want</small>
                <strong>{selectedProduct.title}</strong>
                <span>{formatPrice(selectedProduct.price)}</span>
              </section>
            </div>

            <form onSubmit={submitExchange}>
              <label>Your product to offer</label>

              {myProducts.length === 0 ? (
                <div className="exchange-no-owned-products">
                  <Package size={22} />
                  <p>
                    You don't have an available exchange listing.
                    Create a product with listing type Exchange or Both first.
                  </p>
                  <Link to="/sell">Create a listing</Link>
                </div>
              ) : (
                <select
                  value={offeredProduct}
                  onChange={(event) =>
                    setOfferedProduct(event.target.value)
                  }
                  required
                >
                  <option value="">Select your product</option>

                  {myProducts.map((product) => (
                    <option
                      key={product._id}
                      value={product._id}
                    >
                      {product.title} — {formatPrice(product.price)}
                    </option>
                  ))}
                </select>
              )}

              <label>Message to seller (optional)</label>

              <textarea
                rows="3"
                maxLength="500"
                placeholder="Tell the seller why you are interested in this exchange..."
                value={message}
                onChange={(event) => setMessage(event.target.value)}
              />

              <button
                type="submit"
                disabled={
                  !offeredProduct ||
                  myProducts.length === 0 ||
                  actionLoading === "create"
                }
              >
                {actionLoading === "create" ? (
                  <LoaderCircle size={17} className="exchange-spin" />
                ) : (
                  <Repeat2 size={17} />
                )}
                Send exchange request
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};

export default Exchange;
