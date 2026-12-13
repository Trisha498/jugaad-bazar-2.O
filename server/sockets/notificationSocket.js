
import mongoose from "mongoose";
import Notification from "../models/Notification.js";

export const registerNotificationSocket = (io, socket) => {
  const userId = String(socket.user?._id || socket.user);

  socket.on("mark_notification_read", async (payload, callback) => {
    try {
      const notificationId =
        typeof payload === "string"
          ? payload
          : payload?.notificationId;

      if (!mongoose.isValidObjectId(notificationId)) {
        throw new Error("Invalid notification ID.");
      }

      const notification = await Notification.findOneAndUpdate(
        {
          _id: notificationId,
          recipient: userId,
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
        throw new Error("Notification not found.");
      }

      callback?.({
        success: true,
        notificationId: String(notification._id),
      });
    } catch (error) {
      callback?.({
        success: false,
        message: error.message,
      });
    }
  });

  socket.on("mark_all_notifications_read", async (callback) => {
    try {
      const result = await Notification.updateMany(
        {
          recipient: userId,
          isRead: false,
        },
        {
          $set: {
            isRead: true,
            readAt: new Date(),
          },
        }
      );

      callback?.({
        success: true,
        modifiedCount: result.modifiedCount,
      });
    } catch (error) {
      callback?.({
        success: false,
        message: error.message,
      });
    }
  });
};

export default registerNotificationSocket;
