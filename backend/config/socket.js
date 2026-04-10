const Message = require('../models/Message');

module.exports = (io) => {
  io.on("connection", (socket) => {
    socket.on("join_room", (id) => socket.join(id));
    
    socket.on("send_message", async ({ senderId, receiverId, text }) => {
      try {
        const msg = await Message.create({ sender: senderId, recipient: receiverId, text });
        io.to(receiverId).emit("receive_message", { ...msg._doc, id: msg._id });
        io.to(senderId).emit("receive_message", { ...msg._doc, id: msg._id });
      } catch (err) {
        console.error("Socket Message Error:", err);
      }
    });
  });
};