const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config();
const mongoose = require('mongoose');
const Message = require('./models/message');

const app = express();
app.use(cors());
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected successfully'))
  .catch((err) => console.error('MongoDB connection error:', err));

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
  }
});

app.get('/', (req, res) => {
  res.send('Chat server is running!');
});

io.on('connection', async (socket) => {
  console.log('A user connected:', socket.id);

  // Send chat history to the newly connected user
  const previousMessages = await Message.find().sort({ timestamp: 1 }).limit(50);
  socket.emit('chat_history', previousMessages);

  // Listen for incoming messages, save to DB, and broadcast to all connected clients
  socket.on('send_message', async (data) => {
    console.log('Message received:', data);

    const newMessage = new Message({
      username: data.sender,
      text: data.text,
    });
    await newMessage.save();

    io.emit('receive_message', data);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});