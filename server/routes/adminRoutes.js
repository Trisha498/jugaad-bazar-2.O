import express from "express";

import {
  getAdminDashboard,
  getAdminUsers,
  blockUser,
  unblockUser,
  getVerificationRequests,
  approveVerification,
  rejectVerification,
  getAdminProducts,
  removeProduct,
  getAdminReports,
  updateReportStatus,
} from "../controllers/adminController.js";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, adminOnly);

// Dashboard
router.get("/dashboard", getAdminDashboard);

// Student management
router.get("/users", getAdminUsers);
router.patch("/users/:id/block", blockUser);
router.patch("/users/:id/unblock", unblockUser);

// College verification
router.get("/verifications", getVerificationRequests);
router.patch("/verifications/:id/approve", approveVerification);
router.patch("/verifications/:id/reject", rejectVerification);

// Product moderation
router.get("/products", getAdminProducts);
router.patch("/products/:id/remove", removeProduct);

// Reports
router.get("/reports", getAdminReports);
router.patch("/reports/:id", updateReportStatus);

export default router;