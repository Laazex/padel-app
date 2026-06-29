const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cors = require("cors");

const User = require("./models/User");

// routes
const bookingRoutes = require("./routes/bookingRoutes");
const lapanganRoutes = require("./routes/lapanganRoutes");
const pelangganRoutes = require("./routes/pelangganRoutes");
const pegawaiRoutes = require("./routes/pegawaiRoutes");
const pembayaranRoutes = require("./routes/pembayaranRoutes");
const riwayatRoutes = require("./routes/riwayatRoutes");
const laporanRoutes = require("./routes/laporanRoutes");

// middleware
app.use(cors());
app.use(express.json());
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));

// koneksi mongodb — GANTI INI KE MONGODB ATLAS KALO MAU HOSTING
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/padel_db";
mongoose.connect(MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.log("❌ MongoDB error:", err));

// ================= AUTH MIDDLEWARE =================
function authMiddleware(req, res, next) {
  const token = req.headers.authorization;
  if (!token) return res.status(401).json({ message: "Token tidak ada, silakan login" });
  try {
    const decoded = jwt.verify(token, "LIZPADEL_SECRET_KEY_2024");
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Token tidak valid atau expired" });
  }
}

// ================= REGISTER =================
app.post("/api/register", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ message: "Username dan password wajib diisi" });
    if (password.length < 6) return res.status(400).json({ message: "Password minimal 6 karakter" });
    const cekUser = await User.findOne({ username });
    if (cekUser) return res.status(400).json({ message: "Username sudah dipakai" });
    const hash = await bcrypt.hash(password, 10);
    const user = new User({ username, password: hash });
    await user.save();
    res.status(201).json({ message: "Register berhasil" });
  } catch (err) { res.status(500).json({ message: "Server error" }); }
});

// ================= LOGIN =================
app.post("/api/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ message: "Username dan password wajib diisi" });
    const user = await User.findOne({ username });
    if (!user) return res.status(401).json({ message: "Username atau password salah" });
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Username atau password salah" });
    const token = jwt.sign({ id: user._id, username: user.username }, "LIZPADEL_SECRET_KEY_2024", { expiresIn: "24h" });
    res.json({ message: "Login berhasil", token, user: { id: user._id, username: user.username } });
  } catch (err) { res.status(500).json({ message: "Server error" }); }
});

// ================= CEK AUTH =================
app.get("/api/auth/check", authMiddleware, (req, res) => {
  res.json({ valid: true, user: req.user });
});

// ================= ROUTES (SEMUA DIPROTEKSI) =================
app.use("/api/booking", authMiddleware, bookingRoutes);
app.use("/api/lapangan", authMiddleware, lapanganRoutes);
app.use("/api/pelanggan", authMiddleware, pelangganRoutes);
app.use("/api/pegawai", authMiddleware, pegawaiRoutes);
app.use("/api/pembayaran", authMiddleware, pembayaranRoutes);
app.use("/api/riwayat", authMiddleware, riwayatRoutes);
app.use("/api/laporan", authMiddleware, laporanRoutes);

// ================= DASHBOARD STATS =================
app.get("/api/stats", authMiddleware, async (req, res) => {
  try {
    const Booking = require("./models/booking");
    const Pelanggan = require("./models/pelanggan");
    const Lapangan = require("./models/lapangan");
    const Pembayaran = require("./models/pembayaran");

    const totalBooking = await Booking.countDocuments();
    const totalPelanggan = await Pelanggan.countDocuments();
    const totalLapangan = await Lapangan.countDocuments();
    const bookingTerjadwal = await Booking.countDocuments({ status: "terjadwal" });
    const bookingBatal = await Booking.countDocuments({ status: "batal" });
    const bookingNoShow = await Booking.countDocuments({ status: "no-show" });
    const totalDenda = await Pembayaran.aggregate([{ $match: { denda: { $gt: 0 } } }, { $group: { _id: null, total: { $sum: "$denda" } } }]);

    const pembayaran = await Pembayaran.find({ status: "lunas" });
    const totalPendapatan = pembayaran.reduce((sum, p) => sum + p.total, 0);
    const totalLunas = pembayaran.length;

    const now = new Date();
    const bulanIni = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const bookingBulanIni = await Booking.countDocuments({ tanggal: { $regex: `^${bulanIni}` } });

    const today = now.toISOString().split("T")[0];
    const jadwalHariIni = await Booking.find({ tanggal: today, status: "terjadwal" }).sort({ jam: 1 });

    res.json({
      totalBooking, totalPelanggan, totalLapangan, totalPendapatan, totalLunas,
      bookingBulanIni, bookingTerjadwal, bookingBatal, bookingNoShow,
      totalDenda: totalDenda.length > 0 ? totalDenda[0].total : 0,
      jadwalHariIni
    });
  } catch (err) { res.status(500).json({ message: "Gagal mengambil stats" }); }
});

// halaman utama
app.get("/", (req, res) => { res.sendFile(path.join(__dirname, "public/index.html")); });

// handle 404 API
app.use("/api", (req, res) => { res.status(404).json({ message: "Endpoint tidak ditemukan" }); });

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server jalan di http://localhost:${PORT}`);
  console.log(`📝 Login: admin / admin123`);
});