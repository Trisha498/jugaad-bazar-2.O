
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  X,
  MessageCircle,
  ShoppingBag,
  RefreshCw,
  Star,
  ShieldCheck,
  Info,
  LoaderCircle,
} from "lucide-react";
import api from "../services/api";
import socket from "../services/socket";
import { useAuth } from "../context/AuthContext";
import "./NotificationBell.css";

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

const getNotificationId = (notification) =>
  String(notification?._id || notification?.id || "");

const NotificationBell = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const panelRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [actionId, setActionId] = useState("");
  const [error, setError] = useState("");

  const loadNotifications = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
      setError("");

      const [listResponse, countResponse] = await Promise.all([
        api.get("/notifications?limit=20"),
        api.get("/notifications/unread-count"),
      ]);

      const listData = listResponse.data || {};
      const countData = countResponse.data || {};

      const list =
        listData.notifications ||
        listData.data?.notifications ||
        listData.data ||
        [];

      setNotifications(Array.isArray(list) ? list : []);

      setUnreadCount(
        Number(
          countData.unreadCount ??
          countData.count ??
          countData.data?.unreadCount ??
          0
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not load notifications."
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    loadNotifications();
  }, [user, loadNotifications]);

  useEffect(() => {
    if (!user) return;

    if (!socket.connected) {
      socket.connect();
    }

    const handleNewNotification = (notification) => {
      if (!notification) return;

      const notificationId = getNotificationId(notification);

      setNotifications((previous) => {
        if (
          notificationId &&
          previous.some(
            (item) => getNotificationId(item) === notificationId
          )
        ) {
          return previous;
        }

        return [notification, ...previous].slice(0, 20);
      });

      if (!notification.isRead) {
        setUnreadCount((previous) => previous + 1);
      }
    };

    socket.on("new_notification", handleNewNotification);

    return () => {
      socket.off("new_notification", handleNewNotification);
    };
  }, [user]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        panelRef.current &&
        !panelRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const markAsRead = async (notificationId) => {
    try {
      setActionId(notificationId);

      await api.patch(`/notifications/${notificationId}/read`);

      setNotifications((previous) =>
        previous.map((item) =>
          getNotificationId(item) === notificationId
            ? { ...item, isRead: true }
            : item
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to mark notification as read."
      );
    } finally {
      setActionId("");
    }
  };

  const markAllAsRead = async () => {
    try {
      setActionId("all");

      await api.patch("/notifications/read-all");

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, isRead: true }))
      );

      setUnreadCount(0);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update notifications."
      );
    } finally {
      setActionId("");
    }
  };

  const deleteNotification = async (notificationId) => {
    try {
      setActionId(notificationId);

      const selected = notifications.find(
        (item) => getNotificationId(item) === notificationId
      );

      await api.delete(`/notifications/${notificationId}`);

      setNotifications((previous) =>
        previous.filter(
          (item) => getNotificationId(item) !== notificationId
        )
      );

      if (selected && !selected.isRead) {
        setUnreadCount((previous) => Math.max(0, previous - 1));
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete notification."
      );
    } finally {
      setActionId("");
    }
  };

  const openNotification = async (notification) => {
    const id = getNotificationId(notification);

    if (!notification.isRead) {
      await markAsRead(id);
    }

    setOpen(false);

    if (notification.link) {
      navigate(notification.link);
    }
  };

  if (!user) return null;

  return (
    <div className="notification-wrapper" ref={panelRef}>
      <button
        type="button"
        className={`notification-bell-button ${open ? "active" : ""}`}
        onClick={() => {
          setOpen((previous) => !previous);
          if (!open) loadNotifications();
        }}
        aria-label="Notifications"
        aria-expanded={open}
      >
        <Bell size={19} />

        {unreadCount > 0 && (
          <span className="notification-count">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="notification-panel">
          <div className="notification-panel-header">
            <div>
              <h3>Notifications</h3>
              <p>
                {unreadCount > 0
                  ? `${unreadCount} unread updates`
                  : "You're all caught up"}
              </p>
            </div>

            <button
              className="notification-close"
              onClick={() => setOpen(false)}
              aria-label="Close notifications"
            >
              <X size={17} />
            </button>
          </div>

          {unreadCount > 0 && (
            <button
              className="notification-mark-all"
              onClick={markAllAsRead}
              disabled={actionId === "all"}
            >
              <CheckCheck size={14} />
              Mark all as read
            </button>
          )}

          {error && (
            <div className="notification-error">
              {error}
              <button onClick={() => setError("")}>×</button>
            </div>
          )}

          <div className="notification-list">
            {loading && notifications.length === 0 ? (
              <div className="notification-loading">
                <LoaderCircle size={23} />
                <span>Loading notifications...</span>
              </div>
            ) : notifications.length === 0 ? (
              <div className="notification-empty">
                <div>
                  <Bell size={25} />
                </div>
                <strong>No notifications yet</strong>
                <span>Updates from your marketplace will appear here.</span>
              </div>
            ) : (
              notifications.map((notification) => {
                const id = getNotificationId(notification);
                const Icon = getIcon(notification.type);
                const busy = actionId === id;

                return (
                  <div
                    className={`notification-item ${
                      notification.isRead ? "read" : "unread"
                    }`}
                    key={id}
                  >
                    <button
                      className="notification-item-main"
                      onClick={() => openNotification(notification)}
                    >
                      <div className="notification-item-icon">
                        <Icon size={17} />
                      </div>

                      <div className="notification-item-content">
                        <strong>{notification.title}</strong>
                        <p>{notification.message}</p>

                        <span>
                          {notification.createdAt
                            ? new Date(
                                notification.createdAt
                              ).toLocaleString("en-IN", {
                                day: "numeric",
                                month: "short",
                                hour: "numeric",
                                minute: "2-digit",
                              })
                            : "Recently"}
                        </span>
                      </div>

                      {!notification.isRead && (
                        <span className="notification-unread-dot" />
                      )}
                    </button>

                    <div className="notification-item-actions">
                      {!notification.isRead && (
                        <button
                          title="Mark as read"
                          disabled={busy}
                          onClick={() => markAsRead(id)}
                        >
                          <Check size={14} />
                        </button>
                      )}

                      <button
                        title="Delete notification"
                        disabled={busy}
                        onClick={() => deleteNotification(id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="notification-panel-footer">
            <button
              onClick={() => {
                setOpen(false);
                navigate("/notifications");
              }}
            >
              View notifications
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
