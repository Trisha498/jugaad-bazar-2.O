import express from "express";

import {
  createExchange,
  getMyExchanges,
  acceptExchange,
  rejectExchange,
  cancelExchange,
  completeExchange,
} from "../controllers/exchangeController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/my-exchanges", getMyExchanges);
router.post("/", createExchange);

router.patch("/:id/accept", acceptExchange);
router.patch("/:id/reject", rejectExchange);
router.patch("/:id/cancel", cancelExchange);
router.patch("/:id/complete", completeExchange);

export default router;