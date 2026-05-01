const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");

const app = express();
app.use(express.json());
app.use(cors());

// ✅ PASTE YOUR CONNECTION STRING HERE — replace YourActualPassword
const MONGO_URI = "mongodb+srv://rishririshri70_db_user:SheHer2026@cluster0.zyoxjuc.mongodb.net/sheher_db?retryWrites=true&w=majority&appName=Cluster0";
mongoose.set('serverSelectionTimeoutMS', 30000);
mongoose.connect(MONGO_URI)
  .then(() => console.log("✅ Connected to MongoDB!"))
  .catch((err) => console.log("❌ MongoDB connection error:", err));

const userSchema = new mongoose.Schema({
  name:     { type: String, required: true },
  email:    { type: String, required: true, unique: true },
  password: { type: String, required: true },
  verified: { type: Boolean, default: false },
});

const User = mongoose.model("User", userSchema);

app.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.json({ success: false, message: "This email is already registered! Please login." });
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ name, email, password: hashedPassword, verified: false });
    await newUser.save();
    res.json({ success: true, message: "User registered successfully!" });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error. Try again." });
  }
});

app.post("/verify-email", async (req, res) => {
  try {
    const { email } = req.body;
    await User.findOneAndUpdate({ email }, { verified: true });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error." });
  }
});

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.json({ success: false, message: "Wrong email or password. Not registered? Please register first!" });
    if (!user.verified) return res.json({ success: false, message: "Your email is not verified. Please register again." });
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) return res.json({ success: false, message: "Wrong email or password." });
    res.json({ success: true, name: user.name, email: user.email });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error." });
  }
});

app.post("/check-email", async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.json({ success: false, message: "No account found with this email." });
    if (!user.verified) return res.json({ success: false, message: "Account not verified." });
    res.json({ success: true, name: user.name });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error." });
  }
});

app.post("/reset-password", async (req, res) => {
  try {
    const { email, newPassword } = req.body;
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await User.findOneAndUpdate({ email }, { password: hashedPassword });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error." });
  }
});

app.post("/update-profile", async (req, res) => {
  try {
    const { email, newName, newPassword } = req.body;
    const updates = {};
    if (newName) updates.name = newName;
    if (newPassword) updates.password = await bcrypt.hash(newPassword, 10);
    await User.findOneAndUpdate({ email }, updates);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error." });
  }
});

app.post("/delete-account", async (req, res) => {
  try {
    const { email } = req.body;
    await User.findOneAndDelete({ email });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error." });
  }
});

app.listen(3000, () => {
  console.log("🚀 Server running at http://localhost:3000");
});