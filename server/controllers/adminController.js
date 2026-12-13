import mongoose from "mongoose";

import User from "../models/User.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import Exchange from "../models/Exchange.js";
import Review from "../models/Review.js";
import Report from "../models/Report.js";
import Notification from "../models/Notification.js";

// @desc    Get admin dashboard analytics
// @route   GET /api/admin/dashboard
// @access  Admin
export const getAdminDashboard = async (req, res) => {
  const [
    totalUsers,
    totalProducts,
    availableProducts,
    soldProducts,
    totalOrders,
    completedOrders,
    totalExchanges,
    completedExchanges,
    totalReviews,
    pendingReports,
    pendingVerifications,
    recentUsers,
    recentReports,
  ] = await Promise.all([
    User.countDocuments({ role: "student" }),
    Product.countDocuments({ status: { $ne: "Removed" } }),
    Product.countDocuments({ status: "Available" }),
    Product.countDocuments({ status: "Sold" }),
    Order.countDocuments(),
    Order.countDocuments({ status: "Completed" }),
    Exchange.countDocuments(),
    Exchange.countDocuments({ status: "Completed" }),
    Review.countDocuments(),
    Report.countDocuments({ status: "Pending" }),
    User.countDocuments({ verificationStatus: "pending" }),
    User.find({ role: "student" })
      .select("name email college avatar createdAt isBlocked")
      .sort({ createdAt: -1 })
      .limit(5),
    Report.find()
      .populate("reporter", "name email")
      .sort({ createdAt: -1 })
      .limit(5),
  ]);

  return res.status(200).json({
    success: true,
    statistics: {
      totalUsers,
      totalProducts,
      availableProducts,
      soldProducts,
      totalOrders,
      completedOrders,
      totalExchanges,
      completedExchanges,
      totalReviews,
      pendingReports,
      pendingVerifications,
      completedTransactions: completedOrders + completedExchanges,
    },
    recentUsers,
    recentReports,
  });
};

// @desc    Get users with search and pagination
// @route   GET /api/admin/users
// @access  Admin
export const getAdminUsers = async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(
    50,
    Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
  );

  const filter = {
    role: "student",
  };

  if (req.query.search) {
    const search = String(req.query.search).trim().slice(0, 100);
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filter.$or = [
      { name: { $regex: escaped, $options: "i" } },
      { email: { $regex: escaped, $options: "i" } },
      { college: { $regex: escaped, $options: "i" } },
    ];
  }

  if (req.query.status === "blocked") {
    filter.isBlocked = true;
  } else if (req.query.status === "active") {
    filter.isBlocked = false;
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select(
        "name email college course avatar city isBlocked isVerified verificationStatus ratingAverage ratingCount createdAt"
      )
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    User.countDocuments(filter),
  ]);

  return res.status(200).json({
    success: true,
    users,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
};

// @desc    Block a student account
// @route   PATCH /api/admin/users/:id/block
// @access  Admin
export const blockUser = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid user ID.",
    });
  }

  if (req.params.id === req.user._id.toString()) {
    return res.status(400).json({
      success: false,
      message: "You cannot block your own administrator account.",
    });
  }

  const user = await User.findOneAndUpdate(
    {
      _id: req.params.id,
      role: "student",
    },
    {
      $set: { isBlocked: true },
    },
    { new: true }
  ).select("name email isBlocked");

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "Student account not found.",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Student account blocked successfully.",
    user,
  });
};

// @desc    Unblock a student account
// @route   PATCH /api/admin/users/:id/unblock
// @access  Admin
export const unblockUser = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid user ID.",
    });
  }

  const user = await User.findOneAndUpdate(
    {
      _id: req.params.id,
      role: "student",
    },
    {
      $set: { isBlocked: false },
    },
    { new: true }
  ).select("name email isBlocked");

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "Student account not found.",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Student account unblocked successfully.",
    user,
  });
};

// @desc    Get pending college verification requests
// @route   GET /api/admin/verifications
// @access  Admin
export const getVerificationRequests = async (req, res) => {
  const requests = await User.find({
    verificationStatus: "pending",
  })
    .select(
      "+collegeEmail +studentId name email college course verificationStatus verificationRequestedAt"
    )
    .sort({ verificationRequestedAt: 1 });

  return res.status(200).json({
    success: true,
    count: requests.length,
    requests,
  });
};

// @desc    Approve a college verification request
// @route   PATCH /api/admin/verifications/:id/approve
// @access  Admin
export const approveVerification = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid user ID.",
    });
  }

  const user = await User.findOneAndUpdate(
    {
      _id: req.params.id,
      verificationStatus: "pending",
    },
    {
      $set: {
        verificationStatus: "verified",
        isVerified: true,
        verificationRejectionReason: "",
      },
    },
    { new: true, runValidators: true }
  ).select("name email college isVerified verificationStatus");

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "Pending verification request not found.",
    });
  }

  await Notification.create({
    recipient: user._id,
    sender: req.user._id,
    type: "SYSTEM",
    title: "College profile verified",
    message: "Your college verification request has been approved.",
    link: "/profile",
  });

  return res.status(200).json({
    success: true,
    message: "College verification approved.",
    user,
  });
};

// @desc    Reject a college verification request
// @route   PATCH /api/admin/verifications/:id/reject
// @access  Admin
export const rejectVerification = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid user ID.",
    });
  }

  const reason =
    typeof req.body.reason === "string"
      ? req.body.reason.trim()
      : "";

  if (!reason || reason.length > 300) {
    return res.status(400).json({
      success: false,
      message: "Provide a rejection reason of up to 300 characters.",
    });
  }

  const user = await User.findOneAndUpdate(
    {
      _id: req.params.id,
      verificationStatus: "pending",
    },
    {
      $set: {
        verificationStatus: "rejected",
        isVerified: false,
        verificationRejectionReason: reason,
      },
    },
    { new: true, runValidators: true }
  ).select("name email college isVerified verificationStatus");

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "Pending verification request not found.",
    });
  }

  await Notification.create({
    recipient: user._id,
    sender: req.user._id,
    type: "SYSTEM",
    title: "College verification update",
    message: `Your verification request was not approved. Reason: ${reason}`,
    link: "/profile",
  });

  return res.status(200).json({
    success: true,
    message: "College verification request rejected.",
    user,
  });
};

// @desc    Get products for moderation
// @route   GET /api/admin/products
// @access  Admin
export const getAdminProducts = async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(
    50,
    Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
  );

  const filter = {};

  if (["Available", "Reserved", "Sold", "Removed"].includes(req.query.status)) {
    filter.status = req.query.status;
  }

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate("seller", "name email college isBlocked")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Product.countDocuments(filter),
  ]);

  return res.status(200).json({
    success: true,
    products,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
};

// @desc    Remove a product from marketplace
// @route   PATCH /api/admin/products/:id/remove
// @access  Admin
export const removeProduct = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid product ID.",
    });
  }

  const product = await Product.findByIdAndUpdate(
    req.params.id,
    {
      $set: { status: "Removed" },
    },
    { new: true }
  );

  if (!product) {
    return res.status(404).json({
      success: false,
      message: "Product not found.",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Product removed from marketplace.",
    product,
  });
};

// @desc    Get reports for moderation
// @route   GET /api/admin/reports
// @access  Admin
export const getAdminReports = async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(
    50,
    Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
  );

  const filter = {};

  if (
    ["Pending", "Under Review", "Resolved", "Dismissed"].includes(
      req.query.status
    )
  ) {
    filter.status = req.query.status;
  }

  const [reports, total] = await Promise.all([
    Report.find(filter)
      .populate("reporter", "name email")
      .populate("reportedUser", "name email college isBlocked")
      .populate("reportedProduct", "title price status seller")
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Report.countDocuments(filter),
  ]);

  return res.status(200).json({
    success: true,
    reports,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
};

// @desc    Update a report's moderation status
// @route   PATCH /api/admin/reports/:id
// @access  Admin
export const updateReportStatus = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid report ID.",
    });
  }

  const { status, adminNote = "" } = req.body;

  const allowedStatuses = [
    "Under Review",
    "Resolved",
    "Dismissed",
  ];

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid report status.",
    });
  }

  if (
    typeof adminNote !== "string" ||
    adminNote.length > 1000
  ) {
    return res.status(400).json({
      success: false,
      message: "Admin note cannot exceed 1000 characters.",
    });
  }

  const report = await Report.findByIdAndUpdate(
    req.params.id,
    {
      $set: {
        status,
        adminNote: adminNote.trim(),
        reviewedBy: req.user._id,
        reviewedAt: new Date(),
      },
    },
    { new: true, runValidators: true }
  );

  if (!report) {
    return res.status(404).json({
      success: false,
      message: "Report not found.",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Report status updated.",
    report,
  });
};