import mongoose from "mongoose";
import Review from "../models/Review.js";
import Order from "../models/Order.js";
import Exchange from "../models/Exchange.js";
import User from "../models/User.js";

const isValidId = (id) => mongoose.isValidObjectId(id);

// Recalculate the user's average rating after a new review.
const updateUserRating = async (userId) => {
  const result = await Review.aggregate([
    {
      $match: {
        reviewee: new mongoose.Types.ObjectId(userId),
      },
    },
    {
      $group: {
        _id: "$reviewee",
        averageRating: { $avg: "$rating" },
        totalReviews: { $sum: 1 },
      },
    },
  ]);

  const averageRating = result[0]?.averageRating || 0;
  const totalReviews = result[0]?.totalReviews || 0;

  await User.findByIdAndUpdate(userId, {
    $set: {
      ratingAverage: Number(averageRating.toFixed(1)),
      ratingCount: totalReviews,
    },
  });
};

// @desc    Create a review after a completed transaction
// @route   POST /api/reviews
// @access  Private
export const createReview = async (req, res) => {
  const {
    transactionType,
    transactionId,
    rating,
    comment = "",
  } = req.body;

  if (!["Order", "Exchange"].includes(transactionType)) {
    return res.status(400).json({
      success: false,
      message: "Transaction type must be Order or Exchange.",
    });
  }

  if (!isValidId(transactionId)) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid transaction ID.",
    });
  }

  const numericRating = Number(rating);

  if (
    !Number.isInteger(numericRating) ||
    numericRating < 1 ||
    numericRating > 5
  ) {
    return res.status(400).json({
      success: false,
      message: "Rating must be a whole number between 1 and 5.",
    });
  }

  if (typeof comment !== "string" || comment.length > 1000) {
    return res.status(400).json({
      success: false,
      message: "Review must be 1000 characters or fewer.",
    });
  }

  let reviewee;
  let productId = null;
  let transaction;

  if (transactionType === "Order") {
    transaction = await Order.findById(transactionId);

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (transaction.status !== "Completed") {
      return res.status(400).json({
        success: false,
        message: "You can review only completed orders.",
      });
    }

    const currentUserId = req.user._id.toString();
    const buyerId = transaction.buyer.toString();
    const sellerId = transaction.seller.toString();

    if (currentUserId === buyerId) {
      reviewee = transaction.seller;
    } else if (currentUserId === sellerId) {
      reviewee = transaction.buyer;
    } else {
      return res.status(403).json({
        success: false,
        message: "You are not a participant in this order.",
      });
    }

    productId = transaction.product || null;
  } else {
    transaction = await Exchange.findById(transactionId);

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Exchange request not found.",
      });
    }

    if (transaction.status !== "Completed") {
      return res.status(400).json({
        success: false,
        message: "You can review only completed exchanges.",
      });
    }

    const currentUserId = req.user._id.toString();
    const proposerId = transaction.proposer.toString();
    const receiverId = transaction.receiver.toString();

    if (currentUserId === proposerId) {
      reviewee = transaction.receiver;
    } else if (currentUserId === receiverId) {
      reviewee = transaction.proposer;
    } else {
      return res.status(403).json({
        success: false,
        message: "You are not a participant in this exchange.",
      });
    }
  }

  if (reviewee.toString() === req.user._id.toString()) {
    return res.status(400).json({
      success: false,
      message: "You cannot review yourself.",
    });
  }

  const duplicateFilter =
    transactionType === "Order"
      ? { reviewer: req.user._id, order: transaction._id }
      : { reviewer: req.user._id, exchange: transaction._id };

  const existingReview = await Review.findOne(duplicateFilter);

  if (existingReview) {
    return res.status(409).json({
      success: false,
      message: "You have already reviewed this transaction.",
    });
  }

  try {
    const review = await Review.create({
      reviewer: req.user._id,
      reviewee,
      transactionType,
      order: transactionType === "Order" ? transaction._id : null,
      exchange:
        transactionType === "Exchange" ? transaction._id : null,
      product: productId,
      rating: numericRating,
      comment: comment.trim(),
    });

    await updateUserRating(reviewee);

    const populatedReview = await Review.findById(review._id)
      .populate("reviewer", "name avatar college")
      .populate("reviewee", "name avatar ratingAverage ratingCount")
      .populate("product", "title images");

    return res.status(201).json({
      success: true,
      message: "Thank you! Your review has been submitted.",
      review: populatedReview,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this transaction.",
      });
    }

    throw error;
  }
};

// @desc    Get reviews received by a user
// @route   GET /api/reviews/user/:userId
// @access  Public
export const getUserReviews = async (req, res) => {
  if (!isValidId(req.params.userId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid user ID.",
    });
  }

  const user = await User.findById(req.params.userId).select(
    "name avatar college ratingAverage ratingCount"
  );

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  const reviews = await Review.find({
    reviewee: req.params.userId,
  })
    .populate("reviewer", "name avatar college")
    .populate("product", "title images")
    .sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    user,
    count: reviews.length,
    reviews,
  });
};

// @desc    Get reviews written by the logged-in user
// @route   GET /api/reviews/my-reviews
// @access  Private
export const getMyReviews = async (req, res) => {
  const reviews = await Review.find({
    reviewer: req.user._id,
  })
    .populate("reviewee", "name avatar college")
    .populate("product", "title images")
    .sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    count: reviews.length,
    reviews,
  });
};