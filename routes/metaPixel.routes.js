// routes/metaPixel.routes.js
const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth.middleware");
const {
  getMetaPixel,
  saveMetaPixel,
} = require("../controllers/metaPixel.controller");

// 🔒 Protect all Meta Pixel routes
router.get("/", auth, getMetaPixel);
router.post("/", auth, saveMetaPixel);

module.exports = router;
