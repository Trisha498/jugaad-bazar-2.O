
import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShoppingBag,
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  Truck,
  ArrowRight,
  CalendarDays,
} from "lucide-react";
import api from "../services/api";
import "./MyOrders.css";

const IMAGE_BASE = "http://localhost:5000";

const getImage = (image) => {
  if (!image) return "";
  const path = typeof image === "string" ? image : image.url || image.path;
  if (!path) return "";
  return path.startsWith("http") ? path : `${IMAGE_BASE}${path}`;
};

const getId = (value) =>
  String(value?._id || value?.id || value || "");

const formatPrice = (price) =>
  `₹${Number(price || 0).toLocaleString("en-IN")}`;

const formatDate = (date) => {
  if (!date) return "Date unavailable";
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const statusClass = (status) =>
  String(status || "Requested").toLowerCase();

const MyOrders = () => {
  const [activeTab, setActiveTab] = useState("purchases");
  const [orders, setOrders] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [ordersResponse, salesResponse] = await Promise.all([
        api.get("/orders/my-orders"),
        api.get("/orders/my-sales"),
      ]);

      const ordersData = ordersResponse.data || {};
      const salesData = salesResponse.data || {};

      const buyerOrders =
        ordersData.orders ||
        ordersData.data?.orders ||
        ordersData.data ||
        [];

      const sellerOrders =
        salesData.sales ||
        salesData.orders ||
        salesData.data?.sales ||
        salesData.data?.orders ||
        salesData.data ||
        [];

      setOrders(Array.isArray(buyerOrders) ? buyerOrders : []);
      setSales(Array.isArray(sellerOrders) ? sellerOrders : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your orders. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const performAction = async (orderId, action) => {
    try {
      setActionLoading(`${orderId}-${action}`);
      setError("");
      setSuccess("");

      await api.patch(`/orders/${orderId}/${action}`);

      const messages = {
        accept: "Purchase request accepted.",
        reject: "Purchase request rejected.",
        cancel: "Purchase request cancelled.",
        complete: "Order marked as completed.",
      };

      setSuccess(messages[action] || "Order updated successfully.");
      await loadOrders();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update this order."
      );
    } finally {
      setActionLoading("");
    }
  };

  const renderOrderCard = (order, type) => {
    const isSale = type === "sales";
    const otherPerson = isSale ? order.buyer : order.seller;
    const product = order.product || {};
    const orderId = getId(order);
    const status = order.status || "Requested";
    const busy = actionLoading.startsWith(`${orderId}-`);

    return (
      <article className="my-order-card" key={orderId}>
        <div className="my-order-card-top">
          <div className="my-order-product">
            <div className="my-order-image">
              {order.productImage || product.images?.[0] ? (
                <img
                  src={getImage(
                    order.productImage || product.images?.[0]
                  )}
                  alt={order.productTitle || product.title || "Product"}
                />
              ) : (
                <Package size={27} />
              )}
            </div>

            <div>
              <span className="my-order-category">
                {product.category || "Marketplace item"}
              </span>

              <h3>
                {order.productTitle || product.title || "Product"}
              </h3>

              <p>
                {isSale ? "Purchased by " : "Sold by "}
                <strong>
                  {otherPerson?.name || "Student"}
                </strong>
              </p>
            </div>
          </div>

          <span className={`my-order-status ${statusClass(status)}`}>
            {status}
          </span>
        </div>

        <div className="my-order-details">
          <div>
            <span>Order amount</span>
            <strong>{formatPrice(order.price)}</strong>
          </div>

          <div>
            <span>Request date</span>
            <strong>
              {formatDate(order.createdAt)}
            </strong>
          </div>

          <div>
            <span>Order ID</span>
            <strong className="my-order-id">
              {orderId.slice(-8).toUpperCase()}
            </strong>
          </div>
        </div>

        {order.message && (
          <div className="my-order-message">
            <span>Message:</span> {order.message}
          </div>
        )}

        <div className="my-order-actions">
          {status === "Requested" && isSale && (
            <>
              <button
                className="my-order-accept"
                disabled={busy}
                onClick={() => performAction(orderId, "accept")}
              >
                <CheckCircle2 size={15} />
                Accept request
              </button>

              <button
                className="my-order-reject"
                disabled={busy}
                onClick={() => performAction(orderId, "reject")}
              >
                <XCircle size={15} />
                Reject
              </button>
            </>
          )}

          {status === "Requested" && !isSale && (
            <button
              className="my-order-cancel"
              disabled={busy}
              onClick={() => performAction(orderId, "cancel")}
            >
              <XCircle size={15} />
              Cancel request
            </button>
          )}

          {status === "Accepted" && isSale && (
            <button
              className="my-order-complete"
              disabled={busy}
              onClick={() => performAction(orderId, "complete")}
            >
              <CheckCircle2 size={15} />
              Mark as completed
            </button>
          )}

          {status === "Accepted" && !isSale && (
            <div className="my-order-waiting">
              <Truck size={16} />
              Waiting for seller to complete the order
            </div>
          )}

          {status === "Completed" && (
            <div className="my-order-completed">
              <CheckCircle2 size={16} />
              Transaction completed
            </div>
          )}

          {status === "Rejected" && (
            <div className="my-order-rejected">
              <XCircle size={16} />
              Request was rejected
            </div>
          )}

          {status === "Cancelled" && (
            <div className="my-order-cancelled">
              <XCircle size={16} />
              Request was cancelled
            </div>
          )}

          {busy && (
            <LoaderCircle
              size={17}
              className="my-order-spin"
            />
          )}

          {otherPerson?._id && (
            <Link
              to={`/chat?userId=${otherPerson._id}`}
              className="my-order-message-link"
            >
              Message student
              <ArrowRight size={14} />
            </Link>
          )}
        </div>
      </article>
    );
  };

  const currentOrders =
    activeTab === "purchases" ? orders : sales;

  const requestedCount = currentOrders.filter(
    (order) => order.status === "Requested"
  ).length;

  const acceptedCount = currentOrders.filter(
    (order) => order.status === "Accepted"
  ).length;

  const completedCount = currentOrders.filter(
    (order) => order.status === "Completed"
  ).length;

  return (
    <main className="my-orders-page">
      <section className="my-orders-header">
        <div>
          <span>YOUR MARKETPLACE ACTIVITY</span>
          <h1>Orders & Sales</h1>
          <p>
            Keep track of your purchase requests and selling activity.
          </p>
        </div>

        <button
          className="my-orders-refresh"
          onClick={loadOrders}
          disabled={loading}
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </section>

      {error && (
        <div className="my-orders-alert error">
          <AlertCircle size={17} />
          {error}
          <button onClick={() => setError("")}>Dismiss</button>
        </div>
      )}

      {success && (
        <div className="my-orders-alert success">
          <CheckCircle2 size={17} />
          {success}
          <button onClick={() => setSuccess("")}>Dismiss</button>
        </div>
      )}

      <section className="my-orders-stats">
        <div>
          <span>Total</span>
          <strong>{currentOrders.length}</strong>
          <ShoppingBag size={20} />
        </div>

        <div>
          <span>Pending</span>
          <strong>{requestedCount}</strong>
          <Clock size={20} />
        </div>

        <div>
          <span>Accepted</span>
          <strong>{acceptedCount}</strong>
          <Truck size={20} />
        </div>

        <div>
          <span>Completed</span>
          <strong>{completedCount}</strong>
          <CheckCircle2 size={20} />
        </div>
      </section>

      <section className="my-orders-content">
        <div className="my-orders-tabs">
          <button
            className={activeTab === "purchases" ? "active" : ""}
            onClick={() => setActiveTab("purchases")}
          >
            <ShoppingBag size={16} />
            My Purchases
            <span>{orders.length}</span>
          </button>

          <button
            className={activeTab === "sales" ? "active" : ""}
            onClick={() => setActiveTab("sales")}
          >
            <Package size={16} />
            My Sales
            <span>{sales.length}</span>
          </button>
        </div>

        {loading ? (
          <div className="my-orders-loading">
            <LoaderCircle size={34} className="my-order-spin" />
            <p>Loading orders...</p>
          </div>
        ) : currentOrders.length === 0 ? (
          <div className="my-orders-empty">
            <div>
              {activeTab === "purchases" ? (
                <ShoppingBag size={32} />
              ) : (
                <Package size={32} />
              )}
            </div>

            <h2>
              {activeTab === "purchases"
                ? "No purchases yet"
                : "No sales yet"}
            </h2>

            <p>
              {activeTab === "purchases"
                ? "Your purchase requests will appear here."
                : "Requests received for your products will appear here."}
            </p>

            <Link to="/marketplace">
              Explore marketplace
              <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className="my-orders-list">
            {currentOrders.map((order) =>
              renderOrderCard(order, activeTab)
            )}
          </div>
        )}
      </section>
    </main>
  );
};

export default MyOrders;
