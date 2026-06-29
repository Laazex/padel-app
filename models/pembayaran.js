const mongoose = require("mongoose");

const pembayaranSchema = new mongoose.Schema({
  booking_id: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", default: null },
  pelanggan: { type: String, required: true },
  total: { type: Number, required: true, min: 0 },
  denda: { type: Number, default: 0 },
  alasan_denda: { type: String, default: "" },
  metode: { type: String, required: true, enum: ["transfer", "cash", "qris", "debit"] },
  status: { type: String, default: "belum lunas", enum: ["lunas", "belum lunas"] },
  tanggal_bayar: { type: String, default: "" }
}, {
  collection: "pembayaran",
  timestamps: true
});

module.exports = mongoose.model("Pembayaran", pembayaranSchema);