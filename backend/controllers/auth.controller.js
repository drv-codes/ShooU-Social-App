const User = require('../models/User');
const PublicProfile = require('../models/PublicProfile');
const AnonProfile = require('../models/AnonProfile');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.signup = async (req, res) => {
  console.log("👉 SIGNUP REQUEST RECEIVED:", req.body); // LOG 1

  try {
    const { email, password, name, username } = req.body;

    // 1. Validation
    if (!email || !password || !name || !username) {
      console.log("❌ Missing Fields");
      return res.status(400).json({ error: "All fields are required" });
    }

    // 2. Check Duplicate
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log("❌ User already exists:", email);
      return res.status(400).json({ error: "User already exists" });
    }

    // 3. Create User
    console.log("🛠 Creating User...");
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ email, password: hashedPassword });
    
    console.log("✅ User Created:", user._id);

    // 4. Create Profiles
    console.log("🛠 Creating Profiles...");
    await PublicProfile.create({ 
        userId: user._id, 
        name, 
        username, 
        photo: "https://via.placeholder.com/150",
        bio: "New to ShooU"
    });
    
    await AnonProfile.create({ 
        userId: user._id, 
        nickname: `Ghost_${Math.floor(Math.random()*9999)}`,
        catchline: "I am a mystery."
    });

    console.log("✅ Profiles Created");

    // 5. Generate Token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });
    
    console.log("🚀 SENDING SUCCESS RESPONSE");
    res.status(201).json({ token, _id: user._id });

  } catch (err) {
    console.error("🔥 SIGNUP ERROR:", err);
    res.status(500).json({ error: "Server Error: " + err.message });
  }
};

exports.login = async (req, res) => {
  console.log("👉 LOGIN REQUEST:", req.body); // LOG 1

  try {
    const { email, password } = req.body;

    // 1. Find User
    const user = await User.findOne({ email });
    if (!user) {
      console.log("❌ User not found");
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // 2. Check Password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log("❌ Wrong Password");
      return res.status(401).json({ error: "Invalid credentials" });
    }

    console.log("✅ Login Success:", user._id);

    // 3. Token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });
    res.json({ token, _id: user._id });

  } catch (err) {
    console.error("🔥 LOGIN ERROR:", err);
    res.status(500).json({ error: "Server Error: " + err.message });
  }
};