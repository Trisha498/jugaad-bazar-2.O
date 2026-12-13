
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import api from "../services/api";
import { useAuth } from "./AuthContext";

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const { user } = useAuth();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchNotifications = useCallback(async () => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return [];
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.get("/notifications");

      const data = response.data?.data || response.data;

      const items =
        data?.notifications ||
        data?.items ||
        [];

      const unread =
        data?.unreadCount ??
        items.filter((item) => !item.isRead).length;

      setNotifications(Array.isArray(items) ? items : []);
      setUnreadCount(Number(unread) || 0);

      return items;
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load notifications."
      );
      return [];
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const markAsRead = useCallback(async (notificationId) => {
    try {
      await api.patch(
        `/notifications/${notificationId}/read`
      );

      setNotifications((previous) =>
        previous.map((item) =>
          String(item._id) === String(notificationId)
            ? { ...item, isRead: true }
            : item
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));

      return { success: true };
    } catch (err) {
      return {
        success: false,
        message:
          err.response?.data?.message ||
          "Unable to mark notification as read.",
      };
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    try {
      await api.patch("/notifications/read-all");

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true,
        }))
      );

      setUnreadCount(0);

      return { success: true };
    } catch (err) {
      return {
        success: false,
        message:
          err.response?.data?.message ||
          "Unable to mark all notifications as read.",
      };
    }
  }, []);

  const deleteNotification = useCallback(
    async (notificationId) => {
      try {
        await api.delete(
          `/notifications/${notificationId}`
        );

        setNotifications((previous) => {
          const target = previous.find(
            (item) =>
              String(item._id) === String(notificationId)
          );

          if (target && !target.isRead) {
            setUnreadCount((count) =>
              Math.max(0, count - 1)
            );
          }

          return previous.filter(
            (item) =>
              String(item._id) !== String(notificationId)
          );
        });

        return { success: true };
      } catch (err) {
        return {
          success: false,
          message:
            err.response?.data?.message ||
            "Unable to delete notification.",
        };
      }
    },
    []
  );

  const deleteAllNotifications = useCallback(async () => {
    try {
      await api.delete("/notifications");

      setNotifications([]);
      setUnreadCount(0);

      return { success: true };
    } catch (err) {
      return {
        success: false,
        message:
          err.response?.data?.message ||
          "Unable to clear notifications.",
      };
    }
  }, []);

  const value = useMemo(
    () => ({
      notifications,
      unreadCount,
      loading,
      error,
      fetchNotifications,
      markAsRead,
      markAllAsRead,
      deleteNotification,
      deleteAllNotifications,
    }),
    [
      notifications,
      unreadCount,
      loading,
      error,
      fetchNotifications,
      markAsRead,
      markAllAsRead,
      deleteNotification,
      deleteAllNotifications,
    ]
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      "useNotifications must be used inside NotificationProvider."
    );
  }

  return context;
}

export default NotificationContext;
