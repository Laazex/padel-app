const express = require("express");
const router = express.Router();
const Pelanggan = require("../models/pelanggan");

async function logRiwayat(aksi, kategori, detail, user) {
  try { const Riwayat = require("../models/riwayat"); await new Riwayat({ aksi, kategori, detail, user }).save(); } catch (e) {}
}

router.get("/", async (req, res) => {
  try { const data = await Pelanggan.find().sort({ nama: 1 }); res.json(data); } catch (err) { res.status(500).json({ message: "Gagal mengambil data" }); }
});

router.post("/", async (req, res) => {
  try {
    const { nama, no_hp, member, email } = req.body;
    if (!nama || !no_hp) return res.status(400).json({ message: "Nama dan No HP wajib diisi" });
    const newData = new Pelanggan({ nama, no_hp, member: member || false, email: email || "" });
    await newData.save();
    await logRiwayat("Tambah Pelanggan", "pelanggan", `${nama} (${no_hp})${member ? " - Member" : ""}`, req.user?.username || "admin");
    res.status(201).json({ message: "Pelanggan berhasil ditambah", data: newData });
  } catch (err) { res.status(500).json({ message: "Gagal menambah pelanggan" }); }
});

router.put("/:id", async (req, res) => {
  try {
    const { nama, no_hp, member, email } = req.body;
    if (!nama || !no_hp) return res.status(400).json({ message: "Nama dan No HP wajib diisi" });
    const data = await Pelanggan.findByIdAndUpdate(req.params.id, { nama, no_hp, member, email }, { new: true });
    if (!data) return res.status(404).json({ message: "Data tidak ditemukan" });
    await logRiwayat("Edit Pelanggan", "pelanggan", nama, req.user?.username || "admin");
    res.json({ message: "Pelanggan berhasil diupdate", data });
  } catch (err) { res.status(500).json({ message: "Gagal mengupdate pelanggan" }); }
});

router.delete("/:id", async (req, res) => {
  try {
    const data = await Pelanggan.findByIdAndDelete(req.params.id);
    if (!data) return res.status(404).json({ message: "Data tidak ditemukan" });
    await logRiwayat("Hapus Pelanggan", "pelanggan", data.nama, req.user?.username || "admin");
    res.json({ message: "Pelanggan berhasil dihapus" });
  } catch (err) { res.status(500).json({ message: "Gagal menghapus pelanggan" }); }
});

module.exports = router;