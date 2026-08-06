const mongoose = require("mongoose");
require("dotenv").config();

const dbConnect = async () => {
  const atlasUrl = process.env.MONGO_URL?.trim();
  if (!atlasUrl) {
    console.error("MONGO_URL is required. Set it in environment variables.");
    process.exit(1);
  }

  try {
    const data = await mongoose.connect(atlasUrl);
    console.log("Database connected successfully", data.connection.host);
    return data;
  } catch (error) {
    console.error("Atlas connection failed", error);
    process.exit(1);
  }
};

module.exports = dbConnect;
