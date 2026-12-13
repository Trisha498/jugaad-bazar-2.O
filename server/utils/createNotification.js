
import Notification from "../models/Notification.js";

const createNotification = async ({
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

  return notification;
};

export default createNotification;
