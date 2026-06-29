const mongoose = require("mongoose");

const lapanganSchema = new mongoose.Schema(
  {
    nama: { type: String, required: true, unique: true },
    tipe: {
      type: String,
      required: true,
      enum: ["indoor", "outdoor", "premium"],
    },
    harga: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      default: "tersedia",
      enum: ["tersedia", "maintenance", "penuh"],
    },
  },
  {
    collection: "lapangan",
    timestamps: true,
  },
);

module.exports = mongoose.model("Lapangan", lapanganSchema);
