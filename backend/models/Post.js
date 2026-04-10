const mongoose = require('mongoose');
const PostSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, 
  user: { name: String, avatar: String }, // Snapshot (legacy support)
  caption: String,
  image: String,
  type: { type: String, default: 'image' },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], 
  comments: [{
      userId: mongoose.Schema.Types.ObjectId,
      username: String,
      text: String,
      createdAt: { type: Date, default: Date.now }
  }],
  time: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Post', PostSchema);