import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    reviewee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    transactionType: {
      type: String,
      enum: ["Order", "Exchange"],
      required: true,
    },

    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      default: null,
    },

    exchange: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Exchange",
      default: null,
    },

    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      default: null,
    },

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    comment: {
      type: String,
      trim: true,
      maxlength: [1000, "Review cannot exceed 1000 characters"],
      default: "",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

reviewSchema.index(
  { reviewer: 1, order: 1 },
  {
    unique: true,
    partialFilterExpression: { order: { $type: "objectId" } },
  }
);

reviewSchema.index(
  { reviewer: 1, exchange: 1 },
  {
    unique: true,
    partialFilterExpression: { exchange: { $type: "objectId" } },
  }
);

reviewSchema.index({ reviewee: 1, createdAt: -1 });

const Review =
  mongoose.models.Review ||
  mongoose.model("Review", reviewSchema);

export default Review;