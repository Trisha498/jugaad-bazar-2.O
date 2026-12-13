
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  CalendarDays,
  UserRound,
  ShoppingBag,
  ArrowRight,
} from "lucide-react";
import api from "../services/api";
import "./Orders.css";

const FILTERS = [
  "All",
  "Pending",
  "Accepted",
  "Rejected",
  "Cancelled",
  "Completed",
];

const normalizeStatus = (status) =>
  String(status || "pending").toLowerCase();

const extractOrders = (data) => {
  const result =
    data?.orders ??
    data?.data?.orders ??
    data?.data ??
    [];

  return Array.isArray(result) ? result : [];
};

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Date unavailable";

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

function Orders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/orders/my-sales");
      setOrders(extractOrders(response.data));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load incoming orders."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const performAction = async (orderId, action) => {
    const messages = {
      accept: "Accept this purchase request?",
      reject: "Reject this purchase request?",
      complete: "Mark this order as completed?",
    };

    if (!window.confirm(messages[action])) return;

    try {
      setActionId(orderId);
      setError("");
      setNotice("");

      await api.patch(`/orders/${orderId}/${action}`);

      const successMessages = {
        accept: "Purchase request accepted successfully.",
        reject: "Purchase request rejected.",
        complete: "Order marked as completed.",
      };

      setNotice(successMessages[action]);
      await fetchOrders();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Unable to ${action} this order.`
      );
    } finally {
      setActionId("");
    }
  };

  const filteredOrders = orders.filter((order) => {
    const status = normalizeStatus(order.status);
    const matchesFilter =
      filter === "All" || status === filter.toLowerCase();

    const buyerName =
      order.buyer?.name ||
      order.buyerName ||
      "";

    const productName =
      order.product?.title ||
      order.productTitle ||
      "";

    const query = search.toLowerCase();

    return (
      matchesFilter &&
      (buyerName.toLowerCase().includes(query) ||
        productName.toLowerCase().includes(query))
    );
  });

  const getImage = (order) => {
    const image = order.product?.images?.[0];

    if (!image) return "";

    if (typeof image === "string") {
      if (/^https?:\/\//i.test(image)) return image;

      const origin = (api.defaults.baseURL || "").replace(/\/api\/?$/, "");
      return `${origin}/${image.replace(/^\/+/, "")}`;
    }

    return image.url || image.path || "";
  };

  const getStatusIcon = (status) => {
    switch (normalizeStatus(status)) {
      case "accepted":
        return <CheckCircle2 size={15} />;
      case "rejected":
      case "cancelled":
        return <XCircle size={15} />;
      case "completed":
        return <CheckCircle2 size={15} />;
      default:
        return <Clock size={15} />;
    }
  };

  const getAvailableActions = (status) => {
    const normalized = normalizeStatus(status);

    if (normalized === "pending") {
      return ["accept", "reject"];
    }

    if (normalized === "accepted") {
      return ["complete"];
    }

    return [];
  };

  const countStatus = (status) =>
    orders.filter(
      (order) => normalizeStatus(order.status) === status
    ).length;

  return (
    <main className="seller-orders-page">
      <div className="seller-orders-container">
        <header className="seller-orders-header">
          <div>
            <span className="seller-orders-eyebrow">
              SELLER MANAGEMENT
            </span>
            <h1>Incoming Orders</h1>
            <p>
              Manage purchase requests received for your products.
            </p>
          </div>

          <Link to="/my-listings" className="seller-orders-listings-link">
            <Package size={17} />
            My Listings
          </Link>
        </header>

        <section className="seller-orders-stats">
          <div>
            <span className="seller-orders-stat-icon">
              <ShoppingBag size={19} />
            </span>
            <section>
              <small>Total requests</small>
              <strong>{orders.length}</strong>
            </section>
          </div>

          <div>
            <span className="seller-orders-stat-icon pending">
              <Clock size={19} />
            </span>
            <section>
              <small>Pending</small>
              <strong>{countStatus("pending")}</strong>
            </section>
          </div>

          <div>
            <span className="seller-orders-stat-icon accepted">
              <CheckCircle2 size={19} />
            </span>
            <section>
              <small>Accepted</small>
              <strong>{countStatus("accepted")}</strong>
            </section>
          </div>

          <div>
            <span className="seller-orders-stat-icon completed">
              <Package size={19} />
            </span>
            <section>
              <small>Completed</small>
              <strong>{countStatus("completed")}</strong>
            </section>
          </div>
        </section>

        {error && (
          <div className="seller-orders-alert error">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {notice && (
          <div className="seller-orders-alert success">
            <CheckCircle2 size={18} />
            {notice}
          </div>
        )}

        <section className="seller-orders-card">
          <div className="seller-orders-toolbar">
            <div className="seller-orders-filters">
              {FILTERS.map((item) => (
                <button
                  type="button"
                  key={item}
                  className={filter === item ? "active" : ""}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            <label className="seller-orders-search">
              <Search size={17} />
              <input
                type="search"
                placeholder="Search buyer or product..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
          </div>

          {loading ? (
            <div className="seller-orders-state">
              <LoaderCircle className="seller-orders-spin" size={32} />
              <p>Loading incoming orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="seller-orders-state">
              <ShoppingBag size={42} />
              <h3>No orders found</h3>
              <p>
                {orders.length === 0
                  ? "Purchase requests for your products will appear here."
                  : "Try changing your filter or search."}
              </p>
              {orders.length === 0 && (
                <Link to="/marketplace">
                  Explore Marketplace <ArrowRight size={15} />
                </Link>
              )}
            </div>
          ) : (
            <div className="seller-orders-list">
              {filteredOrders.map((order) => {
                const orderId = order._id || order.id;
                const product = order.product || {};
                const buyer = order.buyer || {};
                const status = normalizeStatus(order.status);
                const actions = getAvailableActions(status);
                const image = getImage(order);

                return (
                  <article
                    className="seller-order-item"
                    key={orderId}
                  >
                    <div className="seller-order-image">
                      {image ? (
                        <img
                          src={image}
                          alt={product.title || "Product"}
                        />
                      ) : (
                        <Package size={32} />
                      )}
                    </div>

                    <div className="seller-order-content">
                      <div className="seller-order-top">
                        <span className="seller-order-id">
                          ORDER #{String(orderId).slice(-8).toUpperCase()}
                        </span>

                        <span className={`seller-order-status ${status}`}>
                          {getStatusIcon(status)}
                          {status}
                        </span>
                      </div>

                      <h3>
                        {product.title ||
                          order.productTitle ||
                          "Product"}
                      </h3>

                      <div className="seller-order-meta">
                        <span>
                          <UserRound size={14} />
                          {buyer.name || order.buyerName || "Student Buyer"}
                        </span>

                        <span>
                          <CalendarDays size={14} />
                          {formatDate(order.createdAt)}
                        </span>
                      </div>

                      <div className="seller-order-bottom">
                        <strong>
                          ₹
                          {Number(
                            order.amount ??
                              order.price ??
                              product.price ??
                              0
                          ).toLocaleString("en-IN")}
                        </strong>

                        <div className="seller-order-actions">
                          {product._id && (
                            <Link to={`/product/${product._id}`}>
                              View product
                            </Link>
                          )}

                          {actions.includes("accept") && (
                            <button
                              type="button"
                              className="accept"
                              disabled={actionId === orderId}
                              onClick={() =>
                                performAction(orderId, "accept")
                              }
                            >
                              {actionId === orderId ? (
                                <LoaderCircle
                                  size={14}
                                  className="seller-orders-spin"
                                />
                              ) : (
                                <CheckCircle2 size={14} />
                              )}
                              Accept
                            </button>
                          )}

                          {actions.includes("reject") && (
                            <button
                              type="button"
                              className="reject"
                              disabled={actionId === orderId}
                              onClick={() =>
                                performAction(orderId, "reject")
                              }
                            >
                              <XCircle size={14} />
                              Reject
                            </button>
                          )}

                          {actions.includes("complete") && (
                            <button
                              type="button"
                              className="complete"
                              disabled={actionId === orderId}
                              onClick={() =>
                                performAction(orderId, "complete")
                              }
                            >
                              <CheckCircle2 size={14} />
                              Complete
                            </button>
                          )}

                          {status === "completed" && (
                            <span className="seller-order-finished">
                              <CheckCircle2 size={15} />
                              Completed
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <button
          type="button"
          className="seller-orders-refresh"
          onClick={fetchOrders}
          disabled={loading}
        >
          <RefreshCw size={15} />
          Refresh orders
        </button>
      </div>
    </main>
  );
}

export default Orders;
