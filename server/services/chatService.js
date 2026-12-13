
import mongoose from "mongoose";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

const getId = (value) => String(value?._id || value);

export const getConversationForUser = async (
  conversationId,
  userId
) => {
  if (!mongoose.isValidObjectId(conversationId)) {
    throw new Error("Invalid conversation ID.");
  }

  const conversation = await Conversation.findOne({
    _id: conversationId,
    participants: userId,
  });

  if (!conversation) {
    throw new Error("Conversation not found or access denied.");
  }

  return conversation;
};

export const getConversationMessages = async (
  conversationId,
  userId,
  { page = 1, limit = 30 } = {}
) => {
  await getConversationForUser(conversationId, userId);

  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 30));

  const [messages, total] = await Promise.all([
    Message.find({ conversation: conversationId })
      .populate("sender", "name avatar")
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit)
      .lean(),

    Message.countDocuments({ conversation: conversationId }),
  ]);

  return {
    messages: messages.reverse(),
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit),
    },
  };
};

export const createChatMessage = async ({
  conversationId,
  senderId,
  text,
  io = null,
}) => {
  const messageText = String(text || "").trim();

  if (!messageText) {
    throw new Error("Message cannot be empty.");
  }

  if (messageText.length > 5000) {
    throw new Error("Message cannot exceed 5000 characters.");
  }

  const conversation = await getConversationForUser(
    conversationId,
    senderId
  );

  const message = await Message.create({
    conversation: conversationId,
    sender: senderId,
    text: messageText,
    readBy: [senderId],
  });

  await Conversation.findByIdAndUpdate(conversationId, {
    $set: {
      lastMessage: messageText,
      lastMessageAt: new Date(),
    },
  });

  const populatedMessage = await Message.findById(message._id)
    .populate("sender", "name avatar")
    .lean();

  if (io) {
    io.to(`conversation:${conversationId}`).emit(
      "new_message",
      populatedMessage
    );

    const participants = conversation.participants || [];

    for (const participant of participants) {
      if (getId(participant) !== getId(senderId)) {
        io.to(`user:${getId(participant)}`).emit(
          "chat_notification",
          {
            conversationId,
            message: populatedMessage,
          }
        );
      }
    }
  }

  return populatedMessage;
};

export const markConversationMessagesRead = async ({
  conversationId,
  userId,
  io = null,
}) => {
  const conversation = await getConversationForUser(
    conversationId,
    userId
  );

  const result = await Message.updateMany(
    {
      conversation: conversationId,
      sender: { $ne: userId },
      readBy: { $ne: userId },
    },
    {
      $addToSet: { readBy: userId },
    }
  );

  if (io) {
    io.to(`conversation:${conversationId}`).emit(
      "messages_read",
      {
        conversationId,
        userId: getId(userId),
      }
    );
  }

  return {
    modifiedCount: result.modifiedCount,
    conversation,
  };
};

export default {
  getConversationForUser,
  getConversationMessages,
  createChatMessage,
  markConversationMessagesRead,
};
