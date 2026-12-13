
import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Package,
  RefreshCw,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
  Eye,
  Trash2,
  AlertCircle,
  CheckCircle,
  Clock,
  Ban,
  X,
} from "lucide-react";

import api from "../../services/api";
import "./AdminProducts.css";

const API_ORIGIN =
  import.meta.env.VITE_API_URL?.replace(/\/api\/?$/, "") ||
  "http://localhost:5000";

const getProductImage = (product) => {
  const image = product.images?.[0];

  if (!image) return "";

  const url = typeof image === "string" ? image : image.url;

  if (!url) return "";

  return url.startsWith("http") ? url : `${API_ORIGIN}${url}`;
};

const formatPrice = (price) =>
  Number(price || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
  });

  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState("");
  const [error, setError] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);

  const limit = 10;

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = {
        page,
        limit,
      };

      if (status !== "all") {
        params.status = status;
      }

      const response = await api.get("/admin/products", { params });

      const data = response.data || {};
      const list = data.products || [];

      setProducts(Array.isArray(list) ? list : []);

      setPagination({
        total: Number(data.pagination?.total ?? list.length),
        totalPages: Number(data.pagination?.totalPages ?? 1),
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load marketplace products."
      );
    } finally {
      setLoading(false);
    }
  }, [page, status]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const filteredProducts = products.filter((product) => {
    const seller = product.seller || {};

    const query = search.trim().toLowerCase();

    if (!query) return true;

    return [
      product.title,
      product.category,
      product.description,
      seller.name,
      seller.email,
      seller.college,
    ].some((value) =>
      String(value || "").toLowerCase().includes(query)
    );
  });

  const handleRemove = async (product) => {
    const id = product._id || product.id;

    const confirmed = window.confirm(
      `Remove "${product.title}" from the marketplace?`
    );

    if (!confirmed) return;

    try {
      setActionId(String(id));
      setError("");

      await api.patch(`/admin/products/${id}/remove`);

      setSelectedProduct(null);
      await loadProducts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to remove this product."
      );
    } finally {
      setActionId("");
    }
  };

  const getStatusIcon = (value) => {
    switch (value) {
      case "Available":
        return <CheckCircle size={13} />;
      case "Reserved":
        return <Clock size={13} />;
      case "Sold":
        return <Package size={13} />;
      case "Removed":
        return <Ban size={13} />;
      default:
        return <Package size={13} />;
    }
  };

  return (
    <main className="admin-products-page">
      <header className="admin-products-header">
        <div>
          <span className="admin-products-eyebrow">
            ADMIN CONTROL CENTER
          </span>
          <h1>Product Moderation</h1>
          <p>
            Review marketplace listings and manage inappropriate products.
          </p>
        </div>

        <button
          className="admin-products-refresh"
          onClick={loadProducts}
          disabled={loading}
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </header>

      {error && (
        <div className="admin-products-error">
          <AlertCircle size={17} />
          <span>{error}</span>
          <button onClick={() => setError("")}>Dismiss</button>
        </div>
      )}

      <section className="admin-products-summary">
        <div>
          <Package size={21} />
          <span>Matching listings</span>
          <strong>{pagination.total}</strong>
        </div>

        <div>
          <CheckCircle size={21} />
          <span>Available on this page</span>
          <strong>
            {products.filter((item) => item.status === "Available").length}
          </strong>
        </div>

        <div>
          <Clock size={21} />
          <span>Reserved on this page</span>
          <strong>
            {products.filter((item) => item.status === "Reserved").length}
          </strong>
        </div>

        <div>
          <Ban size={21} />
          <span>Removed on this page</span>
          <strong>
            {products.filter((item) => item.status === "Removed").length}
          </strong>
        </div>
      </section>

      <section className="admin-products-toolbar">
        <div className="admin-products-search">
          <Search size={17} />
          <input
            type="search"
            placeholder="Search title, category or seller..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
        >
          <option value="all">All statuses</option>
          <option value="Available">Available</option>
          <option value="Reserved">Reserved</option>
          <option value="Sold">Sold</option>
          <option value="Removed">Removed</option>
        </select>
      </section>

      <section className="admin-products-card">
        <div className="admin-products-card-heading">
          <div>
            <h2>Marketplace Listings</h2>
            <p>Review products submitted by registered students.</p>
          </div>

          <span>{pagination.total} products</span>
        </div>

        {loading ? (
          <div className="admin-products-loading">
            <LoaderCircle size={28} />
            Loading listings...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="admin-products-empty">
            <Package size={34} />
            <h3>No products found</h3>
            <p>Try another search or change the status filter.</p>
          </div>
        ) : (
          <div className="admin-products-table-scroll">
            <table className="admin-products-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Seller</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Listed on</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => {
                  const id = product._id || product.id;
                  const image = getProductImage(product);
                  const seller = product.seller || {};
                  const busy = actionId === String(id);

                  return (
                    <tr key={id}>
                      <td>
                        <div className="admin-products-product">
                          {image ? (
                            <img src={image} alt={product.title} />
                          ) : (
                            <div className="admin-products-placeholder">
                              <Package size={19} />
                            </div>
                          )}

                          <div>
                            <strong>{product.title || "Untitled product"}</strong>
                            <span>
                              {product.condition || "Condition not specified"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="admin-products-seller">
                          <strong>{seller.name || "Unknown seller"}</strong>
                          <span>{seller.email || "No email"}</span>
                          {seller.isBlocked && (
                            <small>Seller blocked</small>
                          )}
                        </div>
                      </td>

                      <td>{product.category || "Other"}</td>

                      <td className="admin-products-price">
                        {formatPrice(product.price)}
                      </td>

                      <td>
                        <span
                          className={`admin-products-status ${String(
                            product.status || ""
                          ).toLowerCase()}`}
                        >
                          {getStatusIcon(product.status)}
                          {product.status || "Unknown"}
                        </span>
                      </td>

                      <td>
                        {product.createdAt
                          ? new Date(product.createdAt).toLocaleDateString(
                              "en-IN"
                            )
                          : "—"}
                      </td>

                      <td>
                        <div className="admin-products-actions">
                          <button
                            className="admin-products-view"
                            title="View product"
                            onClick={() => setSelectedProduct(product)}
                          >
                            <Eye size={15} />
                          </button>

                          {product.status !== "Removed" && (
                            <button
                              className="admin-products-remove"
                              title="Remove listing"
                              disabled={busy}
                              onClick={() => handleRemove(product)}
                            >
                              {busy ? (
                                <LoaderCircle size={15} />
                              ) : (
                                <Trash2 size={15} />
                              )}
                            </button>
                          )}

                          <Link
                            to={`/product/${id}`}
                            className="admin-products-open"
                            title="Open product page"
                          >
                            Open
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="admin-products-pagination">
          <span>
            Page {page} of {Math.max(1, pagination.totalPages)}
          </span>

          <div>
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((previous) => previous - 1)}
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <button
              disabled={page >= pagination.totalPages || loading}
              onClick={() => setPage((previous) => previous + 1)}
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {selectedProduct && (
        <div
          className="admin-products-modal-overlay"
          onClick={() => setSelectedProduct(null)}
        >
          <section
            className="admin-products-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-products-modal-heading">
              <div>
                <span>LISTING DETAILS</span>
                <h2>{selectedProduct.title}</h2>
              </div>

              <button onClick={() => setSelectedProduct(null)}>
                <X size={19} />
              </button>
            </div>

            {getProductImage(selectedProduct) && (
              <img
                className="admin-products-modal-image"
                src={getProductImage(selectedProduct)}
                alt={selectedProduct.title}
              />
            )}

            <div className="admin-products-modal-details">
              <p>
                <strong>Price:</strong>{" "}
                {formatPrice(selectedProduct.price)}
              </p>
              <p>
                <strong>Category:</strong>{" "}
                {selectedProduct.category || "Other"}
              </p>
              <p>
                <strong>Condition:</strong>{" "}
                {selectedProduct.condition || "Not specified"}
              </p>
              <p>
                <strong>Status:</strong>{" "}
                {selectedProduct.status}
              </p>
              <p>
                <strong>Seller:</strong>{" "}
                {selectedProduct.seller?.name || "Unknown"}
              </p>
              <p>
                <strong>College:</strong>{" "}
                {selectedProduct.seller?.college || "Not provided"}
              </p>
              <p>
                <strong>Description:</strong>
                <br />
                {selectedProduct.description || "No description provided."}
              </p>
            </div>

            <div className="admin-products-modal-actions">
              <Link
                to={`/product/${selectedProduct._id || selectedProduct.id}`}
                className="admin-products-open-full"
              >
                Open listing
              </Link>

              {selectedProduct.status !== "Removed" && (
                <button
                  className="admin-products-modal-remove"
                  disabled={actionId === String(
                    selectedProduct._id || selectedProduct.id
                  )}
                  onClick={() => handleRemove(selectedProduct)}
                >
                  <Trash2 size={15} />
                  Remove listing
                </button>
              )}
            </div>
          </section>
        </div>
      )}
    </main>
  );
};

export default AdminProducts;
