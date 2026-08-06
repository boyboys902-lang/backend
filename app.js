const express = require("express");
const dbConnect = require("./db/db");
const app = express();
const errorHandler = require("./middleware/errorHandler");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const orderRoutes = require("./routes/order.routes");
const adminUserRoutes = require("./routes/adminUser.routes");
const metaPixelRoutes = require("./routes/metaPixel.routes");

dbConnect();

app.use(cookieParser());

app.use(helmet());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { message: "Too many requests, please try again later.", success: false },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

const orderLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 5,
  message: { message: "Too many order attempts, please wait 10 minutes.", success: false },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(
  cors({
    origin: process.env.CORS_ORIGIN
      ? process.env.CORS_ORIGIN.split(",")
      : ["https://begbasket.vercel.app", "http://localhost:5173"],
    credentials: true,
  })
);

app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/api/test", (req, res) => {
  res.json({ message: "test route is working", success: true });
});

app.use("/api/v1/order", (req, res, next) => {
  if (req.method === "POST") return orderLimiter(req, res, next);
  next();
}, orderRoutes);
app.use("/api/v1/admin-user", adminUserRoutes);
app.use("/api/v1/meta-pixel", metaPixelRoutes);

app.use(errorHandler);

module.exports = app;
