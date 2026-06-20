const mongoose = require("mongoose");
const Product = require("./models/Product");

mongoose.connect("mongodb://localhost:27017/motoking");

const data = [
  /* ================= MOTO ================= */
  {
    name: "Yamaha R1",
    image: "/images/spmoto1.jpg",
    price: 500000000,
    brand: "Yamaha",
    category: "moto",
  },
  {
    name: "Honda CBR1000RR",
    image: "/images/spmoto2.jpg",
    price: 450000000,
    brand: "Honda",
    category: "moto",
  },

  /* ================= HELMET ================= */
  {
    name: "Mũ Fullface AGV",
    image: "/images/fullface1.jpg",
    price: 3000000,
    brand: "AGV",
    category: "helmet",
  },
  {
    name: "Mũ Shoei X14",
    image: "/images/fullface2.jpg",
    price: 8000000,
    brand: "Shoei",
    category: "helmet",
  },

  /* ================= JACKET ================= */
  {
    name: "Áo giáp Alpinestars",
    image: "/images/giap1.jpg",
    price: 4500000,
    brand: "Alpinestars",
    category: "jacket",
  },
  {
    name: "Áo giáp Dainese",
    image: "/images/giap2.jpg",
    price: 6000000,
    brand: "Dainese",
    category: "jacket",
  },
];

async function seed() {
  await Product.deleteMany(); // xóa data cũ
  await Product.insertMany(data);
  console.log("Seed thành công!");
  mongoose.disconnect();
}

seed();
