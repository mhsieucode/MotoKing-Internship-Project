const express = require("express");
const router = express.Router();

const Product = require("../models/Product");
const Order = require("../models/Order");

const multer = require("multer");
const path = require("path");

// Upload ảnh
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "public/uploads");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

// ==================== DANH SÁCH SẢN PHẨM ====================

router.get("/products", async (req, res) => {
  const products = await Product.find();

  console.log("SO SAN PHAM:", products.length);
  console.log(products);

  res.render("admin", { products });
});

// ==================== FORM THÊM ====================

router.get("/add", (req, res) => {
  res.render("addProduct");
});

// ==================== THÊM SẢN PHẨM ====================

router.post("/add", upload.single("image"), async (req, res) => {
  try {
    const { name, brand, price, description, category } = req.body;

    const product = await Product.create({
      name,
      brand,
      price: Number(price),
      description,
      category,
      image: "/uploads/" + req.file.filename,
    });

    console.log("ĐÃ THÊM:", product);

    res.redirect("/admin/products");
  } catch (err) {
    console.error(err);
    res.send(err.message);
  }
});

// ==================== XÓA ====================

router.get("/delete/:id", async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.redirect("/admin/products");
});

// ==================== FORM SỬA ====================

router.get("/edit/:id", async (req, res) => {
  const product = await Product.findById(req.params.id);
  res.render("editProduct", { product });
});

// ==================== CẬP NHẬT ====================

router.post("/edit/:id", upload.single("image"), async (req, res) => {
  const updateData = {
    name: req.body.name,
    brand: req.body.brand,
    price: req.body.price,
    description: req.body.description,
    category: req.body.category,
  };

  if (req.file) {
    updateData.image = "/images/" + req.file.filename;
  }

  await Product.findByIdAndUpdate(req.params.id, updateData);

  res.redirect("/admin/products");
});

// ==================== ĐƠN HÀNG ====================

router.get("/orders", async (req, res) => {
  const orders = await Order.find().sort({
    createdAt: -1,
  });

  res.render("admin/orders", { orders });
});

//
