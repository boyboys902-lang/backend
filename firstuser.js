const mongoose = require("mongoose");
require("dotenv").config();
const dbConnect = require("./db/db");
const AdminUser = require("./models/adminUser.model");

const createFirstAdmin = async () => {
  try {
    await dbConnect();

    const existingAdmin = await AdminUser.findOne();
    if (existingAdmin) {
      console.log("Admin user already exists:", existingAdmin.username);
      process.exit(0);
    }

    const username = process.env.ADMIN_USERNAME || "your_username";
    const password = process.env.ADMIN_PASSWORD || "your_password";

    const admin = new AdminUser({ username, password });
    await admin.save();

    console.log("First admin user created successfully!");
    console.log(`Username: ${username}`);
    process.exit(0);
  } catch (err) {
    console.error("Error creating admin user:", err);
    process.exit(1);
  }
};

createFirstAdmin();
