
import React, { useCallback, useEffect, useState } from "react";
import {
  Users,
  Package,
  ShoppingBag,
  RefreshCw,
  Flag,
  ShieldCheck,
  TrendingUp,
  Activity,
  ArrowUpRight,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "./AdminDashboard.css";

const AdminDashboard = () => {
  const [stats, setStats] = useState({});
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentProducts, setRecentProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [dashboardResult, productsResult] =
        await Promise.allSettled([
          api.get("/admin/dashboard"),
          api.get("/admin/products", {
            params: { page: 1, limit: 6 },
          }),
        ]);

      // Dashboard analytics
      if (dashboardResult.status === "rejected") {
        throw dashboardResult.reason;
      }

      const responseData =
        dashboardResult.value.data || {};

      const dashboard =
        responseData.dashboard ||
        responseData.data?.dashboard ||
        responseData.data ||
        responseData;

      // Backend returns statistics, not stats
      setStats(
        dashboard.statistics ||
        dashboard.stats ||
        dashboard
      );

      // Recent students
      setRecentUsers(
        Array.isArray(dashboard.recentUsers)
          ? dashboard.recentUsers
          : dashboard.users || []
      );

      // Recent products
      if (productsResult.status === "fulfilled") {
        const productData =
          productsResult.value.data || {};

        const productResponse =
          productData.data || productData;

        setRecentProducts(
          productResponse.products ||
          productResponse.recentProducts ||
          []
        );
      } else {
        setRecentProducts(
          dashboard.recentProducts ||
          dashboard.products ||
          []
        );
      }
    } catch (err) {
      console.error("Admin dashboard error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load admin dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const cards = [
    {
      title: "Total Students",
      value: stats.totalUsers ?? stats.users ?? 0,
      icon: Users,
      color: "blue",
      link: "/admin/users",
    },
    {
      title: "Total Listings",
      value: stats.totalProducts ?? stats.products ?? 0,
      icon: Package,
      color: "orange",
      link: "/admin/products",
    },
    {
      title: "Total Orders",
      value: stats.totalOrders ?? stats.orders ?? 0,
      icon: ShoppingBag,
      color: "green",
      link: "/admin/orders",
    },
    {
      title: "Exchanges",
      value: stats.totalExchanges ?? stats.exchanges ?? 0,
      icon: RefreshCw,
      color: "purple",
      link: "/admin/exchanges",
    },
    {
      title: "Pending Reports",
      value: stats.pendingReports ?? stats.reports ?? 0,
      icon: Flag,
      color: "red",
      link: "/admin/reports",
    },
    {
      title: "Pending Verification",
      value:
        stats.pendingVerifications ??
        stats.pendingVerification ??
        0,
      icon: ShieldCheck,
      color: "teal",
      link: "/admin/verifications",
    },
  ];

  if (loading) {
    return (
      <div className="admin-loading">
        <LoaderCircle size={30} />
        <p>Loading admin dashboard...</p>
      </div>
    );
  }

  return (
    <main className="admin-dashboard">
      <header className="admin-dashboard-header">
        <div>
          <span className="admin-eyebrow">
            ADMIN CONTROL CENTER
          </span>

          <h1>Dashboard Overview</h1>

          <p>
            Monitor and manage your student marketplace.
          </p>
        </div>

        <button
          className="admin-refresh-button"
          onClick={loadDashboard}
          disabled={loading}
        >
          <Activity size={16} />
          Refresh
        </button>
      </header>

      {error && (
        <div className="admin-error">
          <AlertCircle size={17} />
          <span>{error}</span>

          <button onClick={loadDashboard}>
            Retry
          </button>
        </div>
      )}

      <section className="admin-welcome-card">
        <div>
          <span>JUGAAD BAZAAR ADMIN</span>

          <h2>Manage your marketplace.</h2>

          <p>
            Keep the student community safe, active and trustworthy.
          </p>
        </div>

        <div className="admin-welcome-icon">
          <TrendingUp size={36} />
        </div>
      </section>

      {/* Statistics */}
      <section className="admin-stats-grid">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <Link
              to={card.link}
              className="admin-stat-card"
              key={card.title}
            >
              <div className={`admin-stat-icon ${card.color}`}>
                <Icon size={21} />
              </div>

              <div className="admin-stat-content">
                <span>{card.title}</span>

                <strong>
                  {Number(card.value || 0).toLocaleString("en-IN")}
                </strong>
              </div>

              <ArrowUpRight
                className="admin-stat-arrow"
                size={17}
              />
            </Link>
          );
        })}
      </section>

      {/* Recent Students and Listings */}
      <section className="admin-dashboard-columns">
        {/* Recent Students */}
        <div className="admin-panel-card">
          <div className="admin-panel-heading">
            <div>
              <span>COMMUNITY</span>
              <h2>Recent Students</h2>
            </div>

            <Link to="/admin/users">
              View all <ArrowUpRight size={14} />
            </Link>
          </div>

          {recentUsers.length === 0 ? (
            <div className="admin-empty">
              No recent student records available.
            </div>
          ) : (
            <div className="admin-recent-list">
              {recentUsers.slice(0, 6).map((item) => (
                <div
                  className="admin-recent-item"
                  key={item._id}
                >
                  <div className="admin-user-avatar">
                    {(item.name || "S")
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div className="admin-recent-info">
                    <strong>
                      {item.name || "Student"}
                    </strong>

                    <span>
                      {item.email || "No email available"}
                    </span>
                  </div>

                  <span
                    className={`admin-status ${
                      item.isBlocked ? "blocked" : "active"
                    }`}
                  >
                    {item.isBlocked ? "Blocked" : "Active"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Listings */}
        <div className="admin-panel-card">
          <div className="admin-panel-heading">
            <div>
              <span>MARKETPLACE</span>
              <h2>Recent Listings</h2>
            </div>

            <Link to="/admin/products">
              View all <ArrowUpRight size={14} />
            </Link>
          </div>

          {recentProducts.length === 0 ? (
            <div className="admin-empty">
              No recent product records available.
            </div>
          ) : (
            <div className="admin-recent-list">
              {recentProducts.slice(0, 6).map((item) => (
                <div
                  className="admin-recent-item"
                  key={item._id}
                >
                  <div className="admin-product-avatar">
                    <Package size={17} />
                  </div>

                  <div className="admin-recent-info">
                    <strong>
                      {item.title || "Untitled listing"}
                    </strong>

                    <span>
                      {item.category || "Uncategorized"} · ₹
                      {Number(item.price || 0).toLocaleString("en-IN")}
                    </span>
                  </div>

                  <span className="admin-status active">
                    {item.status || "Available"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Quick Management */}
      <section className="admin-quick-actions">
        <h2>Quick Management</h2>

        <div>
          <Link to="/admin/users">
            <Users size={18} />
            Manage Students
            <ArrowUpRight size={15} />
          </Link>

          <Link to="/admin/products">
            <Package size={18} />
            Moderate Listings
            <ArrowUpRight size={15} />
          </Link>

          <Link to="/admin/reports">
            <Flag size={18} />
            Review Reports
            <ArrowUpRight size={15} />
          </Link>

          <Link to="/admin/verifications">
            <ShieldCheck size={18} />
            Verify Students
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>
    </main>
  );
};

export default AdminDashboard;
