  const mongoose = require("mongoose");

  const riwayatSchema = new mongoose.Schema({
    aksi: { type: String, required: true },
    kategori: { type: String, required: true },
    detail: { type: String, default: "" },
    user: { type: String, default: "" }
  }, {
    collection: "riwayat",
    timestamps: true
  });

  module.exports = mongoose.model("Riwayat", riwayatSchema);