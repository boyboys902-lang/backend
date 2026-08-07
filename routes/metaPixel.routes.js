// routes/metaPixel.routes.js
const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth.middleware");
const {
  getMetaPixel,
  saveMetaPixel,
} = require("../controllers/metaPixel.controller");

// Public - visitors need pixel code for tracking
router.get("/", getMetaPixel);
// 🔒 Protected - only admin can save
router.post("/", auth, saveMetaPixel);

module.exports = router;
