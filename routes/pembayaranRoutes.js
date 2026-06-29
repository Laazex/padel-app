const express = require("express");
const router = express.Router();
const Pembayaran = require("../models/pembayaran");

async function logRiwayat(aksi, kategori, detail, user) {
  try { const Riwayat = require("../models/riwayat"); await new Riwayat({ aksi, kategori, detail, user }).save(); } catch (e) {}
}

router.get("/", async (req, res) => {
  try { const data = await Pembayaran.find().sort({ createdAt: -1 }); res.json(data); } catch (err) { res.status(500).json({ message: "Gagal mengambil data" }); }
});

router.post("/", async (req, res) => {
  try {
    const { pelanggan, total, denda, alasan_denda, metode, status, tanggal_bayar, booking_id } = req.body;
    if (!pelanggan || !total || !metode) return res.status(400).json({ message: "Pelanggan, total, dan metode wajib diisi" });
    const newData = new Pembayaran({
      pelanggan, total, denda: denda || 0, alasan_denda: alasan_denda || "",
      metode, status: status || "belum lunas",
      tanggal_bayar: tanggal_bayar || new Date().toISOString().split("T")[0],
      booking_id: booking_id || null
    });
    await newData.save();
    await logRiwayat("Tambah Pembayaran", "pembayaran", `${pelanggan} - ${Number(total).toLocaleString("id-ID")} (${metode})${denda > 0 ? " + Denda " + Number(denda).toLocaleString("id-ID") : ""}`, req.user?.username || "admin");
    res.status(201).json({ message: "Pembayaran berhasil ditambah", data: newData });
  } catch (err) { res.status(500).json({ message: "Gagal menambah pembayaran" }); }
});

router.put("/:id", async (req, res) => {
  try {
    const { pelanggan, total, denda, alasan_denda, metode, status, tanggal_bayar } = req.body;
    if (!pelanggan || !total || !metode) return res.status(400).json({ message: "Pelanggan, total, dan metode wajib diisi" });
    const data = await Pembayaran.findByIdAndUpdate(req.params.id, { pelanggan, total, denda, alasan_denda, metode, status, tanggal_bayar }, { new: true });
    if (!data) return res.status(404).json({ message: "Data tidak ditemukan" });
    await logRiwayat("Edit Pembayaran", "pembayaran", `${pelanggan} - ${Number(total).toLocaleString("id-ID")}`, req.user?.username || "admin");
    res.json({ message: "Pembayaran berhasil diupdate", data });
  } catch (err) { res.status(500).json({ message: "Gagal mengupdate pembayaran" }); }
});

router.delete("/:id", async (req, res) => {
  try {
    const data = await Pembayaran.findByIdAndDelete(req.params.id);
    if (!data) return res.status(404).json({ message: "Data tidak ditemukan" });
    await logRiwayat("Hapus Pembayaran", "pembayaran", data.pelanggan, req.user?.username || "admin");
    res.json({ message: "Pembayaran berhasil dihapus" });
  } catch (err) { res.status(500).json({ message: "Gagal menghapus pembayaran" }); }
});

module.exports = router;