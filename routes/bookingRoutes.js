const express = require("express");
const router = express.Router();
const Booking = require("../models/booking");

// Helper: catat riwayat
async function logRiwayat(aksi, kategori, detail, user) {
  try {
    const Riwayat = require("../models/riwayat");
    await new Riwayat({ aksi, kategori, detail, user }).save();
  } catch (e) { /* silent */ }
}

// GET semua
router.get("/", async (req, res) => {
  try {
    const data = await Booking.find().sort({ createdAt: -1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Gagal mengambil data" });
  }
});

// POST
router.post("/", async (req, res) => {
  try {
    const { pelanggan, lapangan, tanggal, jam, durasi, pegawai } = req.body;
    if (!pelanggan || !lapangan || !tanggal || !jam || !durasi) {
      return res.status(400).json({ message: "Semua field wajib diisi" });
    }
    const existing = await Booking.findOne({ lapangan, tanggal, jam, status: { $in: ["terjadwal"] } });
    if (existing) {
      return res.status(400).json({ message: `Lapangan ${lapangan} sudah dibooking pada ${tanggal} jam ${jam}` });
    }
    const newData = new Booking({ pelanggan, lapangan, tanggal, jam, durasi, pegawai, status: "terjadwal" });
    await newData.save();
    await logRiwayat("Tambah Booking", "booking", `${pelanggan} - ${lapangan} (${tanggal} ${jam})`, req.user?.username || "admin");
    res.status(201).json({ message: "Booking berhasil ditambah", data: newData });
  } catch (err) {
    res.status(500).json({ message: "Gagal menambah booking" });
  }
});

// PUT
router.put("/:id", async (req, res) => {
  try {
    const { pelanggan, lapangan, tanggal, jam, durasi, pegawai, status } = req.body;
    if (!pelanggan || !lapangan || !tanggal || !jam || !durasi) {
      return res.status(400).json({ message: "Semua field wajib diisi" });
    }
    const existing = await Booking.findOne({ lapangan, tanggal, jam, status: { $in: ["terjadwal"] }, _id: { $ne: req.params.id } });
    if (existing) {
      return res.status(400).json({ message: `Lapangan ${lapangan} sudah dibooking pada ${tanggal} jam ${jam}` });
    }
    const data = await Booking.findByIdAndUpdate(req.params.id, { pelanggan, lapangan, tanggal, jam, durasi, pegawai, status }, { new: true });
    if (!data) return res.status(404).json({ message: "Data tidak ditemukan" });
    await logRiwayat("Edit Booking", "booking", `${pelanggan} - ${lapangan} (${tanggal} ${jam})`, req.user?.username || "admin");
    res.json({ message: "Booking berhasil diupdate", data });
  } catch (err) {
    res.status(500).json({ message: "Gagal mengupdate booking" });
  }
});

// PUT status saja (untuk denda/batal/selesai)
router.put("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    if (!["terjadwal", "selesai", "batal", "no-show"].includes(status)) {
      return res.status(400).json({ message: "Status tidak valid" });
    }
    const data = await Booking.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!data) return res.status(404).json({ message: "Data tidak ditemukan" });
    await logRiwayat(`Ubah Status: ${status}`, "booking", `${data.pelanggan} - ${data.lapangan} (${data.tanggal})`, req.user?.username || "admin");
    res.json({ message: "Status berhasil diubah", data });
  } catch (err) {
    res.status(500).json({ message: "Gagal mengubah status" });
  }
});

// DELETE
router.delete("/:id", async (req, res) => {
  try {
    const data = await Booking.findByIdAndDelete(req.params.id);
    if (!data) return res.status(404).json({ message: "Data tidak ditemukan" });
    await logRiwayat("Hapus Booking", "booking", `${data.pelanggan} - ${data.lapangan} (${data.tanggal})`, req.user?.username || "admin");
    res.json({ message: "Booking berhasil dihapus" });
  } catch (err) {
    res.status(500).json({ message: "Gagal menghapus booking" });
  }
});

module.exports = router;