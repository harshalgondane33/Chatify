const { createMessage } = require('../services/messageService');

const onlineUsers = new Map();

const setupSocketHandlers = (io) => {
  io.on('connection', (socket) => {
    console.log(`Client connected: ${socket.id}`);

    socket.on('user:join', ({ username }) => {
      if (!username?.trim()) {
        socket.emit('error', { message: 'Username is required to join' });
        return;
      }

      const trimmedUsername = username.trim();
      socket.data.username = trimmedUsername;
      onlineUsers.set(socket.id, trimmedUsername);

      socket.join('chat-room');

      io.to('chat-room').emit('users:online', {
        users: Array.from(new Set(onlineUsers.values())),
        count: onlineUsers.size,
      });

      socket.to('chat-room').emit('user:joined', { username: trimmedUsername });

      console.log(`${trimmedUsername} joined the chat`);
    });

    socket.on('message:send', async ({ content }) => {
      const username = socket.data.username;

      if (!username) {
        socket.emit('error', { message: 'You must join with a username first' });
        return;
      }
      if (!content?.trim()) {
        socket.emit('error', { message: 'Message cannot be empty' });
        return;
      }

      try {
        const message = await createMessage(username, content.trim());

        io.to('chat-room').emit('message:new', {
          _id: message._id,
          username: message.username,
          content: message.content,
          status: message.status,
          createdAt: message.createdAt,
        });
      } catch (error) {
        console.error('Socket message error:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    socket.on('typing:start', () => {
      const username = socket.data.username;
      if (!username) return;

      socket.to('chat-room').emit('typing:start', { username });
    });

    socket.on('typing:stop', () => {
      const username = socket.data.username;
      if (!username) return;

      socket.to('chat-room').emit('typing:stop', { username });
    });

    socket.on('disconnect', () => {
      const username = onlineUsers.get(socket.id);

      if (username) {
        onlineUsers.delete(socket.id);
        io.to('chat-room').emit('users:online', {
          users: Array.from(new Set(onlineUsers.values())),
          count: onlineUsers.size,
        });
        socket.to('chat-room').emit('user:left', { username });
        console.log(`${username} left the chat`);
      }

      console.log(`Client disconnected: ${socket.id}`);
    });

    socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  });
};

module.exports = { setupSocketHandlers };
