
import express from "express";

import {
  getMyConversations,
  createOrGetConversation,
  getConversationMessages,
  markConversationAsRead,
} from "../controllers/chatController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/conversations", getMyConversations);

router.post("/conversations", createOrGetConversation);

router.get("/:conversationId/messages", getConversationMessages);

router.patch("/:conversationId/read", markConversationAsRead);

export default router;
