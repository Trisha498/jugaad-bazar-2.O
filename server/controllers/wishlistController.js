
import mongoose from "mongoose";
import Wishlist from "../models/Wishlist.js";
import Product from "../models/Product.js";

// GET WISHLIST
export const getWishlist = async (req, res) => {
  let wishlist = await Wishlist.findOne({
    user: req.user._id,
  }).populate({
    path: "products",
    match: { status: { $in: ["available", "Available"] } },
    populate: {
      path: "seller",
      select: "name college avatar",
    },
  });

  if (!wishlist) {
    wishlist = await Wishlist.create({
      user: req.user._id,
      products: [],
    });
  }

  res.status(200).json({
    success: true,
    products: wishlist.products,
    count: wishlist.products.length,
  });
};

// ADD PRODUCT TO WISHLIST
export const addToWishlist = async (req, res) => {
  const { productId } = req.body;

  if (!mongoose.isValidObjectId(productId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid product ID.",
    });
  }

  const product = await Product.findOne({
    _id: productId,
    status: { $in: ["available", "Available"] },
  });

  if (!product) {
    return res.status(404).json({
      success: false,
      message: "Product is not available.",
    });
  }

  if (product.seller.toString() === req.user._id.toString()) {
    return res.status(400).json({
      success: false,
      message: "You cannot add your own product to wishlist.",
    });
  }

  const wishlist = await Wishlist.findOneAndUpdate(
    { user: req.user._id },
    {
      $addToSet: { products: productId },
      $setOnInsert: { user: req.user._id },
    },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    }
  );

  await wishlist.populate({
    path: "products",
    populate: {
      path: "seller",
      select: "name college avatar",
    },
  });

  res.status(200).json({
    success: true,
    message: "Product added to wishlist.",
    products: wishlist.products,
  });
};

// REMOVE PRODUCT FROM WISHLIST
export const removeFromWishlist = async (req, res) => {
  const { productId } = req.params;

  if (!mongoose.isValidObjectId(productId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid product ID.",
    });
  }

  const wishlist = await Wishlist.findOneAndUpdate(
    { user: req.user._id },
    { $pull: { products: productId } },
    { new: true }
  );

  res.status(200).json({
    success: true,
    message: "Product removed from wishlist.",
    products: wishlist?.products || [],
  });
};

// CHECK WISHLIST STATUS
export const checkWishlist = async (req, res) => {
  const { productId } = req.params;

  if (!mongoose.isValidObjectId(productId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid product ID.",
    });
  }

  const wishlist = await Wishlist.findOne({
    user: req.user._id,
    products: productId,
  }).select("_id");

  res.status(200).json({
    success: true,
    isWishlisted: Boolean(wishlist),
  });
};
