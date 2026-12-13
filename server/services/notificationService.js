
import Notification from "../models/Notification.js";

export const createNotification = async ({
  io = null,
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
    io.to(`user:${recipient}`).emit(
      "new_notification",
      populatedNotification
    );
  }

  return populatedNotification;
};

export const notifyNewOrder = async ({
  io,
  buyer,
  seller,
  order,
  productTitle,
}) => {
  return createNotification({
    io,
    recipient: seller,
    sender: buyer,
    type: "ORDER",
    title: "New purchase request",
    message: `Someone requested to purchase ${productTitle}.`,
    link: "/orders",
    relatedOrder: order,
  });
};

export const notifyOrderUpdate = async ({
  io,
  recipient,
  sender,
  order,
  status,
}) => {
  const messages = {
    accepted: "Your purchase request has been accepted.",
    rejected: "Your purchase request has been rejected.",
    cancelled: "A purchase request has been cancelled.",
    completed: "Your order has been completed.",
  };

  return createNotification({
    io,
    recipient,
    sender,
    type: "ORDER",
    title: "Order update",
    message: messages[status] || "Your order status has changed.",
    link: "/my-orders",
    relatedOrder: order,
  });
};

export const notifyExchangeUpdate = async ({
  io,
  recipient,
  sender,
  exchange,
  status,
}) => {
  const messages = {
    pending: "You received a new exchange request.",
    accepted: "Your exchange request has been accepted.",
    rejected: "Your exchange request has been rejected.",
    cancelled: "An exchange request has been cancelled.",
    completed: "Your exchange has been completed.",
  };

  return createNotification({
    io,
    recipient,
    sender,
    type: "EXCHANGE",
    title: "Exchange update",
    message: messages[status] || "Your exchange status has changed.",
    link: "/my-exchanges",
    relatedExchange: exchange,
  });
};

export const notifyNewMessage = async ({
  io,
  recipient,
  sender,
  conversation,
}) => {
  return createNotification({
    io,
    recipient,
    sender,
    type: "NEW_MESSAGE",
    title: "New message",
    message: "You have received a new chat message.",
    link: `/chat?conversationId=${conversation}`,
  });
};

export default {
  createNotification,
  notifyNewOrder,
  notifyOrderUpdate,
  notifyExchangeUpdate,
  notifyNewMessage,
};
