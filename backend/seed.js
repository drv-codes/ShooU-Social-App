require('dotenv').config();
const mongoose = require('mongoose');

// Define the User Schema (Must match server.js)
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  realName: String,
  realAvatar: String,
  anonNickname: String,
  anonHook: String,
  anonTraits: [String],
});

const User = mongoose.model('User', UserSchema);

// Fake Data
const dummyUsers = [
  {
    username: "user_01",
    realName: "Sarah J.",
    realAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
    anonNickname: "Nebula_Walker",
    anonHook: "I know the best study spot on campus that nobody goes to.",
    anonTraits: ["Chill", "Music", "NightOwl"]
  },
  {
    username: "user_02",
    realName: "Mike T.",
    realAvatar: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=150&q=80",
    anonNickname: "Code_Phantom",
    anonHook: "Looking for someone to debug my life (and my C++ code).",
    anonTraits: ["Tech", "Gamer", "Coffee"]
  },
  {
    username: "user_03",
    realName: "Priya K.",
    realAvatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80",
    anonNickname: "Velvet_Voice",
    anonHook: "Bet you can't guess my major based on my playlist.",
    anonTraits: ["Art", "Vibes", "Mystery"]
  }
];

// Connect and Seed
mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('✅ Connected to DB. Clearing old users...');
    await User.deleteMany({}); // Clears existing users to avoid duplicates
    
    console.log('🌱 Seeding new users...');
    await User.insertMany(dummyUsers);
    
    console.log('🎉 Database Populated! You can now use Vibe Mode.');
    mongoose.connection.close();
  })
  .catch(err => {
    console.error(err);
    mongoose.connection.close();
  });