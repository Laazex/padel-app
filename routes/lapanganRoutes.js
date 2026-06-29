const express = require("express");
const router = express.Router();
const Lapangan = require("../models/lapangan");

async function logRiwayat(aksi, kategori, detail, user) {
  try { const Riwayat = require("../models/riwayat"); await new Riwayat({ aksi, kategori, detail, user }).save(); } catch (e) {}
}

router.get("/", async (req, res) => {
  try { const data = await Lapangan.find().sort({ nama: 1 }); res.json(data); } catch (err) { res.status(500).json({ message: "Gagal mengambil data" }); }
});

router.post("/", async (req, res) => {
  try {
    const { nama, tipe, harga, status } = req.body;
    if (!nama || !tipe || !harga) return res.status(400).json({ message: "Nama, tipe, dan harga wajib diisi" });
    const existing = await Lapangan.findOne({ nama });
    if (existing) return res.status(400).json({ message: "Nama lapangan sudah ada" });
    const newData = new Lapangan({ nama, tipe, harga, status: status || "tersedia" });
    await newData.save();
    await logRiwayat("Tambah Lapangan", "lapangan", `${nama} (${tipe}) - ${Number(harga).toLocaleString("id-ID")}/jam`, req.user?.username || "admin");
    res.status(201).json({ message: "Lapangan berhasil ditambah", data: newData });
  } catch (err) { res.status(500).json({ message: "Gagal menambah lapangan" }); }
});

router.put("/:id", async (req, res) => {
  try {
    const { nama, tipe, harga, status } = req.body;
    if (!nama || !tipe || !harga) return res.status(400).json({ message: "Nama, tipe, dan harga wajib diisi" });
    const existing = await Lapangan.findOne({ nama, _id: { $ne: req.params.id } });
    if (existing) return res.status(400).json({ message: "Nama lapangan sudah ada" });
    const data = await Lapangan.findByIdAndUpdate(req.params.id, { nama, tipe, harga, status }, { new: true });
    if (!data) return res.status(404).json({ message: "Data tidak ditemukan" });
    await logRiwayat("Edit Lapangan", "lapangan", `${nama} (${tipe})`, req.user?.username || "admin");
    res.json({ message: "Lapangan berhasil diupdate", data });
  } catch (err) { res.status(500).json({ message: "Gagal mengupdate lapangan" }); }
});

router.delete("/:id", async (req, res) => {
  try {
    const data = await Lapangan.findByIdAndDelete(req.params.id);
    if (!data) return res.status(404).json({ message: "Data tidak ditemukan" });
    await logRiwayat("Hapus Lapangan", "lapangan", data.nama, req.user?.username || "admin");
    res.json({ message: "Lapangan berhasil dihapus" });
  } catch (err) { res.status(500).json({ message: "Gagal menghapus lapangan" }); }
});

module.exports = router;