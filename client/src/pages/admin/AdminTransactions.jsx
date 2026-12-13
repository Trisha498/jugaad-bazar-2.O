
import React, { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Repeat2,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  X,
  AlertCircle,
} from "lucide-react";

import api from "../../services/api";
import "./AdminTransactions.css";

const AdminTransactions = () => {
  const [activeTab, setActiveTab] = useState("orders");
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [orders, setOrders] = useState([]);
  const [exchanges, setExchanges] = useState([]);

  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);

  const limit = 10;

  const loadTransactions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = { page, limit };

      if (status !== "all") {
        params.status = status;
      }

      const endpoint =
        activeTab === "orders"
          ? "/admin/orders"
          : "/admin/exchanges";

      const response = await api.get(endpoint, { params });
      const data = response.data || {};

      const list =
        data.orders ||
        data.exchanges ||
        data.transactions ||
        data.data?.orders ||
        data.data?.exchanges ||
        data.data?.transactions ||
        data.data ||
        [];

      const safeList = Array.isArray(list) ? list : [];

      if (activeTab === "orders") {
        setOrders(safeList);
      } else {
        setExchanges(safeList);
      }

      const pageInfo =
        data.pagination ||
        data.data?.pagination ||
        {};

      setPagination({
        total: Number(pageInfo.total ?? data.total ?? safeList.length),
        totalPages: Number(
          pageInfo.totalPages ??
          pageInfo.pages ??
          data.totalPages ??
          1
        ),
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        `Unable to load ${activeTab}.`
      );

      if (activeTab === "orders") setOrders([]);
      else setExchanges([]);
    } finally {
      setLoading(false);
    }
  }, [activeTab, status, page]);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  const currentItems = activeTab === "orders" ? orders : exchanges;

  const getStatus = (item) =>
    String(item.status || "pending").toLowerCase();

  const getProduct = (item) =>
    item.product ||
    item.requestedProduct ||
    item.listing ||
    {};

  const getBuyer = (item) =>
    item.buyer ||
    item.requester ||
    item.sender ||
    {};

  const getSeller = (item) =>
    item.seller ||
    item.receiver ||
    {};

  const filteredItems = currentItems.filter((item) => {
    const product = getProduct(item);
    const buyer = getBuyer(item);
    const seller = getSeller(item);

    const query = search.trim().toLowerCase();

    if (!query) return true;

    return [
      product.title,
      buyer.name,
      buyer.email,
      seller.name,
      seller.email,
      item._id,
      item.message,
    ].some((value) =>
      String(value || "").toLowerCase().includes(query)
    );
  });

  const getDate = (item) => {
    const value =
      item.createdAt ||
      item.requestedAt ||
      item.updatedAt;

    return value
      ? new Date(value).toLocaleDateString("en-IN")
      : "—";
  };

  const getAmount = (item) => {
    const value =
      item.amount ??
      item.price ??
      item.product?.price ??
      item.requestedProduct?.price;

    return typeof value === "number"
      ? `₹${value.toLocaleString("en-IN")}`
      : "—";
  };

  const statusIcon = (value) => {
    if (value === "completed") return <CheckCircle size={13} />;
    if (value === "rejected" || value === "cancelled") {
      return <XCircle size={13} />;
    }
    return <Clock size={13} />;
  };

  return (
    <main className="admin-transactions-page">
      <header className="admin-transactions-header">
        <div>
          <span className="admin-transactions-eyebrow">
            ADMIN CONTROL CENTER
          </span>
          <h1>Transactions Management</h1>
          <p>
            Monitor purchases and student-to-student exchanges.
          </p>
        </div>

        <button
          className="admin-transactions-refresh"
          onClick={loadTransactions}
          disabled={loading}
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </header>

      {error && (
        <div className="admin-transactions-error">
          <AlertCircle size={17} />
          <span>{error}</span>
          <button onClick={() => setError("")}>Dismiss</button>
        </div>
      )}

      <section className="admin-transactions-tabs">
        <button
          className={activeTab === "orders" ? "active" : ""}
          onClick={() => {
            setActiveTab("orders");
            setStatus("all");
            setPage(1);
            setSelectedItem(null);
          }}
        >
          <ShoppingBag size={17} />
          Purchase Orders
        </button>

        <button
          className={activeTab === "exchanges" ? "active" : ""}
          onClick={() => {
            setActiveTab("exchanges");
            setStatus("all");
            setPage(1);
            setSelectedItem(null);
          }}
        >
          <Repeat2 size={17} />
          Exchange Requests
        </button>
      </section>

      <section className="admin-transactions-toolbar">
        <div className="admin-transactions-search">
          <Search size={17} />
          <input
            type="search"
            placeholder="Search student, product or transaction ID..."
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
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="rejected">Rejected</option>
          <option value="cancelled">Cancelled</option>
          <option value="completed">Completed</option>
        </select>
      </section>

      <section className="admin-transactions-card">
        <div className="admin-transactions-card-heading">
          <div>
            <h2>
              {activeTab === "orders"
                ? "Purchase Orders"
                : "Exchange Requests"}
            </h2>
            <p>
              Transaction monitoring is read-only for administrators.
            </p>
          </div>

          <span>{pagination.total} records</span>
        </div>

        {loading ? (
          <div className="admin-transactions-loading">
            <LoaderCircle size={28} />
            Loading transactions...
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="admin-transactions-empty">
            {activeTab === "orders" ? (
              <ShoppingBag size={34} />
            ) : (
              <Repeat2 size={34} />
            )}
            <h3>No transactions found</h3>
            <p>Try changing the search term or status filter.</p>
          </div>
        ) : (
          <div className="admin-transactions-table-scroll">
            <table className="admin-transactions-table">
              <thead>
                <tr>
                  <th>Transaction</th>
                  <th>Buyer / Requester</th>
                  <th>Seller / Owner</th>
                  <th>
                    {activeTab === "orders" ? "Amount" : "Exchange item"}
                  </th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Details</th>
                </tr>
              </thead>

              <tbody>
                {filteredItems.map((item) => {
                  const product = getProduct(item);
                  const buyer = getBuyer(item);
                  const seller = getSeller(item);
                  const currentStatus = getStatus(item);

                  return (
                    <tr key={item._id || item.id}>
                      <td>
                        <div className="admin-transactions-product">
                          <strong>
                            {product.title ||
                              (activeTab === "orders"
                                ? "Purchase request"
                                : "Exchange request")}
                          </strong>
                          <span>
                            ID: {String(item._id || item.id || "").slice(-8)}
                          </span>
                        </div>
                      </td>

                      <td>
                        <div className="admin-transactions-person">
                          <strong>{buyer.name || "Unknown"}</strong>
                          <span>{buyer.email || "—"}</span>
                        </div>
                      </td>

                      <td>
                        <div className="admin-transactions-person">
                          <strong>{seller.name || "Unknown"}</strong>
                          <span>{seller.email || "—"}</span>
                        </div>
                      </td>

                      <td>
                        {activeTab === "orders" ? (
                          <strong className="admin-transactions-amount">
                            {getAmount(item)}
                          </strong>
                        ) : (
                          <span className="admin-transactions-exchange-item">
                            {item.offeredProduct?.title ||
                              item.offeredListing?.title ||
                              "Offered item not available"}
                          </span>
                        )}
                      </td>

                      <td>{getDate(item)}</td>

                      <td>
                        <span
                          className={`admin-transactions-status ${currentStatus}`}
                        >
                          {statusIcon(currentStatus)}
                          {currentStatus}
                        </span>
                      </td>

                      <td>
                        <button
                          className="admin-transactions-view"
                          onClick={() => setSelectedItem(item)}
                        >
                          <Eye size={14} />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="admin-transactions-pagination">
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

      {selectedItem && (
        <div
          className="admin-transactions-overlay"
          onClick={() => setSelectedItem(null)}
        >
          <section
            className="admin-transactions-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <header>
              <div>
                <span>TRANSACTION DETAILS</span>
                <h2>
                  {activeTab === "orders"
                    ? "Purchase order"
                    : "Exchange request"}
                </h2>
              </div>

              <button onClick={() => setSelectedItem(null)}>
                <X size={19} />
              </button>
            </header>

            <div className="admin-transactions-modal-content">
              <p>
                <strong>Transaction ID:</strong>{" "}
                {selectedItem._id || selectedItem.id}
              </p>

              <p>
                <strong>Product:</strong>{" "}
                {getProduct(selectedItem).title || "Not available"}
              </p>

              <p>
                <strong>Buyer / Requester:</strong>{" "}
                {getBuyer(selectedItem).name || "Unknown"}
              </p>

              <p>
                <strong>Seller / Owner:</strong>{" "}
                {getSeller(selectedItem).name || "Unknown"}
              </p>

              {activeTab === "orders" ? (
                <p>
                  <strong>Amount:</strong> {getAmount(selectedItem)}
                </p>
              ) : (
                <>
                  <p>
                    <strong>Requested item:</strong>{" "}
                    {selectedItem.requestedProduct?.title ||
                      selectedItem.requestedProduct?.name ||
                      "Not available"}
                  </p>

                  <p>
                    <strong>Offered item:</strong>{" "}
                    {selectedItem.offeredProduct?.title ||
                      selectedItem.offeredListing?.title ||
                      "Not available"}
                  </p>
                </>
              )}

              <p>
                <strong>Status:</strong> {getStatus(selectedItem)}
              </p>

              <p>
                <strong>Message:</strong>{" "}
                {selectedItem.message || "No message"}
              </p>

              <p>
                <strong>Created:</strong> {getDate(selectedItem)}
              </p>
            </div>
          </section>
        </div>
      )}
    </main>
  );
};

export default AdminTransactions;
