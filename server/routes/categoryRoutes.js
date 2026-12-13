
import express from "express";

import {
  getPublicCategories,
  getAdminCategories,
  createCategory,
  updateCategory,
  toggleCategoryStatus,
} from "../controllers/categoryController.js";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Public marketplace categories
router.get("/", getPublicCategories);

// Admin-only category management
router.get("/admin", protect, adminOnly, getAdminCategories);
router.post("/admin", protect, adminOnly, createCategory);
router.patch("/admin/:id", protect, adminOnly, updateCategory);
router.patch("/admin/:id/toggle", protect, adminOnly, toggleCategoryStatus);

export default router;
