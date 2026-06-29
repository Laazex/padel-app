const mongoose = require("mongoose");

const pelangganSchema = new mongoose.Schema(
  {
    nama: { type: String, required: true },
    no_hp: { type: String, required: true },
    member: { type: Boolean, default: false },
    email: { type: String, default: "" },
  },
  {
    collection: "pelanggan",
    timestamps: true,
  },
);

module.exports = mongoose.model("Pelanggan", pelangganSchema);
