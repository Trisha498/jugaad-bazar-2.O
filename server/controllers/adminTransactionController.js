
import Order from "../models/Order.js";
import Exchange from "../models/Exchange.js";

const getPagination = (query) => {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(
    100,
    Math.max(1, Number.parseInt(query.limit, 10) || 10)
  );

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

const buildStatusFilter = (status) => {
  if (!status || status === "all") {
    return {};
  }

  const allowedStatuses = [
    "pending",
    "accepted",
    "rejected",
    "cancelled",
    "completed",
  ];

  if (!allowedStatuses.includes(status)) {
    return null;
  }

  return { status };
};

const populateOrder = (query) =>
  query
    .populate("buyer", "name email avatar college")
    .populate("seller", "name email avatar college")
    .populate("product", "title price images category condition")
    .sort({ createdAt: -1 });

const populateExchange = (query) =>
  query
    .populate("requester", "name email avatar college")
    .populate("owner", "name email avatar college")
    .populate("offeredProduct", "title price images category condition")
    .populate("requestedProduct", "title price images category condition")
    .sort({ createdAt: -1 });

export const getAdminOrders = async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const statusFilter = buildStatusFilter(req.query.status);

    if (statusFilter === null) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status filter.",
      });
    }

    const filter = { ...statusFilter };

    const [orders, total] = await Promise.all([
      populateOrder(
        Order.find(filter)
          .skip(skip)
          .limit(limit)
      ),
      Order.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "Admin orders fetched successfully.",
      orders,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error) {
    console.error("Admin get orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch orders.",
    });
  }
};

export const getAdminExchanges = async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const statusFilter = buildStatusFilter(req.query.status);

    if (statusFilter === null) {
      return res.status(400).json({
        success: false,
        message: "Invalid exchange status filter.",
      });
    }

    const filter = { ...statusFilter };

    const [exchanges, total] = await Promise.all([
      populateExchange(
        Exchange.find(filter)
          .skip(skip)
          .limit(limit)
      ),
      Exchange.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "Admin exchanges fetched successfully.",
      exchanges,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error) {
    console.error("Admin get exchanges error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch exchange requests.",
    });
  }
};
