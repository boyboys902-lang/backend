const AdminUser = require("../models/adminUser.model");
const ApiResponse = require("../utils/ApiResponse");
const ApiError = require("../utils/ApiError");
const jwt = require("jsonwebtoken");

const loginAdmin = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return next(new ApiError("Username and password are required", 400));
    }

    const admin = await AdminUser.findOne();

    if (!admin) {
      return next(new ApiError("No admin account found. Please create one first.", 404));
    }

    const isMatch = await admin.comparePassword(password);
    if (admin.username !== username || !isMatch) {
      return next(new ApiError("Invalid username or password", 401));
    }

    const token = jwt.sign(
      { adminId: admin._id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || "7d" }
    );

    res
      .cookie("token", token, {
        httpOnly: true,
        secure: true,
        sameSite: "none",
      })
      .status(200)
      .json(new ApiResponse(200, "Login successful"));
  } catch (err) {
    next(err);
  }
};

const getAdminUser = async (req, res, next) => {
  try {
    const admin = await AdminUser.findOne();

    if (!admin) {
      return next(new ApiError("No admin account found", 404));
    }

    res.status(200).json(
      new ApiResponse(200, "Admin fetched successfully", {
        username: admin.username,
      })
    );
  } catch (err) {
    next(err);
  }
};

const updateAdminUser = async (req, res, next) => {
  try {
    const { username, password, currentPassword } = req.body;

    if (!username || !password) {
      return next(new ApiError("Username and password are required", 400));
    }

    let admin = await AdminUser.findOne();

    if (!admin) {
      return next(new ApiError("No admin account found", 404));
    }

    if (currentPassword) {
      const isMatch = await admin.comparePassword(currentPassword);
      if (!isMatch) {
        return next(new ApiError("Current password is incorrect", 401));
      }
    }

    admin.username = username;
    admin.password = password;
    await admin.save();

    res.status(200).json(
      new ApiResponse(200, "Admin credentials updated successfully", {
        username: admin.username,
      })
    );
  } catch (err) {
    next(err);
  }
};

const logoutAdmin = (req, res) => {
  res
    .clearCookie("token", {
      httpOnly: true,
      secure: true,
      sameSite: "none",
    })
    .status(200)
    .json(new ApiResponse(200, "Logged out successfully"));
};

module.exports = {
  loginAdmin,
  getAdminUser,
  updateAdminUser,
  logoutAdmin,
};
