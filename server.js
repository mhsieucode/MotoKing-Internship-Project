console.log("=== DAY LA SERVER.JS CUA TOI ===");
const Cart = require("./models/Cart");
const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
require("dotenv").config();

const Product = require("./models/Product");
const Order = require("./models/Order");

const app = express();

//
const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "public/images");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });
//

// view engine
app.set("view engine", "ejs");

// middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

// session
app.use(
  session({
    secret: "motoking",
    resave: false,
    saveUninitialized: false, // 🔥 SỬA DÒNG NÀY
    cookie: {
      maxAge: 1000 * 60 * 60 * 24, // 1 ngày
    },
  })
);

// connect DB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

/* ================= RENDER HOME SAFE ================= */
function renderHome(res, products = []) {
  res.render("index", {
    products,
    helmets: [],
    jackets: [],
  });
}

/* ================= HOME ================= */
app.get("/", async (req, res) => {
  const products = await Product.find({ category: "moto" });
  const helmets = await Product.find({ category: "helmet" });
  const jackets = await Product.find({ category: "jacket" });

  res.render("index", {
    products,
    helmets,
    jackets,
  });
});
/* ================= DETAIL ================= */
app.get("/products/:id", async (req, res) => {
  const id = req.params.id;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.send("ID không hợp lệ");
  }

  const product = await Product.findById(id);

  if (!product) {
    return res.send("Không tìm thấy sản phẩm");
  }

  res.render("detail", { product });
});
/* ================= SEARCH ================= */
app.get("/search", async (req, res) => {
  try {
    const keyword = req.query.keyword || "";

    const products = await Product.find({
      name: { $regex: keyword, $options: "i" },
    });
    //
    res.render("index", {
      products,
      helmets: [],
      jackets: [],
    });
  } catch (err) {
    console.log(err);
    renderHome(res, []);
  }
});

/* ================= ADMIN ADD ================= */
app.get("/admin/add", (req, res) => {
  res.render("addProduct");
});

app.post("/admin/add", upload.single("image"), async (req, res) => {
  console.log("DA NHAN FORM");

  try {
    console.log(req.body);
    console.log(req.file);

    await Product.create({
      name: req.body.name,
      brand: req.body.brand,
      price: Number(req.body.price),
      description: req.body.description,
      category: req.body.category,
      image: "/images/" + req.file.filename,
    });

    console.log("THEM THANH CONG");

    res.redirect("/admin/products");
  } catch (err) {
    console.log("LOI:", err);
    res.send(err.message);
  }
});
//
/* ================= ADMIN PRODUCTS ================= */
app.get("/admin/products", async (req, res) => {
  const products = await Product.find();
  res.render("admin", { products });
});

/* ================= ADMIN EDIT ================= */
app.get("/admin/edit/:id", async (req, res) => {
  const product = await Product.findById(req.params.id);
  res.render("editProduct", { product });
});

app.post("/admin/edit/:id", upload.single("image"), async (req, res) => {
  const updateData = {
    name: req.body.name,
    brand: req.body.brand,
    price: Number(req.body.price),
    description: req.body.description,
    category: req.body.category,
  };

  if (req.file) {
    updateData.image = "/uploads/" + req.file.filename;
  }

  await Product.findByIdAndUpdate(req.params.id, updateData);

  res.redirect("/admin/products");
});

/* ================= ADMIN DELETE ================= */
app.get("/admin/delete/:id", async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.redirect("/admin/products");
});

//

/* ================= CART ================= */
app.get("/cart/add/:id", async (req, res) => {
  const productId = req.params.id;

  // 🔥 lấy cart hoặc tạo mới nếu chưa có
  let cart = await Cart.findOne({});

  if (!cart) {
    cart = await Cart.create({ items: [] });
  }

  // 🔥 kiểm tra sản phẩm
  const itemIndex = cart.items.findIndex(
    (i) => i.productId.toString() === productId.toString()
  );

  if (itemIndex >= 0) {
    cart.items[itemIndex].qty += 1;
  } else {
    cart.items.push({
      productId,
      qty: 1,
    });
  }

  // 🔥 QUAN TRỌNG: phải save lại DB
  await cart.save();

  console.log("CART AFTER SAVE:", cart);

  res.redirect("/cart");
});

app.get("/cart", async (req, res) => {
  let cart = await Cart.findOne({}).populate("items.productId");

  // 🔥 nếu chưa có cart → tạo luôn
  if (!cart) {
    cart = await Cart.create({ items: [] });
  }

  console.log("CART RAW:", cart);

  const products = cart.items.map((item) => ({
    _id: item.productId._id,
    name: item.productId.name,
    price: item.productId.price,
    image: item.productId.image,
    qty: item.qty,
  }));

  console.log("PRODUCTS:", products);

  res.render("cart", { products });
});
/* ================= CHECKOUT ================= */
app.post("/checkout", async (req, res) => {
  const cart = await Cart.findOne().populate("items.productId");

  if (!cart || cart.items.length === 0) {
    return res.send("Giỏ hàng trống");
  }

  // tính tổng tiền
  const total = cart.items.reduce((sum, item) => {
    return sum + item.productId.price * item.qty;
  }, 0);

  await Order.create({
    customerName: req.body.customerName,
    phone: req.body.phone,
    address: req.body.address,
    total,
  });

  // xoá cart sau khi đặt hàng
  await Cart.deleteOne({});

  res.render("success");
});
/* ================= ADMIN ORDERS ================= */
app.get("/admin/orders", async (req, res) => {
  const orders = await Order.find().sort({
    createdAt: -1,
  });

  res.render("orders", { orders });
});

/* ================= START ================= */
app.listen(process.env.PORT || 3000, () => {
  console.log("Server running");
});
