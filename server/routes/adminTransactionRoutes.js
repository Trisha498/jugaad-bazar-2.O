
import express from "express";

import {
  getAdminOrders,
  getAdminExchanges,
} from "../controllers/adminTransactionController.js";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, adminOnly);

router.get("/orders", getAdminOrders);
router.get("/exchanges", getAdminExchanges);

export default router;
