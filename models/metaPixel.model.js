// models/metaPixel.model.js
const mongoose = require("mongoose");

const metaPixelSchema = new mongoose.Schema({
  pixelCode: { type: String, default: "" },  // Complete pixel code with <script> and <noscript>
});

module.exports = mongoose.model("MetaPixel", metaPixelSchema);