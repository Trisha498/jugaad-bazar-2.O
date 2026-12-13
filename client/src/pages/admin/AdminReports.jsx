
import React, { useCallback, useEffect, useState } from "react";
import {
  Search,
  Flag,
  RefreshCw,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  X,
  Package,
  UserRound,
} from "lucide-react";

import api from "../../services/api";
import "./AdminReports.css";

const AdminReports = () => {
  const [reports, setReports] = useState([]);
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
  const [selectedReport, setSelectedReport] = useState(null);

  const limit = 10;

  const loadReports = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = { page, limit };

      if (status !== "all") {
        params.status = status;
      }

      const response = await api.get("/admin/reports", { params });
      const data = response.data || {};

      const list =
        data.reports ||
        data.data?.reports ||
        data.data ||
        [];

      setReports(Array.isArray(list) ? list : []);

      const pageInfo =
        data.pagination ||
        data.data?.pagination ||
        {};

      setPagination({
        total: Number(pageInfo.total ?? data.total ?? list.length),
        totalPages: Number(
          pageInfo.totalPages ?? pageInfo.pages ?? data.totalPages ?? 1
        ),
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load reports."
      );
    } finally {
      setLoading(false);
    }
  }, [page, status]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const filteredReports = reports.filter((report) => {
    const query = search.trim().toLowerCase();

    if (!query) return true;

    const reporter = report.reporter || {};
    const reportedUser = report.reportedUser || report.targetUser || {};
    const product = report.product || report.reportedProduct || {};

    return [
      report.reason,
      report.description,
      report.type,
      report.status,
      reporter.name,
      reporter.email,
      reportedUser.name,
      reportedUser.email,
      product.title,
    ].some((value) =>
      String(value || "").toLowerCase().includes(query)
    );
  });

  const updateReportStatus = async (report, nextStatus) => {
    const id = report._id || report.id;

    const actionText =
      nextStatus === "resolved" ? "resolve" : "dismiss";

    const confirmed = window.confirm(
      `Are you sure you want to ${actionText} this report?`
    );

    if (!confirmed) return;

    try {
      setActionId(String(id));
      setError("");

      await api.patch(`/admin/reports/${id}`, {
        status: nextStatus,
      });

      setReports((previous) =>
        previous.map((item) =>
          String(item._id || item.id) === String(id)
            ? { ...item, status: nextStatus }
            : item
        )
      );

      setSelectedReport((previous) =>
        previous &&
        String(previous._id || previous.id) === String(id)
          ? { ...previous, status: nextStatus }
          : previous
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update report status."
      );
    } finally {
      setActionId("");
    }
  };

  const getStatus = (report) =>
    String(report.status || "pending").toLowerCase();

  const getReportedTarget = (report) => {
    const product = report.product || report.reportedProduct;
    const user = report.reportedUser || report.targetUser;

    if (product) {
      return {
        type: "Product",
        name: product.title || "Reported product",
      };
    }

    if (user) {
      return {
        type: "Student",
        name: user.name || user.email || "Reported student",
      };
    }

    return {
      type: report.type || "Other",
      name: report.targetName || "Target not available",
    };
  };

  return (
    <main className="admin-reports-page">
      <header className="admin-reports-header">
        <div>
          <span className="admin-reports-eyebrow">
            ADMIN CONTROL CENTER
          </span>
          <h1>Reports Management</h1>
          <p>
            Review student complaints and take appropriate action.
          </p>
        </div>

        <button
          className="admin-reports-refresh"
          onClick={loadReports}
          disabled={loading}
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </header>

      {error && (
        <div className="admin-reports-error">
          <AlertCircle size={17} />
          <span>{error}</span>
          <button onClick={() => setError("")}>Dismiss</button>
        </div>
      )}

      <section className="admin-reports-stats">
        <div>
          <Flag size={20} />
          <span>Total matching reports</span>
          <strong>{pagination.total}</strong>
        </div>

        <div>
          <Clock size={20} />
          <span>Pending on this page</span>
          <strong>
            {reports.filter((item) => getStatus(item) === "pending").length}
          </strong>
        </div>

        <div>
          <Eye size={20} />
          <span>Reviewed on this page</span>
          <strong>
            {reports.filter((item) => getStatus(item) === "reviewed").length}
          </strong>
        </div>

        <div>
          <CheckCircle size={20} />
          <span>Resolved on this page</span>
          <strong>
            {reports.filter((item) => getStatus(item) === "resolved").length}
          </strong>
        </div>
      </section>

      <section className="admin-reports-toolbar">
        <div className="admin-reports-search">
          <Search size={17} />
          <input
            type="search"
            placeholder="Search reason, student or product..."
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
          <option value="all">All reports</option>
          <option value="pending">Pending</option>
          <option value="reviewed">Reviewed</option>
          <option value="resolved">Resolved</option>
          <option value="dismissed">Dismissed</option>
        </select>
      </section>

      <section className="admin-reports-card">
        <div className="admin-reports-card-heading">
          <div>
            <h2>Submitted Reports</h2>
            <p>Investigate reports before taking moderation action.</p>
          </div>
          <span>{pagination.total} reports</span>
        </div>

        {loading ? (
          <div className="admin-reports-loading">
            <LoaderCircle size={28} />
            Loading reports...
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="admin-reports-empty">
            <Flag size={34} />
            <h3>No reports found</h3>
            <p>There are no reports matching your current filters.</p>
          </div>
        ) : (
          <div className="admin-reports-table-scroll">
            <table className="admin-reports-table">
              <thead>
                <tr>
                  <th>Report</th>
                  <th>Reported by</th>
                  <th>Reported target</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredReports.map((report) => {
                  const id = String(report._id || report.id);
                  const target = getReportedTarget(report);
                  const currentStatus = getStatus(report);
                  const busy = actionId === id;

                  return (
                    <tr key={id}>
                      <td>
                        <div className="admin-reports-reason">
                          <strong>{report.reason || "General complaint"}</strong>
                          <span>
                            {report.description
                              ? `${report.description.slice(0, 65)}${
                                  report.description.length > 65 ? "..." : ""
                                }`
                              : "No additional details"}
                          </span>
                        </div>
                      </td>

                      <td>
                        <div className="admin-reports-reporter">
                          <strong>
                            {report.reporter?.name || "Unknown student"}
                          </strong>
                          <span>
                            {report.reporter?.email || "No email"}
                          </span>
                        </div>
                      </td>

                      <td>
                        <div className="admin-reports-target">
                          {target.type === "Product" ? (
                            <Package size={15} />
                          ) : (
                            <UserRound size={15} />
                          )}
                          <div>
                            <strong>{target.name}</strong>
                            <span>{target.type}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        {report.createdAt
                          ? new Date(report.createdAt).toLocaleDateString(
                              "en-IN"
                            )
                          : "—"}
                      </td>

                      <td>
                        <span
                          className={`admin-reports-status ${currentStatus}`}
                        >
                          {currentStatus === "resolved" ? (
                            <CheckCircle size={13} />
                          ) : currentStatus === "dismissed" ? (
                            <XCircle size={13} />
                          ) : currentStatus === "reviewed" ? (
                            <Eye size={13} />
                          ) : (
                            <Clock size={13} />
                          )}
                          {currentStatus}
                        </span>
                      </td>

                      <td>
                        <div className="admin-reports-actions">
                          <button
                            className="admin-reports-view"
                            title="View report"
                            onClick={() => setSelectedReport(report)}
                          >
                            <Eye size={15} />
                          </button>

                          {currentStatus !== "resolved" &&
                            currentStatus !== "dismissed" && (
                              <>
                                <button
                                  className="admin-reports-resolve"
                                  title="Resolve report"
                                  disabled={busy}
                                  onClick={() =>
                                    updateReportStatus(report, "resolved")
                                  }
                                >
                                  {busy ? (
                                    <LoaderCircle size={15} />
                                  ) : (
                                    <CheckCircle size={15} />
                                  )}
                                </button>

                                <button
                                  className="admin-reports-dismiss"
                                  title="Dismiss report"
                                  disabled={busy}
                                  onClick={() =>
                                    updateReportStatus(report, "dismissed")
                                  }
                                >
                                  <XCircle size={15} />
                                </button>
                              </>
                            )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="admin-reports-pagination">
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

      {selectedReport && (
        <div
          className="admin-reports-overlay"
          onClick={() => setSelectedReport(null)}
        >
          <section
            className="admin-reports-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="admin-reports-modal-header">
              <div>
                <span>REPORT DETAILS</span>
                <h2>{selectedReport.reason || "General complaint"}</h2>
              </div>

              <button onClick={() => setSelectedReport(null)}>
                <X size={19} />
              </button>
            </header>

            <div className="admin-reports-modal-content">
              <p>
                <strong>Report ID:</strong>{" "}
                {selectedReport._id || selectedReport.id}
              </p>

              <p>
                <strong>Report type:</strong>{" "}
                {selectedReport.type || "Not specified"}
              </p>

              <p>
                <strong>Reported by:</strong>{" "}
                {selectedReport.reporter?.name || "Unknown"}
              </p>

              <p>
                <strong>Reporter email:</strong>{" "}
                {selectedReport.reporter?.email || "Not available"}
              </p>

              <p>
                <strong>Target:</strong>{" "}
                {getReportedTarget(selectedReport).name}
              </p>

              <p>
                <strong>Submitted:</strong>{" "}
                {selectedReport.createdAt
                  ? new Date(selectedReport.createdAt).toLocaleString("en-IN")
                  : "Not available"}
              </p>

              <p>
                <strong>Description:</strong>
                <br />
                {selectedReport.description || "No description provided."}
              </p>

              <p>
                <strong>Current status:</strong>{" "}
                {getStatus(selectedReport)}
              </p>
            </div>

            {getStatus(selectedReport) !== "resolved" &&
              getStatus(selectedReport) !== "dismissed" && (
                <footer className="admin-reports-modal-actions">
                  <button
                    className="admin-reports-modal-dismiss"
                    disabled={
                      actionId ===
                      String(selectedReport._id || selectedReport.id)
                    }
                    onClick={() =>
                      updateReportStatus(selectedReport, "dismissed")
                    }
                  >
                    <XCircle size={15} />
                    Dismiss
                  </button>

                  <button
                    className="admin-reports-modal-resolve"
                    disabled={
                      actionId ===
                      String(selectedReport._id || selectedReport.id)
                    }
                    onClick={() =>
                      updateReportStatus(selectedReport, "resolved")
                    }
                  >
                    <CheckCircle size={15} />
                    Resolve report
                  </button>
                </footer>
              )}
          </section>
        </div>
      )}
    </main>
  );
};

export default AdminReports;
