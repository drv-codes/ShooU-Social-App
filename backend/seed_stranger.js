require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Minimal Schemas needed for seeding
const UserSchema = new mongoose.Schema({ email: String, password: String });
const PublicProfileSchema = new mongoose.Schema({ userId: mongoose.Schema.Types.ObjectId, name: String, username: String, photo: String });
const AnonProfileSchema = new mongoose.Schema({ userId: mongoose.Schema.Types.ObjectId, nickname: String, traits: [String], catchline: String });

const User = mongoose.model('User', UserSchema);
const PublicProfile = mongoose.model('PublicProfile', PublicProfileSchema);
const AnonProfile = mongoose.model('AnonProfile', AnonProfileSchema);

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("🌱 Creating a Stranger...");

    // 1. Create Base User
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("password123", salt);
    
    // Check if stranger exists to avoid dupes
    let stranger = await User.findOne({ email: "stranger@velour.com" });
    if (stranger) {
        console.log("⚠️ Stranger already exists. Skipping creation.");
        mongoose.connection.close();
        return;
    }

    stranger = await User.create({
        email: "stranger@velour.com",
        password: hashedPassword
    });

    // 2. Create Public Profile
    await PublicProfile.create({
        userId: stranger._id,
        name: "Stranger Thing",
        username: "stranger_01",
        photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
    });

    // 3. Create Anon Profile (The one you see in Connect)
    await AnonProfile.create({
        userId: stranger._id,
        nickname: "Neon_Drifter",
        traits: ["Cyberpunk", "NightLife", "Tech"],
        catchline: "I live for the city lights."
    });

    console.log("✅ Stranger Created! You can now swipe on 'Neon_Drifter'.");
    mongoose.connection.close();
  })
  .catch(err => console.error(err));