
import express from "express";

import {
  createOrder,
  getMyOrders,
  getMySales,
  acceptOrder,
  rejectOrder,
  cancelOrder,
  completeOrder,
} from "../controllers/orderController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/", createOrder);

router.get("/my-orders", getMyOrders);
router.get("/my-sales", getMySales);

router.patch("/:id/accept", acceptOrder);
router.patch("/:id/reject", rejectOrder);
router.patch("/:id/cancel", cancelOrder);
router.patch("/:id/complete", completeOrder);

export default router;
