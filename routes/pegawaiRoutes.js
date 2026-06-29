const express = require("express");
const router = express.Router();
const Pegawai = require("../models/pegawai");

async function logRiwayat(aksi, kategori, detail, user) {
  try { const Riwayat = require("../models/riwayat"); await new Riwayat({ aksi, kategori, detail, user }).save(); } catch (e) {}
}

router.get("/", async (req, res) => {
  try { const data = await Pegawai.find().sort({ nama: 1 }); res.json(data); } catch (err) { res.status(500).json({ message: "Gagal mengambil data" }); }
});

router.post("/", async (req, res) => {
  try {
    const { nama, shift, no_hp, status } = req.body;
    if (!nama || !shift) return res.status(400).json({ message: "Nama dan shift wajib diisi" });
    const newData = new Pegawai({ nama, shift, no_hp: no_hp || "", status: status || "aktif" });
    await newData.save();
    await logRiwayat("Tambah Pegawai", "pegawai", `${nama} - Shift ${shift}`, req.user?.username || "admin");
    res.status(201).json({ message: "Pegawai berhasil ditambah", data: newData });
  } catch (err) { res.status(500).json({ message: "Gagal menambah pegawai" }); }
});

router.put("/:id", async (req, res) => {
  try {
    const { nama, shift, no_hp, status } = req.body;
    if (!nama || !shift) return res.status(400).json({ message: "Nama dan shift wajib diisi" });
    const data = await Pegawai.findByIdAndUpdate(req.params.id, { nama, shift, no_hp, status }, { new: true });
    if (!data) return res.status(404).json({ message: "Data tidak ditemukan" });
    await logRiwayat("Edit Pegawai", "pegawai", `${nama} - Shift ${shift}`, req.user?.username || "admin");
    res.json({ message: "Pegawai berhasil diupdate", data });
  } catch (err) { res.status(500).json({ message: "Gagal mengupdate pegawai" }); }
});

router.delete("/:id", async (req, res) => {
  try {
    const data = await Pegawai.findByIdAndDelete(req.params.id);
    if (!data) return res.status(404).json({ message: "Data tidak ditemukan" });
    await logRiwayat("Hapus Pegawai", "pegawai", data.nama, req.user?.username || "admin");
    res.json({ message: "Pegawai berhasil dihapus" });
  } catch (err) { res.status(500).json({ message: "Gagal menghapus pegawai" }); }
});

module.exports = router;