import mongoose from "mongoose";
import Notification from "../models/Notification.js";

// @desc    Get notifications of logged-in user
// @route   GET /api/notifications
// @access  Private
export const getNotifications = async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(
    50,
    Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
  );

  const filter = {
    recipient: req.user._id,
  };

  if (req.query.status === "unread") {
    filter.isRead = false;
  } else if (req.query.status === "read") {
    filter.isRead = true;
  }

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filter)
      .populate("sender", "name avatar")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Notification.countDocuments(filter),

    Notification.countDocuments({
      recipient: req.user._id,
      isRead: false,
    }),
  ]);

  return res.status(200).json({
    success: true,
    notifications,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
    unreadCount,
  });
};

// @desc    Get unread notification count
// @route   GET /api/notifications/unread-count
// @access  Private
export const getUnreadCount = async (req, res) => {
  const unreadCount = await Notification.countDocuments({
    recipient: req.user._id,
    isRead: false,
  });

  return res.status(200).json({
    success: true,
    unreadCount,
  });
};

// @desc    Mark one notification as read
// @route   PATCH /api/notifications/:id/read
// @access  Private
export const markAsRead = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid notification ID.",
    });
  }

  const notification = await Notification.findOneAndUpdate(
    {
      _id: req.params.id,
      recipient: req.user._id,
    },
    {
      $set: {
        isRead: true,
        readAt: new Date(),
      },
    },
    { new: true }
  );

  if (!notification) {
    return res.status(404).json({
      success: false,
      message: "Notification not found.",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Notification marked as read.",
    notification,
  });
};

// @desc    Mark all notifications as read
// @route   PATCH /api/notifications/read-all
// @access  Private
export const markAllAsRead = async (req, res) => {
  await Notification.updateMany(
    {
      recipient: req.user._id,
      isRead: false,
    },
    {
      $set: {
        isRead: true,
        readAt: new Date(),
      },
    }
  );

  return res.status(200).json({
    success: true,
    message: "All notifications marked as read.",
  });
};

// @desc    Delete one notification
// @route   DELETE /api/notifications/:id
// @access  Private
export const deleteNotification = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid notification ID.",
    });
  }

  const notification = await Notification.findOneAndDelete({
    _id: req.params.id,
    recipient: req.user._id,
  });

  if (!notification) {
    return res.status(404).json({
      success: false,
      message: "Notification not found.",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Notification deleted successfully.",
  });
};

// @desc    Delete all notifications of logged-in user
// @route   DELETE /api/notifications
// @access  Private
export const deleteAllNotifications = async (req, res) => {
  const result = await Notification.deleteMany({
    recipient: req.user._id,
  });

  return res.status(200).json({
    success: true,
    message: "All notifications deleted.",
    deletedCount: result.deletedCount,
  });
};