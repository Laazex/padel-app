const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  pelanggan: { type: String, required: true },
  lapangan: { type: String, required: true },
  tanggal: { type: String, required: true },
  jam: { type: String, required: true },
  durasi: { type: Number, required: true, min: 1, max: 4 },
  pegawai: { type: String, default: "" },
  status: { type: String, default: "terjadwal", enum: ["terjadwal", "selesai", "batal", "no-show"] }
}, {
  collection: "booking",
  timestamps: true
});

module.exports = mongoose.model("Booking", bookingSchema);