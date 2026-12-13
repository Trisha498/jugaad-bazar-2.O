
import mongoose from "mongoose";
import Conversation from "../models/Conversation.js";
import {
  createChatMessage,
  markConversationMessagesRead,
} from "../services/chatService.js";

const getUserId = (user) => String(user?._id || user);

export const registerChatSocket = (io, socket) => {
  const userId = getUserId(socket.user);

  socket.on("join_conversation", async (conversationId, callback) => {
    try {
      if (!mongoose.isValidObjectId(conversationId)) {
        throw new Error("Invalid conversation ID.");
      }

      const conversation = await Conversation.findOne({
        _id: conversationId,
        participants: userId,
      }).select("_id");

      if (!conversation) {
        throw new Error("Conversation not found or access denied.");
      }

      const room = `conversation:${conversationId}`;

      socket.join(room);

      callback?.({
        success: true,
        conversationId,
      });
    } catch (error) {
      callback?.({
        success: false,
        message: error.message,
      });
    }
  });

  socket.on("leave_conversation", (conversationId) => {
    if (!mongoose.isValidObjectId(conversationId)) return;

    socket.leave(`conversation:${conversationId}`);
  });

  socket.on("send_message", async (payload, callback) => {
    try {
      const { conversationId, text } = payload || {};

      const message = await createChatMessage({
        conversationId,
        senderId: userId,
        text,
        io,
      });

      callback?.({
        success: true,
        message,
      });
    } catch (error) {
      callback?.({
        success: false,
        message: error.message || "Unable to send message.",
      });
    }
  });

  socket.on("mark_read", async (payload, callback) => {
    try {
      const conversationId =
        typeof payload === "string"
          ? payload
          : payload?.conversationId;

      const result = await markConversationMessagesRead({
        conversationId,
        userId,
        io,
      });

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

export default registerChatSocket;
