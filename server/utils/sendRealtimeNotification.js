
import Notification from "../models/Notification.js";

const sendRealtimeNotification = async ({
  io,
  recipient,
  sender = null,
  type = "SYSTEM",
  title,
  message,
  link = "",
  relatedOrder = null,
  relatedExchange = null,
}) => {
  if (!recipient || !title || !message) {
    throw new Error(
      "Recipient, title and message are required."
    );
  }

  const notification = await Notification.create({
    recipient,
    sender,
    type,
    title,
    message,
    link,
    relatedOrder,
    relatedExchange,
  });

  const populatedNotification = await Notification.findById(
    notification._id
  )
    .populate("sender", "name avatar")
    .lean();

  if (io) {
    io.to(`user:${String(recipient)}`).emit(
      "new_notification",
      populatedNotification
    );
  }

  return populatedNotification;
};

export default sendRealtimeNotification;
