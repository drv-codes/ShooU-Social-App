const mongoose = require('mongoose');
const AnonProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true },
  nickname: String, 
  traits: [String], 
  catchline: String
});
module.exports = mongoose.model('AnonProfile', AnonProfileSchema);