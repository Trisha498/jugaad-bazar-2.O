import express from "express";

import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getMyListings,
} from "../controllers/productController.js";

import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";
import validateProductCategory from "../middleware/categoryMiddleware.js";

const router = express.Router();

// Public marketplace
router.get("/", getProducts);
router.get("/my-listings", protect, getMyListings);
router.get("/:id", getProductById);

// Create product
router.post(
  "/",
  protect,
  upload.array("images", 5),
  validateProductCategory,
  createProduct
);

// Update product
router.patch(
  "/:id",
  protect,
  upload.array("images", 5),
  validateProductCategory,
  updateProduct
);

// Delete product
router.delete("/:id", protect, deleteProduct);

export default router;