
import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Product title is required."],
      trim: true,
      minlength: 3,
      maxlength: 120,
    },

    description: {
      type: String,
      required: [true, "Product description is required."],
      trim: true,
      minlength: 10,
      maxlength: 3000,
    },

    category: {
      type: String,
      required: [true, "Product category is required."],
      trim: true,
      maxlength: 60,
      index: true,
    },

    // Lowercase values are canonical.
    // Capitalized values are retained temporarily for legacy records.
    condition: {
      type: String,
      required: true,
      enum: [
        "new",
        "like-new",
        "good",
        "fair",
        "used",
        "New",
        "Like New",
        "Good",
        "Fair",
        "Used",
      ],
      default: "good",
    },

    price: {
      type: Number,
      required: [true, "Selling price is required."],
      min: 0,
    },

    originalPrice: {
      type: Number,
      min: 0,
      default: null,
    },

    images: {
      type: [String],
      default: [],
      validate: {
        validator: (images) => images.length <= 5,
        message: "Maximum 5 product images are allowed.",
      },
    },

    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    college: {
      type: String,
      trim: true,
      default: "",
      maxlength: 120,
      index: true,
    },

    city: {
      type: String,
      trim: true,
      default: "",
      maxlength: 100,
      index: true,
    },

    // Lowercase values are canonical.
    // Legacy capitalized statuses remain readable during migration.
    status: {
      type: String,
      enum: [
        "available",
        "reserved",
        "sold",
        "removed",
        "Available",
        "Reserved",
        "Sold",
        "Removed",
      ],
      default: "available",
      index: true,
    },

    listingType: {
      type: String,
      enum: [
        "sale",
        "exchange",
        "both",
        "Sale",
        "Exchange",
        "Both",
      ],
      default: "sale",
    },

    views: {
      type: Number,
      default: 0,
      min: 0,
    },

    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

productSchema.index({
  title: "text",
  description: "text",
});

productSchema.index({
  category: 1,
  status: 1,
  createdAt: -1,
});

productSchema.index({
  price: 1,
  status: 1,
});

productSchema.index({
  seller: 1,
  status: 1,
  createdAt: -1,
});

const Product = mongoose.model("Product", productSchema);

export default Product;
