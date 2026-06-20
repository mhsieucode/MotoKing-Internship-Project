const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");

const app = express();

// 📌 cho phép đọc form
app.use(express.urlencoded({ extended: true }));

// 📌 QUAN TRỌNG: cho phép load ảnh / css / js từ public
app.use(express.static("public"));

// view engine
app.set("view engine", "ejs");

// connect DB
mongoose.connect("mongodb://127.0.0.1:27017/motoking");

// routes
const adminRoutes = require("./routes/adminRoutes");
const cartRoutes = require("./routes/cart");

app.use("/admin", adminRoutes);
app.use("/cart", cartRoutes);

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
