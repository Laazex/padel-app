const express = require("express");
const router = express.Router();
const Booking = require("../models/booking");
const Pembayaran = require("../models/pembayaran");
const Pelanggan = require("../models/pelanggan");
const Lapangan = require("../models/lapangan");

// GET /api/laporan/pendapatan?bulan=2026-06
router.get("/pendapatan", async (req, res) => {
  try {
    const { bulan } = req.query;

    let match = { status: "lunas" };
    if (bulan) {
      match.tanggal_bayar = { $regex: `^${bulan}` };
    }

    const result = await Pembayaran.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          total_pendapatan: { $sum: "$total" },
          total_denda: { $sum: { $ifNull: ["$denda", 0] } },
          jumlah_transaksi: { $sum: 1 },
          rata_rata: { $avg: "$total" }
        }
      }
    ]);

    // Pendapatan per metode
    const perMetode = await Pembayaran.aggregate([
      { $match: match },
      {
        $group: {
          _id: "$metode",
          total: { $sum: "$total" },
          count: { $sum: 1 }
        }
      },
      { $sort: { total: -1 } }
    ]);

    res.json({
      summary: result.length > 0 ? result[0] : { total_pendapatan: 0, total_denda: 0, jumlah_transaksi: 0, rata_rata: 0 },
      per_metode: perMetode
    });
  } catch (err) {
    res.status(500).json({ message: "Gagal mengambil laporan pendapatan" });
  }
});

// GET /api/laporan/booking?bulan=2026-06
router.get("/booking", async (req, res) => {
  try {
    const { bulan } = req.query;

    let match = {};
    if (bulan) {
      match.tanggal = { $regex: `^${bulan}` };
    }

    // Total per status
    const perStatus = await Booking.aggregate([
      { $match: match },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 }
        }
      }
    ]);

    // Top lapangan
    const topLapangan = await Booking.aggregate([
      { $match: match },
      {
        $group: {
          _id: "$lapangan",
          count: { $sum: 1 },
          total_durasi: { $sum: "$durasi" }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Booking per tanggal
    const perTanggal = await Booking.aggregate([
      { $match: match },
      {
        $group: {
          _id: "$tanggal",
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Total keseluruhan
    const total = await Booking.countDocuments(match);

    res.json({ per_status: perStatus, top_lapangan: topLapangan, per_tanggal: perTanggal, total });
  } catch (err) {
    res.status(500).json({ message: "Gagal mengambil laporan booking" });
  }
});

// GET /api/laporan/pelanggan
router.get("/pelanggan", async (req, res) => {
  try {
    const totalPelanggan = await Pelanggan.countDocuments();
    const totalMember = await Pelanggan.countDocuments({ member: true });
    const totalNonMember = totalPelanggan - totalMember;

    // Top pelanggan berdasarkan jumlah booking
    const topPelanggan = await Booking.aggregate([
      {
        $group: {
          _id: "$pelanggan",
          total_booking: { $sum: 1 },
          total_durasi: { $sum: "$durasi" }
        }
      },
      { $sort: { total_booking: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      total_pelanggan: totalPelanggan,
      total_member: totalMember,
      total_non_member: totalNonMember,
      top_pelanggan: topPelanggan
    });
  } catch (err) {
    res.status(500).json({ message: "Gagal mengambil laporan pelanggan" });
  }
});

// GET /api/laporan/denda
router.get("/denda", async (req, res) => {
  try {
    const { bulan } = req.query;

    let match = { denda: { $gt: 0 } };
    if (bulan) {
      match.tanggal_bayar = { $regex: `^${bulan}` };
    }

    const totalDenda = await Pembayaran.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          total: { $sum: "$denda" },
          count: { $sum: 1 }
        }
      }
    ]);

    // Detail denda
    const detail = await Pembayaran.find(match).sort({ createdAt: -1 });

    // Denda per alasan
    const perAlasan = await Pembayaran.aggregate([
      { $match: match },
      {
        $group: {
          _id: "$alasan_denda",
          count: { $sum: 1 },
          total: { $sum: "$denda" }
        }
      },
      { $sort: { total: -1 } }
    ]);

    res.json({
      summary: totalDenda.length > 0 ? totalDenda[0] : { total: 0, count: 0 },
      detail,
      per_alasan: perAlasan
    });
  } catch (err) {
    res.status(500).json({ message: "Gagal mengambil laporan denda" });
  }
});

module.exports = router;