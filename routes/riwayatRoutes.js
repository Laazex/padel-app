const express = require("express");
const router = express.Router();
const Riwayat = require("../models/riwayat");

// GET semua riwayat
router.get("/", async (req, res) => {
  try {
    const data = await Riwayat.find().sort({ createdAt: -1 }).limit(100);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Gagal mengambil riwayat" });
  }
});

// POST log riwayat baru
router.post("/", async (req, res) => {
  try {
    const { aksi, kategori, detail, user } = req.body;
    const newData = new Riwayat({ aksi, kategori, detail, user });
    await newData.save();
    res.status(201).json({ message: "Riwayat dicatat" });
  } catch (err) {
    res.status(500).json({ message: "Gagal mencatat riwayat" });
  }
});

// DELETE semua riwayat (untuk clear log)
router.delete("/", async (req, res) => {
  try {
    await Riwayat.deleteMany({});
    res.json({ message: "Riwayat dihapus semua" });
  } catch (err) {
    res.status(500).json({ message: "Gagal menghapus riwayat" });
  }
});

module.exports = router;