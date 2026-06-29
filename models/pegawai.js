const mongoose = require("mongoose");

const pegawaiSchema = new mongoose.Schema(
  {
    nama: { type: String, required: true },
    shift: { type: String, required: true, enum: ["pagi", "siang", "malam"] },
    no_hp: { type: String, default: "" },
    status: { type: String, default: "aktif", enum: ["aktif", "tidak aktif"] },
  },
  {
    collection: "pegawai",
    timestamps: true,
  },
);

module.exports = mongoose.model("Pegawai", pegawaiSchema);
