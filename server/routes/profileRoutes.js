import express from "express";

import {
  getMyProfile,
  updateMyProfile,
  uploadAvatar,
  getPublicProfile,
  requestCollegeVerification,
  getVerificationStatus,
} from "../controllers/profileController.js";

import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Public profile
router.get("/user/:userId", getPublicProfile);

// Protected profile routes
router.use(protect);

router.get("/me", getMyProfile);
router.patch("/me", updateMyProfile);
router.patch("/avatar", upload.single("avatar"), uploadAvatar);

router.post("/verification", requestCollegeVerification);
router.get("/verification", getVerificationStatus);

export default router;