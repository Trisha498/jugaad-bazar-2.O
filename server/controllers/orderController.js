
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

// CREATE PURCHASE REQUEST
export const createOrder = async (req, res) => {
  const { productId, message = "" } = req.body;

  if (!mongoose.isValidObjectId(productId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid product ID.",
    });
  }

  if (typeof message !== "string" || message.length > 500) {
    return res.status(400).json({
      success: false,
      message: "Message cannot exceed 500 characters.",
    });
  }

  const product = await Product.findOne({
    _id: productId,
    status: { $in: ["available", "Available"] },
    listingType: { $in: ["sale", "both", "Sale", "Both"] },
  });

  if (!product) {
    return res.status(404).json({
      success: false,
      message: "This product is not available for purchase.",
    });
  }

  if (product.seller.toString() === req.user._id.toString()) {
    return res.status(400).json({
      success: false,
      message: "You cannot purchase your own product.",
    });
  }

  const existingRequest = await Order.findOne({
    buyer: req.user._id,
    product: product._id,
    status: { $in: ["Requested", "Accepted"] },
  });

  if (existingRequest) {
    return res.status(409).json({
      success: false,
      message: "You already have an active request for this product.",
    });
  }

  const order = await Order.create({
    buyer: req.user._id,
    seller: product.seller,
    product: product._id,
    price: product.price,
    productTitle: product.title,
    productImage: product.images[0] || "",
    message: message.trim(),
  });

  return res.status(201).json({
    success: true,
    message: "Purchase request sent successfully.",
    order,
  });
};

// GET MY ORDERS
export const getMyOrders = async (req, res) => {
  const orders = await Order.find({
    buyer: req.user._id,
  })
    .populate("seller", "name college avatar")
    .populate("product", "title images status")
    .sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    count: orders.length,
    orders,
  });
};

// GET MY SALES
export const getMySales = async (req, res) => {
  const orders = await Order.find({
    seller: req.user._id,
  })
    .populate("buyer", "name college avatar")
    .populate("product", "title images status")
    .sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    count: orders.length,
    orders,
  });
};

// ACCEPT PURCHASE REQUEST
export const acceptOrder = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid order ID.",
    });
  }

  const order = await Order.findOne({
    _id: req.params.id,
    seller: req.user._id,
    status: "Requested",
  });

  if (!order) {
    return res.status(404).json({
      success: false,
      message: "Pending purchase request not found.",
    });
  }

  const product = await Product.findOneAndUpdate(
    {
      _id: order.product,
      seller: req.user._id,
      status: { $in: ["available", "Available"] },
    },
    {
      $set: { status: "reserved" },
    },
    { new: true }
  );

  if (!product) {
    return res.status(409).json({
      success: false,
      message: "This product is no longer available.",
    });
  }

  order.status = "Accepted";
  order.acceptedAt = new Date();

  await order.save();

  await Order.updateMany(
    {
      _id: { $ne: order._id },
      product: order.product,
      status: "Requested",
    },
    {
      $set: { status: "Rejected" },
    }
  );

  return res.status(200).json({
    success: true,
    message: "Purchase request accepted. Product reserved.",
    order,
  });
};

// REJECT PURCHASE REQUEST
export const rejectOrder = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid order ID.",
    });
  }

  const order = await Order.findOneAndUpdate(
    {
      _id: req.params.id,
      seller: req.user._id,
      status: "Requested",
    },
    {
      $set: { status: "Rejected" },
    },
    { new: true }
  );

  if (!order) {
    return res.status(404).json({
      success: false,
      message: "Pending purchase request not found.",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Purchase request rejected.",
    order,
  });
};

// CANCEL PURCHASE REQUEST
export const cancelOrder = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid order ID.",
    });
  }

  const order = await Order.findOneAndUpdate(
    {
      _id: req.params.id,
      buyer: req.user._id,
      status: "Requested",
    },
    {
      $set: { status: "Cancelled" },
    },
    { new: true }
  );

  if (!order) {
    return res.status(404).json({
      success: false,
      message: "Pending purchase request not found.",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Purchase request cancelled.",
    order,
  });
};

// COMPLETE TRANSACTION
export const completeOrder = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid order ID.",
    });
  }

  const order = await Order.findOne({
    _id: req.params.id,
    seller: req.user._id,
    status: "Accepted",
  });

  if (!order) {
    return res.status(404).json({
      success: false,
      message: "Accepted order not found.",
    });
  }

  const product = await Product.findOneAndUpdate(
    {
      _id: order.product,
      seller: req.user._id,
      status: { $in: ["reserved", "Reserved"] },
    },
    {
      $set: { status: "sold" },
    },
    { new: true }
  );

  if (!product) {
    return res.status(409).json({
      success: false,
      message: "Product reservation could not be verified.",
    });
  }

  order.status = "Completed";
  order.completedAt = new Date();

  await order.save();

  return res.status(200).json({
    success: true,
    message: "Transaction marked as completed.",
    order,
  });
};
