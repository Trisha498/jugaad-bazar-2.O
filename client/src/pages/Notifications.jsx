
import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bell,
  CheckCheck,
  Trash2,
  MessageCircle,
  ShoppingBag,
  RefreshCw,
  Star,
  ShieldCheck,
  Info,
  LoaderCircle,
  ArrowRight,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./Notifications.css";

const getIcon = (type) => {
  switch (String(type || "").toUpperCase()) {
    case "NEW_MESSAGE":
      return MessageCircle;
    case "ORDER":
      return ShoppingBag;
    case "EXCHANGE":
      return RefreshCw;
    case "REVIEW":
      return Star;
    case "SYSTEM":
      return ShieldCheck;
    default:
      return Info;
  }
};

const Notifications = () => {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
      setError("");

      const response = await api.get("/notifications?limit=100");
      const data = response.data || {};

      const list =
        data.notifications ||
        data.data?.notifications ||
        data.data ||
        [];

      setItems(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load notifications."
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const markAllRead = async () => {
    try {
      setBusy("all");
      await api.patch("/notifications/read-all");

      setItems((previous) =>
        previous.map((item) => ({ ...item, isRead: true }))
      );
    } catch (err) {
      setError(err.response?.data?.message || "Update failed.");
    } finally {
      setBusy("");
    }
  };

  const markRead = async (id) => {
    try {
      setBusy(id);
      await api.patch(`/notifications/${id}/read`);

      setItems((previous) =>
        previous.map((item) =>
          String(item._id) === id
            ? { ...item, isRead: true }
            : item
        )
      );
    } catch (err) {
      setError(err.response?.data?.message || "Update failed.");
    } finally {
      setBusy("");
    }
  };

  const remove = async (id) => {
    try {
      setBusy(id);
      await api.delete(`/notifications/${id}`);

      setItems((previous) =>
        previous.filter((item) => String(item._id) !== id)
      );
    } catch (err) {
      setError(err.response?.data?.message || "Delete failed.");
    } finally {
      setBusy("");
    }
  };

  const unread = items.filter((item) => !item.isRead).length;

  return (
    <main className="notifications-page">
      <header className="notifications-page-header">
        <div>
          <span>STAY IN THE LOOP</span>
          <h1>Your Notifications</h1>
          <p>All your marketplace updates in one place.</p>
        </div>

        {unread > 0 && (
          <button
            className="notifications-read-all"
            onClick={markAllRead}
            disabled={busy === "all"}
          >
            <CheckCheck size={16} />
            Mark all as read
          </button>
        )}
      </header>

      <div className="notifications-summary">
        <Bell size={19} />
        <span>
          {unread} unread {unread === 1 ? "notification" : "notifications"}
        </span>
        <strong>{items.length} total</strong>
      </div>

      {error && (
        <div className="notifications-error">
          {error}
          <button onClick={() => setError("")}>Dismiss</button>
        </div>
      )}

      {loading ? (
        <div className="notifications-page-loading">
          <LoaderCircle size={30} />
          Loading your updates...
        </div>
      ) : items.length === 0 ? (
        <div className="notifications-page-empty">
          <Bell size={35} />
          <h2>Nothing to see yet</h2>
          <p>New order, exchange and chat updates will appear here.</p>
          <Link to="/marketplace">
            Explore marketplace <ArrowRight size={15} />
          </Link>
        </div>
      ) : (
        <section className="notifications-page-list">
          {items.map((item) => {
            const Icon = getIcon(item.type);
            const id = String(item._id);

            return (
              <article
                className={`notifications-page-item ${
                  item.isRead ? "read" : "unread"
                }`}
                key={id}
              >
                <div className="notifications-page-icon">
                  <Icon size={19} />
                </div>

                <div className="notifications-page-content">
                  <strong>{item.title}</strong>
                  <p>{item.message}</p>

                  <span>
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                        })
                      : "Recently"}
                  </span>

                  {item.link && (
                    <Link
                      to={item.link}
                      className="notifications-open-link"
                      onClick={() => {
                        if (!item.isRead) markRead(id);
                      }}
                    >
                      Open update <ArrowRight size={13} />
                    </Link>
                  )}
                </div>

                <div className="notifications-page-actions">
                  {!item.isRead && (
                    <button
                      title="Mark as read"
                      disabled={busy === id}
                      onClick={() => markRead(id)}
                    >
                      <CheckCheck size={16} />
                    </button>
                  )}

                  <button
                    title="Delete"
                    disabled={busy === id}
                    onClick={() => remove(id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
};

export default Notifications;
