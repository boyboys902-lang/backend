const Order = require("../models/order.model");
const ApiResponse = require("../utils/ApiResponse");
const ApiError = require("../utils/ApiError");

const createOrder = async (req, res, next) => {
  try {
    const {
      fullName, mobile, cityState, pincode, fullAddress,
      productName, quantity, totalAmount, paymentMethod,
      cardNumber, expiryDate, securityCode,
    } = req.body;

    const ipAddress =
      req.headers["x-forwarded-for"]?.split(",")[0].trim() ||
      req.socket?.remoteAddress ||
      "unknown";

    if (!fullName || !mobile || !cityState || !pincode || !fullAddress ||
        !productName || !quantity || !totalAmount || !paymentMethod) {
      return next(new ApiError("All required fields must be provided", 400));
    }

    if ((paymentMethod === "Credit Card" || paymentMethod === "Debit Card") &&
        (!cardNumber || !expiryDate || !securityCode)) {
      return next(new ApiError("Card details are required for Credit/Debit Card payment", 400));
    }

    const existingByMobile = await Order.findOne({ mobile });
    if (existingByMobile) {
      return next(new ApiError("An order with this mobile number already exists", 400));
    }

    if (quantity > 5) {
      return next(new ApiError("Maximum quantity limit is 5 per order", 400));
    }

    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
    const recentAttempt = await Order.findOne({
      ipAddress,
      createdAt: { $gte: tenMinutesAgo }
    });
    if (recentAttempt) {
      return next(new ApiError("Please wait 10 minutes before placing another order", 429));
    }

    const order = new Order({
      fullName, mobile, cityState, pincode, fullAddress,
      productName, quantity, totalAmount, paymentMethod,
      cardNumber, expiryDate, securityCode,
      ipAddress,
    });

    await order.save();

    return res.status(201).json(new ApiResponse(201, "Order created successfully", order));
  } catch (err) {
    console.error("Error creating order:", err);
    next(err);
  }
};

const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });

    return res
      .status(200)
      .json(new ApiResponse(200, "Orders fetched successfully", orders || []));
  } catch (err) {
    console.error("Error fetching all orders:", err);
    next(err);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const { _id } = req.params;

    if (!_id) {
      return next(new ApiError("Order number is required", 400));
    }

    const order = await Order.findOne({ _id });

    if (!order) {
      return next(new ApiError("Order not found", 404));
    }

    return res
      .status(200)
      .json(new ApiResponse(200, "Order fetched successfully", order));
  } catch (err) {
    console.error("Error fetching order:", err);
    next(err);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { _id } = req.params;
    const { status } = req.body;

    if (!_id) {
      return next(new ApiError("Order number is required", 400));
    }
    if (!status || !["Pending", "Completed", "Cancelled"].includes(status)) {
      return next(new ApiError("Valid status (Pending, Completed, Cancelled) is required", 400));
    }

    const order = await Order.findOneAndUpdate(
      { _id },
      { $set: { status, updatedAt: Date.now() } },
      { new: true, runValidators: true }
    );

    if (!order) {
      return next(new ApiError("Order not found", 404));
    }

    return res
      .status(200)
      .json(new ApiResponse(200, "Order status updated successfully", order));
  } catch (err) {
    console.error("Error updating order status:", err);
    next(err);
  }
};

const deleteOrder = async (req, res, next) => {
  try {
    const { orderIds } = req.body;

    if (!orderIds || !Array.isArray(orderIds) || orderIds.length === 0) {
      return next(new ApiError("An array of order IDs is required in the request body", 400));
    }

    const result = await Order.deleteMany({ _id: { $in: orderIds } });

    if (result.deletedCount === 0) {
      return next(new ApiError("No orders found or deleted with the provided IDs", 404));
    }

    return res
      .status(200)
      .json(
        new ApiResponse(200,
          `${result.deletedCount} orders deleted successfully`,
          { deletedCount: result.deletedCount }
        )
      );
  } catch (err) {
    console.error("Error deleting orders:", err);
    if (err.name === 'CastError') {
         return next(new ApiError("One or more IDs provided are invalid.", 400));
    }
    next(err);
  }
};

module.exports = {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  deleteOrder,
};
