
import User from "../models/User.js";
import Product from "../models/Product.js";
import Review from "../models/Review.js";
import Order from "../models/Order.js";
import Exchange from "../models/Exchange.js";
import uploadToCloudinary from "../utils/uploadToCloudinary.js";

const formatProfile = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  college: user.college,
  course: user.course,
  avatar: user.avatar,
  bio: user.bio,
  city: user.city,
  role: user.role,
  isVerified: user.isVerified,
  verificationStatus: user.verificationStatus || "unverified",
  ratingAverage: user.ratingAverage || 0,
  ratingCount: user.ratingCount || 0,
  createdAt: user.createdAt,
});

// GET LOGGED-IN USER'S PROFILE
export const getMyProfile = async (req, res) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User profile not found.",
    });
  }

  const [listingCount, activeListingCount, soldCount, boughtCount,
    reviewCount, completedOrders, completedExchanges] = await Promise.all([
    Product.countDocuments({
      seller: user._id,
      status: { $nin: ["removed", "Removed"] },
    }),

    Product.countDocuments({
      seller: user._id,
      status: { $in: ["available", "Available"] },
    }),

    Order.countDocuments({
      seller: user._id,
      status: "Completed",
    }),

    Order.countDocuments({
      buyer: user._id,
      status: "Completed",
    }),

    Review.countDocuments({ reviewee: user._id }),

    Order.countDocuments({
      $or: [{ buyer: user._id }, { seller: user._id }],
      status: "Completed",
    }),

    Exchange.countDocuments({
      $or: [{ proposer: user._id }, { receiver: user._id }],
      status: "Completed",
    }),
  ]);

  return res.status(200).json({
    success: true,
    profile: formatProfile(user),
    statistics: {
      listings: listingCount,
      activeListings: activeListingCount,
      productsSold: soldCount,
      productsBought: boughtCount,
      reviews: reviewCount,
      completedOrders,
      completedExchanges,
      completedTransactions: completedOrders + completedExchanges,
    },
  });
};

// UPDATE LOGGED-IN USER'S PROFILE
export const updateMyProfile = async (req, res) => {
  const allowedFields = ["name", "college", "course", "bio", "city"];
  const updates = {};

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      if (typeof req.body[field] !== "string") {
        return res.status(400).json({
          success: false,
          message: `${field} must be a text value.`,
        });
      }

      updates[field] = req.body[field].trim();
    }
  }

  if (updates.name !== undefined && (updates.name.length < 2 || updates.name.length > 60)) {
    return res.status(400).json({
      success: false,
      message: "Name must contain 2 to 60 characters.",
    });
  }

  if (updates.college !== undefined && updates.college.length > 120) {
    return res.status(400).json({
      success: false,
      message: "College name cannot exceed 120 characters.",
    });
  }

  if (updates.course !== undefined && updates.course.length > 100) {
    return res.status(400).json({
      success: false,
      message: "Course cannot exceed 100 characters.",
    });
  }

  if (updates.bio !== undefined && updates.bio.length > 300) {
    return res.status(400).json({
      success: false,
      message: "Bio cannot exceed 300 characters.",
    });
  }

  if (updates.city !== undefined && updates.city.length > 100) {
    return res.status(400).json({
      success: false,
      message: "City cannot exceed 100 characters.",
    });
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User profile not found.",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Profile updated successfully.",
    profile: formatProfile(user),
  });
};

// UPLOAD PROFILE AVATAR
export const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a profile image.",
      });
    }

    const result = await uploadToCloudinary(
      req.file.buffer,
      "jugaad-bazaar/avatars"
    );

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { avatar: result.secure_url } },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User profile not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile picture updated successfully.",
      avatar: user.avatar,
      profile: formatProfile(user),
    });
  } catch (error) {
    console.error("Avatar upload error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to upload profile picture.",
    });
  }
};

// GET PUBLIC STUDENT PROFILE
export const getPublicProfile = async (req, res) => {
  const user = await User.findById(req.params.userId).select(
    "name college course avatar bio city role isVerified verificationStatus ratingAverage ratingCount createdAt"
  );

  if (!user || user.isBlocked) {
    return res.status(404).json({
      success: false,
      message: "Student profile not found.",
    });
  }

  const [products, reviews] = await Promise.all([
    Product.find({
      seller: user._id,
      status: { $in: ["available", "Available"] },
    })
      .select("title images price category condition college city status")
      .sort({ createdAt: -1 })
      .limit(12),

    Review.find({ reviewee: user._id })
      .populate("reviewer", "name avatar")
      .sort({ createdAt: -1 })
      .limit(10),
  ]);

  return res.status(200).json({
    success: true,
    profile: formatProfile(user),
    products,
    reviews,
  });
};

// SUBMIT COLLEGE VERIFICATION REQUEST
export const requestCollegeVerification = async (req, res) => {
  const { collegeEmail, studentId } = req.body;

  if (
    typeof collegeEmail !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(collegeEmail.trim())
  ) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid college email address.",
    });
  }

  if (typeof studentId !== "string" || studentId.trim().length < 2) {
    return res.status(400).json({
      success: false,
      message: "Please provide your student ID.",
    });
  }

  if (studentId.trim().length > 80) {
    return res.status(400).json({
      success: false,
      message: "Student ID cannot exceed 80 characters.",
    });
  }

  const user = await User.findById(req.user._id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User account not found.",
    });
  }

  if (user.verificationStatus === "verified" || user.isVerified) {
    return res.status(409).json({
      success: false,
      message: "Your college profile is already verified.",
    });
  }

  if (user.verificationStatus === "pending") {
    return res.status(409).json({
      success: false,
      message: "Your verification request is already under review.",
    });
  }

  user.collegeEmail = collegeEmail.trim().toLowerCase();
  user.studentId = studentId.trim();
  user.verificationStatus = "pending";
  user.verificationRequestedAt = new Date();
  user.verificationRejectionReason = "";

  await user.save();

  return res.status(201).json({
    success: true,
    message:
      "College verification request submitted. It is waiting for administrator review.",
    verificationStatus: user.verificationStatus,
  });
};

// GET OWN COLLEGE VERIFICATION STATUS
export const getVerificationStatus = async (req, res) => {
  const user = await User.findById(req.user._id).select(
    "college collegeEmail verificationStatus verificationRequestedAt verificationRejectionReason isVerified"
  );

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User account not found.",
    });
  }

  return res.status(200).json({
    success: true,
    verification: {
      college: user.college,
      collegeEmail: user.collegeEmail || "",
      status: user.verificationStatus || "unverified",
      requestedAt: user.verificationRequestedAt,
      rejectionReason: user.verificationRejectionReason || "",
      isVerified: user.isVerified,
    },
  });
};
