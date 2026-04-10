require('dotenv').config();
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("🛠️ Connected to DB. Scanning for ghost indexes...");
    
    try {
        // This command forces MongoDB to drop the problematic index
        await mongoose.connection.collection('users').dropIndex('username_1');
        console.log("✅ SUCCESS: The old 'username' rule has been removed.");
    } catch (error) {
        if (error.codeName === 'IndexNotFound') {
            console.log("ℹ️ Good news: The index was already gone.");
        } else {
            console.log("⚠️ Error:", error.message);
        }
    }
    
    console.log("👋 Closing connection...");
    mongoose.connection.close();
  })
  .catch(err => {
    console.error("❌ Connection Failed:", err);
  });