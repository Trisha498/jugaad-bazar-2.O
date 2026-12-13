import mongoose from "mongoose";
import Report from "../models/Report.js";
import Product from "../models/Product.js";
import User from "../models/User.js";

// @desc    Submit a product or user report
// @route   POST /api/reports
// @access  Private
export const createReport = async (req, res) => {
  const {
    targetType,
    targetId,
    reason,
    description = "",
  } = req.body;

  const allowedTypes = ["Product", "User"];

  const allowedReasons = [
    "Fraud or scam",
    "Fake or misleading listing",
    "Prohibited item",
    "Harassment or abusive behaviour",
    "Spam",
    "Suspicious account",
    "Other",
  ];

  if (!allowedTypes.includes(targetType)) {
    return res.status(400).json({
      success: false,
      message: "Target type must be Product or User.",
    });
  }

  if (!mongoose.isValidObjectId(targetId)) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid target ID.",
    });
  }

  if (!allowedReasons.includes(reason)) {
    return res.status(400).json({
      success: false,
      message: "Please select a valid report reason.",
    });
  }

  if (
    typeof description !== "string" ||
    description.length > 1000
  ) {
    return res.status(400).json({
      success: false,
      message: "Description cannot exceed 1000 characters.",
    });
  }

  if (
    targetType === "User" &&
    targetId === req.user._id.toString()
  ) {
    return res.status(400).json({
      success: false,
      message: "You cannot report your own account.",
    });
  }

  let target;

  if (targetType === "Product") {
    target = await Product.findById(targetId);

    if (!target || target.status === "Removed") {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    if (target.seller.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot report your own product.",
      });
    }
  } else {
    target = await User.findById(targetId);

    if (!target || target.isBlocked) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }
  }

  const duplicateFilter = {
    reporter: req.user._id,
    status: { $in: ["Pending", "Under Review"] },
    ...(targetType === "Product"
      ? { reportedProduct: target._id }
      : { reportedUser: target._id }),
  };

  const existingReport = await Report.findOne(duplicateFilter);

  if (existingReport) {
    return res.status(409).json({
      success: false,
      message: "You already have an active report for this target.",
    });
  }

  const report = await Report.create({
    reporter: req.user._id,
    targetType,
    reportedProduct: targetType === "Product" ? target._id : null,
    reportedUser: targetType === "User" ? target._id : null,
    reason,
    description: description.trim(),
  });

  return res.status(201).json({
    success: true,
    message: "Your report has been submitted for review.",
    report,
  });
};