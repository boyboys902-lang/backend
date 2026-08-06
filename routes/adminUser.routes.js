// server/routes/adminUser.routes.js
const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth.middleware");
const {
  loginAdmin,
  getAdminUser,
  updateAdminUser,
  logoutAdmin,
} = require("../controllers/adminUser.controller");

router.post("/login", loginAdmin);
router.get("/", auth, getAdminUser);
router.post("/", auth, updateAdminUser);
router.post("/logout", auth, logoutAdmin);

module.exports = router;
