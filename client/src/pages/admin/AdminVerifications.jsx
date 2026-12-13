
import React, { useCallback, useEffect, useState } from "react";
import {
  Search,
  GraduationCap,
  RefreshCw,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  ShieldCheck,
  ShieldAlert,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  X,
  Mail,
  UserRound,
} from "lucide-react";

import api from "../../services/api";
import "./AdminVerifications.css";

const AdminVerifications = () => {
  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("pending");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
  });

  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState("");
  const [error, setError] = useState("");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const limit = 10;

  const loadRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = { page, limit };

      if (status !== "all") {
        params.status = status;
      }

      const response = await api.get("/admin/verifications", {
        params,
      });

      const data = response.data || {};

      const list =
        data.requests ||
        data.verifications ||
        data.data?.requests ||
        data.data?.verifications ||
        data.data ||
        [];

      setRequests(Array.isArray(list) ? list : []);

      const pageInfo =
        data.pagination ||
        data.data?.pagination ||
        {};

      setPagination({
        total: Number(pageInfo.total ?? data.total ?? list.length),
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
        "Unable to load verification requests."
      );
    } finally {
      setLoading(false);
    }
  }, [page, status]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const filteredRequests = requests.filter((request) => {
    const student = request.student || request.user || {};
    const query = search.trim().toLowerCase();

    if (!query) return true;

    return [
      student.name,
      student.email,
      student.college,
      student.course,
      student.collegeEmail,
      request.college,
      request.collegeEmail,
      request.studentId,
    ].some((value) =>
      String(value || "").toLowerCase().includes(query)
    );
  });

  const handleVerification = async (request, decision) => {
    const student = request.student || request.user || {};
    const id = student._id || student.id || request._id;

    if (!id) {
      setError("Student ID is missing from this verification request.");
      return;
    }

    const approved = decision === "approve";

    const reason = approved
      ? ""
      : rejectionReason.trim();

    if (!approved && !reason) {
      setError("Please enter a reason before rejecting the request.");
      return;
    }

    const confirmed = window.confirm(
      approved
        ? `Approve verification for ${student.name || "this student"}?`
        : `Reject verification for ${student.name || "this student"}?`
    );

    if (!confirmed) return;

    try {
      setActionId(String(id));
      setError("");

      const endpoint = approved
        ? `/admin/verifications/${id}/approve`
        : `/admin/verifications/${id}/reject`;

      await api.patch(endpoint, {
        reason,
        rejectionReason: reason,
      });

      setSelectedRequest(null);
      setRejectionReason("");

      await loadRequests();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update verification status."
      );
    } finally {
      setActionId("");
    }
  };

  const getStatus = (request) =>
    String(
      request.verificationStatus ||
      request.status ||
      request.student?.verificationStatus ||
      "pending"
    ).toLowerCase();

  const getStudent = (request) =>
    request.student || request.user || request;

  return (
    <main className="admin-verifications-page">
      <header className="admin-verifications-header">
        <div>
          <span className="admin-verifications-eyebrow">
            ADMIN CONTROL CENTER
          </span>
          <h1>College Verification</h1>
          <p>
            Review student identity and college verification requests.
          </p>
        </div>

        <button
          className="admin-verifications-refresh"
          onClick={loadRequests}
          disabled={loading}
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </header>

      {error && (
        <div className="admin-verifications-error">
          <AlertCircle size={17} />
          <span>{error}</span>
          <button onClick={() => setError("")}>Dismiss</button>
        </div>
      )}

      <section className="admin-verifications-stats">
        <div>
          <GraduationCap size={21} />
          <span>Matching requests</span>
          <strong>{pagination.total}</strong>
        </div>

        <div>
          <Clock size={21} />
          <span>Pending on this page</span>
          <strong>
            {requests.filter((item) => getStatus(item) === "pending").length}
          </strong>
        </div>

        <div>
          <ShieldCheck size={21} />
          <span>Approved on this page</span>
          <strong>
            {requests.filter((item) => getStatus(item) === "approved").length}
          </strong>
        </div>

        <div>
          <ShieldAlert size={21} />
          <span>Rejected on this page</span>
          <strong>
            {requests.filter((item) => getStatus(item) === "rejected").length}
          </strong>
        </div>
      </section>

      <section className="admin-verifications-toolbar">
        <div className="admin-verifications-search">
          <Search size={17} />
          <input
            type="search"
            placeholder="Search student, college or email..."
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
          <option value="pending">Pending requests</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="all">All requests</option>
        </select>
      </section>

      <section className="admin-verifications-card">
        <div className="admin-verifications-card-heading">
          <div>
            <h2>Student Verification Requests</h2>
            <p>
              Verify submitted student information before approving access.
            </p>
          </div>

          <span>{pagination.total} requests</span>
        </div>

        {loading ? (
          <div className="admin-verifications-loading">
            <LoaderCircle size={28} />
            Loading verification requests...
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="admin-verifications-empty">
            <GraduationCap size={34} />
            <h3>No verification requests found</h3>
            <p>Try another status or search term.</p>
          </div>
        ) : (
          <div className="admin-verifications-table-scroll">
            <table className="admin-verifications-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>College</th>
                  <th>College Email</th>
                  <th>Submitted</th>
                  <th>Status</th>
                  <th>Review</th>
                </tr>
              </thead>

              <tbody>
                {filteredRequests.map((request) => {
                  const student = getStudent(request);
                  const id = String(
                    student._id || student.id || request._id
                  );

                  const currentStatus = getStatus(request);
                  const busy = actionId === id;

                  return (
                    <tr key={id}>
                      <td>
                        <div className="admin-verifications-student">
                          <div className="admin-verifications-avatar">
                            {(student.name || "S")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <strong>{student.name || "Unknown student"}</strong>
                            <span>{student.email || "No email"}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="admin-verifications-college">
                          <strong>
                            {student.college || request.college || "Not provided"}
                          </strong>
                          <span>
                            {student.course || "Course not provided"}
                          </span>
                        </div>
                      </td>

                      <td>
                        {student.collegeEmail ||
                          request.collegeEmail ||
                          "Not provided"}
                      </td>

                      <td>
                        {request.verificationRequestedAt ||
                        request.createdAt
                          ? new Date(
                              request.verificationRequestedAt ||
                              request.createdAt
                            ).toLocaleDateString("en-IN")
                          : "—"}
                      </td>

                      <td>
                        <span
                          className={`admin-verifications-status ${currentStatus}`}
                        >
                          {currentStatus === "approved" ? (
                            <CheckCircle size={13} />
                          ) : currentStatus === "rejected" ? (
                            <XCircle size={13} />
                          ) : (
                            <Clock size={13} />
                          )}

                          {currentStatus}
                        </span>
                      </td>

                      <td>
                        <button
                          className="admin-verifications-view"
                          onClick={() => {
                            setSelectedRequest(request);
                            setRejectionReason("");
                          }}
                        >
                          <Eye size={14} />
                          Review
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="admin-verifications-pagination">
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

      {selectedRequest && (
        <div
          className="admin-verifications-overlay"
          onClick={() => setSelectedRequest(null)}
        >
          <section
            className="admin-verifications-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="admin-verifications-modal-header">
              <div>
                <span>STUDENT VERIFICATION REVIEW</span>
                <h2>Review student details</h2>
              </div>

              <button onClick={() => setSelectedRequest(null)}>
                <X size={19} />
              </button>
            </header>

            <div className="admin-verifications-modal-content">
              {(() => {
                const student = getStudent(selectedRequest);

                return (
                  <>
                    <div className="admin-verifications-modal-person">
                      <div className="admin-verifications-modal-avatar">
                        <UserRound size={24} />
                      </div>

                      <div>
                        <strong>{student.name || "Unknown student"}</strong>
                        <span>{student.email || "No account email"}</span>
                      </div>
                    </div>

                    <p>
                      <GraduationCap size={15} />
                      <strong>College:</strong>{" "}
                      {student.college || selectedRequest.college || "Not provided"}
                    </p>

                    <p>
                      <strong>Course:</strong>{" "}
                      {student.course || "Not provided"}
                    </p>

                    <p>
                      <Mail size={15} />
                      <strong>College email:</strong>{" "}
                      {student.collegeEmail ||
                        selectedRequest.collegeEmail ||
                        "Not provided"}
                    </p>

                    <p>
                      <strong>Student ID:</strong>{" "}
                      {student.studentId ||
                        selectedRequest.studentId ||
                        "Not provided"}
                    </p>

                    <p>
                      <strong>Request status:</strong>{" "}
                      {getStatus(selectedRequest)}
                    </p>

                    {student.verificationRejectionReason && (
                      <p>
                        <strong>Previous rejection reason:</strong>{" "}
                        {student.verificationRejectionReason}
                      </p>
                    )}
                  </>
                );
              })()}
            </div>

            {getStatus(selectedRequest) === "pending" && (
              <>
                <label className="admin-verifications-rejection-label">
                  Rejection reason (required only when rejecting)
                </label>

                <textarea
                  value={rejectionReason}
                  onChange={(event) =>
                    setRejectionReason(event.target.value)
                  }
                  placeholder="Explain why the verification request is rejected..."
                  rows={3}
                />

                <footer className="admin-verifications-modal-actions">
                  <button
                    className="admin-verifications-reject"
                    disabled={
                      actionId ===
                      String(
                        getStudent(selectedRequest)._id ||
                        getStudent(selectedRequest).id ||
                        selectedRequest._id
                      )
                    }
                    onClick={() =>
                      handleVerification(selectedRequest, "reject")
                    }
                  >
                    <XCircle size={15} />
                    Reject
                  </button>

                  <button
                    className="admin-verifications-approve"
                    disabled={
                      actionId ===
                      String(
                        getStudent(selectedRequest)._id ||
                        getStudent(selectedRequest).id ||
                        selectedRequest._id
                      )
                    }
                    onClick={() =>
                      handleVerification(selectedRequest, "approve")
                    }
                  >
                    <ShieldCheck size={15} />
                    Approve student
                  </button>
                </footer>
              </>
            )}
          </section>
        </div>
      )}
    </main>
  );
};

export default AdminVerifications;
