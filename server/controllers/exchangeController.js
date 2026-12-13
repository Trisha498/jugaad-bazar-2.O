import mongoose from "mongoose";
import Exchange from "../models/Exchange.js";
import Product from "../models/Product.js";

const isValidId = (id) => mongoose.isValidObjectId(id);

const populateExchange = (query) =>
  query
    .populate("proposer", "name email avatar college city")
    .populate("receiver", "name email avatar college city")
    .populate({
      path: "offeredProduct",
      select: "title images price category condition status college city",
    })
    .populate({
      path: "requestedProduct",
      select: "title images price category condition status college city",
    });

// @desc    Create an exchange request
// @route   POST /api/exchanges
// @access  Private
export const createExchange = async (req, res) => {
  const { offeredProductId, requestedProductId, message = "" } = req.body;

  if (!isValidId(offeredProductId) || !isValidId(requestedProductId)) {
    return res.status(400).json({
      success: false,
      message: "Please provide valid product IDs.",
    });
  }

  if (offeredProductId === requestedProductId) {
    return res.status(400).json({
      success: false,
      message: "You cannot exchange a product with itself.",
    });
  }

  if (typeof message !== "string" || message.length > 500) {
    return res.status(400).json({
      success: false,
      message: "Message must be 500 characters or fewer.",
    });
  }

  const [offeredProduct, requestedProduct] = await Promise.all([
    Product.findById(offeredProductId),
    Product.findById(requestedProductId),
  ]);

  if (!offeredProduct || !requestedProduct) {
    return res.status(404).json({
      success: false,
      message: "One or both products could not be found.",
    });
  }

  if (
    offeredProduct.seller.toString() !== req.user._id.toString()
  ) {
    return res.status(403).json({
      success: false,
      message: "You can only offer a product that you own.",
    });
  }

  if (
    requestedProduct.seller.toString() === req.user._id.toString()
  ) {
    return res.status(400).json({
      success: false,
      message: "You cannot request an exchange with your own product.",
    });
  }

  if (
    offeredProduct.status !== "Available" ||
    requestedProduct.status !== "Available"
  ) {
    return res.status(409).json({
      success: false,
      message: "Both products must be available for exchange.",
    });
  }

  const allowedTypes = ["Exchange", "Both"];

  if (
    !allowedTypes.includes(offeredProduct.listingType) ||
    !allowedTypes.includes(requestedProduct.listingType)
  ) {
    return res.status(400).json({
      success: false,
      message: "Both products must allow exchanges.",
    });
  }

  const existingRequest = await Exchange.findOne({
    proposer: req.user._id,
    receiver: requestedProduct.seller,
    offeredProduct: offeredProduct._id,
    requestedProduct: requestedProduct._id,
    status: { $in: ["Requested", "Accepted"] },
  });

  if (existingRequest) {
    return res.status(409).json({
      success: false,
      message: "You already have an active request for these products.",
    });
  }

  const exchange = await Exchange.create({
    proposer: req.user._id,
    receiver: requestedProduct.seller,
    offeredProduct: offeredProduct._id,
    requestedProduct: requestedProduct._id,
    message: message.trim(),
  });

  const populatedExchange = await populateExchange(
    Exchange.findById(exchange._id)
  );

  return res.status(201).json({
    success: true,
    message: "Exchange request sent successfully.",
    exchange: populatedExchange,
  });
};

// @desc    Get exchanges involving the logged-in user
// @route   GET /api/exchanges/my-exchanges
// @access  Private
export const getMyExchanges = async (req, res) => {
  const exchanges = await populateExchange(
    Exchange.find({
      $or: [
        { proposer: req.user._id },
        { receiver: req.user._id },
      ],
    }).sort({ createdAt: -1 })
  );

  return res.status(200).json({
    success: true,
    count: exchanges.length,
    exchanges,
  });
};

// @desc    Accept an exchange request
// @route   PATCH /api/exchanges/:id/accept
// @access  Private
export const acceptExchange = async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid exchange ID.",
    });
  }

  const session = await mongoose.startSession();

  try {
    let updatedExchange;

    await session.withTransaction(async () => {
      const exchange = await Exchange.findById(req.params.id).session(
        session
      );

      if (!exchange) {
        const error = new Error("Exchange request not found.");
        error.statusCode = 404;
        throw error;
      }

      if (exchange.receiver.toString() !== req.user._id.toString()) {
        const error = new Error(
          "Only the product owner can accept this request."
        );
        error.statusCode = 403;
        throw error;
      }

      if (exchange.status !== "Requested") {
        const error = new Error(
          "This exchange request is no longer pending."
        );
        error.statusCode = 409;
        throw error;
      }

      const productIds = [
        exchange.offeredProduct,
        exchange.requestedProduct,
      ];

      const reservation = await Product.updateMany(
        {
          _id: { $in: productIds },
          status: "Available",
          listingType: { $in: ["Exchange", "Both"] },
        },
        {
          $set: { status: "Reserved" },
        },
        { session }
      );

      if (reservation.modifiedCount !== 2) {
        const error = new Error(
          "One or both products are no longer available for exchange."
        );
        error.statusCode = 409;
        throw error;
      }

      exchange.status = "Accepted";
      exchange.acceptedAt = new Date();

      await exchange.save({ session });

      updatedExchange = exchange;
    });

    const result = await populateExchange(
      Exchange.findById(updatedExchange._id)
    );

    return res.status(200).json({
      success: true,
      message: "Exchange request accepted. Both products are now reserved.",
      exchange: result,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message:
        error.statusCode
          ? error.message
          : "Unable to accept the exchange request.",
    });
  } finally {
    await session.endSession();
  }
};

// @desc    Reject an exchange request
// @route   PATCH /api/exchanges/:id/reject
// @access  Private
export const rejectExchange = async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid exchange ID.",
    });
  }

  const exchange = await Exchange.findById(req.params.id);

  if (!exchange) {
    return res.status(404).json({
      success: false,
      message: "Exchange request not found.",
    });
  }

  if (exchange.receiver.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: "Only the product owner can reject this request.",
    });
  }

  if (exchange.status !== "Requested") {
    return res.status(409).json({
      success: false,
      message: "Only pending requests can be rejected.",
    });
  }

  exchange.status = "Rejected";
  await exchange.save();

  return res.status(200).json({
    success: true,
    message: "Exchange request rejected.",
  });
};

// @desc    Cancel an exchange request
// @route   PATCH /api/exchanges/:id/cancel
// @access  Private
export const cancelExchange = async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid exchange ID.",
    });
  }

  const exchange = await Exchange.findById(req.params.id);

  if (!exchange) {
    return res.status(404).json({
      success: false,
      message: "Exchange request not found.",
    });
  }

  if (exchange.proposer.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: "Only the person who sent the request can cancel it.",
    });
  }

  if (exchange.status !== "Requested") {
    return res.status(409).json({
      success: false,
      message: "Only pending requests can be cancelled.",
    });
  }

  exchange.status = "Cancelled";
  await exchange.save();

  return res.status(200).json({
    success: true,
    message: "Exchange request cancelled.",
  });
};

// @desc    Mark an accepted exchange as completed
// @route   PATCH /api/exchanges/:id/complete
// @access  Private
export const completeExchange = async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid exchange ID.",
    });
  }

  const session = await mongoose.startSession();

  try {
    let updatedExchange;

    await session.withTransaction(async () => {
      const exchange = await Exchange.findById(req.params.id).session(
        session
      );

      if (!exchange) {
        const error = new Error("Exchange request not found.");
        error.statusCode = 404;
        throw error;
      }

      const userId = req.user._id.toString();
      const isParticipant =
        exchange.proposer.toString() === userId ||
        exchange.receiver.toString() === userId;

      if (!isParticipant) {
        const error = new Error(
          "You are not a participant in this exchange."
        );
        error.statusCode = 403;
        throw error;
      }

      if (exchange.status !== "Accepted") {
        const error = new Error(
          "Only accepted exchanges can be completed."
        );
        error.statusCode = 409;
        throw error;
      }

      const productIds = [
        exchange.offeredProduct,
        exchange.requestedProduct,
      ];

      const completion = await Product.updateMany(
        {
          _id: { $in: productIds },
          status: "Reserved",
        },
        {
          $set: { status: "Sold" },
        },
        { session }
      );

      if (completion.modifiedCount !== 2) {
        const error = new Error(
          "Both products must still be reserved to complete this exchange."
        );
        error.statusCode = 409;
        throw error;
      }

      exchange.status = "Completed";
      exchange.completedAt = new Date();

      await exchange.save({ session });

      updatedExchange = exchange;
    });

    const result = await populateExchange(
      Exchange.findById(updatedExchange._id)
    );

    return res.status(200).json({
      success: true,
      message: "Exchange marked as completed successfully.",
      exchange: result,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message:
        error.statusCode
          ? error.message
          : "Unable to complete the exchange.",
    });
  } finally {
    await session.endSession();
  }
};