
import mongoose from "mongoose";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import User from "../models/User.js";

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const isParticipant = (conversation, userId) =>
  conversation.participants.some(
    (participant) =>
      participant.toString() === userId.toString()
  );

// @desc Get all conversations of logged-in user
// @route GET /api/chat/conversations
export const getMyConversations = async (req, res, next) => {
  try {
    const conversations = await Conversation.find({
      participants: req.user._id,
    })
      .populate("participants", "name avatar college")
      .sort({ lastMessageAt: -1 });

    const userId = req.user._id;

    const formattedConversations = await Promise.all(
      conversations.map(async (conversation) => {
        const unreadCount = await Message.countDocuments({
          conversation: conversation._id,
          sender: { $ne: userId },
          readBy: { $ne: userId },
        });

        return {
          ...conversation.toObject(),
          unreadCount,
        };
      })
    );

    res.status(200).json({
      success: true,
      count: formattedConversations.length,
      conversations: formattedConversations,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Create or get conversation with another user
// @route POST /api/chat/conversations
export const createOrGetConversation = async (req, res, next) => {
  try {
    const { userId } = req.body;

    if (!userId || !isValidId(userId)) {
      return res.status(400).json({
        success: false,
        message: "A valid user ID is required.",
      });
    }

    if (userId.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot start a conversation with yourself.",
      });
    }

    // Allow both student and admin accounts.
    // Blocked accounts are not allowed.
    const otherUser = await User.findById(userId).select(
      "name avatar college isBlocked role"
    );

    if (!otherUser || otherUser.isBlocked) {
      return res.status(404).json({
        success: false,
        message: "User account not found or unavailable.",
      });
    }

    const participants = [
      req.user._id,
      otherUser._id,
    ].sort((a, b) =>
      a.toString().localeCompare(b.toString())
    );

    let conversation = await Conversation.findOne({
      participants: { $all: participants },
      $expr: {
        $eq: [{ $size: "$participants" }, 2],
      },
    }).populate("participants", "name avatar college");

    if (!conversation) {
      try {
        conversation = await Conversation.create({
          participants,
        });
      } catch (error) {
        if (error.code !== 11000) {
          throw error;
        }
      }

      conversation = await Conversation.findOne({
        participants: { $all: participants },
        $expr: {
          $eq: [{ $size: "$participants" }, 2],
        },
      }).populate("participants", "name avatar college");
    }

    if (!conversation) {
      return res.status(500).json({
        success: false,
        message: "Unable to create conversation.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Conversation is ready.",
      conversation,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get messages of a conversation
// @route GET /api/chat/:conversationId/messages
export const getConversationMessages = async (req, res, next) => {
  try {
    const { conversationId } = req.params;

    if (!isValidId(conversationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID.",
      });
    }

    const conversation = await Conversation.findById(conversationId);

    if (!conversation || !isParticipant(conversation, req.user._id)) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found.",
      });
    }

    const page = Math.max(
      Number.parseInt(req.query.page, 10) || 1,
      1
    );

    const limit = Math.min(
      Math.max(Number.parseInt(req.query.limit, 10) || 30, 1),
      100
    );

    const total = await Message.countDocuments({
      conversation: conversationId,
    });

    const messages = await Message.find({
      conversation: conversationId,
    })
      .populate("sender", "name avatar")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({
      success: true,
      messages: messages.reverse(),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc Mark messages as read
// @route PATCH /api/chat/:conversationId/read
export const markConversationAsRead = async (req, res, next) => {
  try {
    const { conversationId } = req.params;

    if (!isValidId(conversationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID.",
      });
    }

    const conversation = await Conversation.findById(conversationId);

    if (!conversation || !isParticipant(conversation, req.user._id)) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found.",
      });
    }

    const result = await Message.updateMany(
      {
        conversation: conversationId,
        sender: { $ne: req.user._id },
        readBy: { $ne: req.user._id },
      },
      {
        $addToSet: {
          readBy: req.user._id,
        },
      }
    );

    res.status(200).json({
      success: true,
      message: "Messages marked as read.",
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    next(error);
  }
};
