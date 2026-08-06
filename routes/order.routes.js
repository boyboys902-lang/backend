const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth.middleware");

const {
  createOrder,
  getOrderById,
  updateOrderStatus,
  deleteOrder,
  getAllOrders,
} = require("../controllers/order.controller");

// ✅ PUBLIC (Customer)
router.post("/", createOrder);

// 🔒 ADMIN ONLY
router.get("/", auth, getAllOrders);
router.get("/:_id", auth, getOrderById);
router.put("/:_id/status", auth, updateOrderStatus);
router.delete("/", auth, deleteOrder);

module.exports = router;
