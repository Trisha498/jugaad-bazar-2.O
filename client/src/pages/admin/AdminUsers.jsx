
import React, { useCallback, useEffect, useState } from "react";
import {
  Search,
  Users,
  UserRound,
  ShieldCheck,
  ShieldAlert,
  Ban,
  CheckCircle,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  GraduationCap,
  Mail,
  AlertCircle,
} from "lucide-react";

import api from "../../services/api";
import "./AdminUsers.css";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    pages: 1,
  });

  const limit = 10;

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/users", {
        params: {
          page,
          limit,
          search: search.trim(),
          status: status === "all" ? undefined : status,
        },
      });

      const data = response.data || {};

      const list =
        data.users ||
        data.data?.users ||
        data.data ||
        [];

      setUsers(Array.isArray(list) ? list : []);

      const paginationData =
        data.pagination ||
        data.data?.pagination ||
        {};

      setPagination({
        total: Number(
          paginationData.total ??
          data.total ??
          list.length
        ),
        pages: Number(
          paginationData.pages ??
          paginationData.totalPages ??
          data.totalPages ??
          1
        ),
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load student accounts."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleStatusChange = async (student) => {
    const id = student._id || student.id;
    const currentlyBlocked = Boolean(student.isBlocked);

    const confirmed = window.confirm(
      currentlyBlocked
        ? `Unblock ${student.name || "this student"}?`
        : `Block ${student.name || "this student"}?`
    );

    if (!confirmed) return;

    try {
      setActionId(String(id));
      setError("");

      const endpoint = currentlyBlocked
        ? `/admin/users/${id}/unblock`
        : `/admin/users/${id}/block`;

      await api.patch(endpoint);

      setUsers((previous) =>
        previous.map((item) =>
          String(item._id || item.id) === String(id)
            ? { ...item, isBlocked: !currentlyBlocked }
            : item
        ));
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update this account."
      );
    } finally {
      setActionId("");
    }
  };

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleFilter = (value) => {
    setStatus(value);
    setPage(1);
  };

  const activeCount = users.filter(
    (item) => !item.isBlocked
  ).length;

  const blockedCount = users.filter(
    (item) => item.isBlocked
  ).length;

  return (
    <main className="admin-users-page">
      <header className="admin-users-header">
        <div>
          <span className="admin-users-eyebrow">
            ADMIN CONTROL CENTER
          </span>
          <h1>Student Management</h1>
          <p>Manage registered students and account access.</p>
        </div>

        <button
          className="admin-users-refresh"
          onClick={loadUsers}
          disabled={loading}
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </header>

      {error && (
        <div className="admin-users-error">
          <AlertCircle size={17} />
          <span>{error}</span>
          <button onClick={() => setError("")}>Dismiss</button>
        </div>
      )}

      <section className="admin-users-stats">
        <div>
          <Users size={20} />
          <span>Students on this page</span>
          <strong>{users.length}</strong>
        </div>

        <div>
          <CheckCircle size={20} />
          <span>Active on this page</span>
          <strong>{activeCount}</strong>
        </div>

        <div>
          <Ban size={20} />
          <span>Blocked on this page</span>
          <strong>{blockedCount}</strong>
        </div>

        <div>
          <UserRound size={20} />
          <span>Total matching students</span>
          <strong>{pagination.total}</strong>
        </div>
      </section>

      <section className="admin-users-toolbar">
        <div className="admin-users-search">
          <Search size={17} />
          <input
            type="search"
            placeholder="Search by name or email..."
            value={search}
            onChange={(event) => handleSearch(event.target.value)}
          />
        </div>

        <select
          value={status}
          onChange={(event) => handleFilter(event.target.value)}
        >
          <option value="all">All students</option>
          <option value="active">Active accounts</option>
          <option value="blocked">Blocked accounts</option>
        </select>
      </section>

      <section className="admin-users-table-card">
        <div className="admin-users-table-heading">
          <div>
            <h2>Registered Students</h2>
            <p>Review student accounts and their current status.</p>
          </div>
          <span>{pagination.total} records</span>
        </div>

        {loading ? (
          <div className="admin-users-loading">
            <LoaderCircle size={28} />
            Loading students...
          </div>
        ) : users.length === 0 ? (
          <div className="admin-users-empty">
            <Users size={32} />
            <h3>No students found</h3>
            <p>Try changing your search or account filter.</p>
          </div>
        ) : (
          <div className="admin-users-table-scroll">
            <table className="admin-users-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>College / Course</th>
                  <th>Joined</th>
                  <th>Verification</th>
                  <th>Account Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {users.map((student) => {
                  const id = String(student._id || student.id);
                  const blocked = Boolean(student.isBlocked);
                  const busy = actionId === id;

                  return (
                    <tr key={id}>
                      <td>
                        <div className="admin-users-person">
                          <div className="admin-users-avatar">
                            {student.avatar ? (
                              <img
                                src={student.avatar}
                                alt={student.name || "Student"}
                              />
                            ) : (
                              (student.name || "S")
                                .charAt(0)
                                .toUpperCase()
                            )}
                          </div>

                          <div>
                            <strong>{student.name || "Student"}</strong>
                            <span>
                              <Mail size={12} />
                              {student.email || "No email"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="admin-users-college">
                          <strong>
                            {student.college || "Not provided"}
                          </strong>
                          <span>
                            {student.course || "Course not provided"}
                          </span>
                        </div>
                      </td>

                      <td>
                        {student.createdAt
                          ? new Date(
                              student.createdAt
                            ).toLocaleDateString("en-IN")
                          : "—"}
                      </td>

                      <td>
                        <span
                          className={`admin-users-verification ${
                            student.verificationStatus === "approved" ||
                            student.isVerified
                              ? "verified"
                              : student.verificationStatus === "rejected"
                                ? "rejected"
                                : "pending"
                          }`}
                        >
                          {student.isVerified ||
                          student.verificationStatus === "approved" ? (
                            <ShieldCheck size={13} />
                          ) : (
                            <GraduationCap size={13} />
                          )}

                          {student.isVerified ||
                          student.verificationStatus === "approved"
                            ? "Verified"
                            : student.verificationStatus || "Unverified"}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`admin-users-account-status ${
                            blocked ? "blocked" : "active"
                          }`}
                        >
                          {blocked ? (
                            <ShieldAlert size={13} />
                          ) : (
                            <CheckCircle size={13} />
                          )}

                          {blocked ? "Blocked" : "Active"}
                        </span>
                      </td>

                      <td>
                        <button
                          className={`admin-users-action ${
                            blocked ? "unblock" : "block"
                          }`}
                          onClick={() => handleStatusChange(student)}
                          disabled={busy}
                        >
                          {busy ? (
                            <LoaderCircle size={14} />
                          ) : blocked ? (
                            <CheckCircle size={14} />
                          ) : (
                            <Ban size={14} />
                          )}

                          {busy
                            ? "Updating..."
                            : blocked
                              ? "Unblock"
                              : "Block"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="admin-users-pagination">
          <span>
            Page {page} of {Math.max(1, pagination.pages)}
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
              disabled={page >= pagination.pages || loading}
              onClick={() => setPage((previous) => previous + 1)}
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};

export default AdminUsers;
