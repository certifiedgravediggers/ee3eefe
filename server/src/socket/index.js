import Message from '../models/Message.js';
import Channel from '../models/Channel.js';
import User from '../models/User.js';

/**
 * Setup Socket.io event handlers
 * Handles real-time messaging and WebRTC signaling
 */
export function setupSocketHandlers(io) {
  // Track online users and their socket IDs
  const onlineUsers = new Map(); // userId -> Set of socketIds
  const userSockets = new Map(); // socketId -> userId

  io.on('connection', (socket) => {
    const userId = socket.userId;
    const username = socket.username;

    console.log(`User connected: ${username} (${userId})`);

    // Track user's socket
    if (!onlineUsers.has(userId)) {
      onlineUsers.set(userId, new Set());
    }
    onlineUsers.get(userId).add(socket.id);
    userSockets.set(socket.id, userId);

    // Update user online status
    User.update({ isOnline: true, lastSeen: new Date() }, { where: { id: userId } });

    // Broadcast user online status
    io.emit('user:status', { userId, username, isOnline: true });

    /**
     * Join a channel room
     */
    socket.on('channel:join', async (channelId) => {
      try {
        const channel = await Channel.findByPk(channelId);
        if (!channel) {
          socket.emit('error', { message: 'Channel not found' });
          return;
        }

        socket.join(`channel:${channelId}`);
        console.log(`${username} joined channel: ${channel.name}`);

        socket.emit('channel:joined', { channelId, channelName: channel.name });
      } catch (error) {
        console.error('Channel join error:', error);
        socket.emit('error', { message: 'Failed to join channel' });
      }
    });

    /**
     * Leave a channel room
     */
    socket.on('channel:leave', (channelId) => {
      socket.leave(`channel:${channelId}`);
      console.log(`${username} left channel: ${channelId}`);
    });

    /**
     * Send a message to a channel
     * Message is already encrypted on client side
     */
    socket.on('message:send', async (data) => {
      try {
        const { channelId, encryptedContent, messageType, encryptedMetadata } = data;

        // Verify channel exists
        const channel = await Channel.findByPk(channelId);
        if (!channel) {
          socket.emit('error', { message: 'Channel not found' });
          return;
        }

        // Save encrypted message to database
        const message = await Message.create({
          channelId,
          senderId: userId,
          encryptedContent,
          messageType: messageType || 1,
          encryptedMetadata,
          timestamp: new Date()
        });

        // Broadcast message to all users in channel
        // Clients will decrypt locally
        io.to(`channel:${channelId}`).emit('message:new', {
          id: message.id,
          channelId: message.channelId,
          senderId: userId,
          senderUsername: username,
          encryptedContent: message.encryptedContent,
          messageType: message.messageType,
          encryptedMetadata: message.encryptedMetadata,
          timestamp: message.timestamp
        });

        console.log(`Message sent by ${username} to channel ${channelId}`);
      } catch (error) {
        console.error('Message send error:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    /**
     * Typing indicator
     */
    socket.on('typing:start', ({ channelId }) => {
      socket.to(`channel:${channelId}`).emit('typing:user', {
        userId,
        username,
        channelId,
        isTyping: true
      });
    });

    socket.on('typing:stop', ({ channelId }) => {
      socket.to(`channel:${channelId}`).emit('typing:user', {
        userId,
        username,
        channelId,
        isTyping: false
      });
    });

    /**
     * WebRTC Signaling for Voice Calls
     * Relay signaling messages between peers
     */

    // Join a voice call room
    socket.on('call:join', ({ channelId }) => {
      socket.join(`call:${channelId}`);
      
      // Notify others in the call
      socket.to(`call:${channelId}`).emit('call:user-joined', {
        userId,
        username
      });

      console.log(`${username} joined voice call in channel ${channelId}`);
    });

    // Leave a voice call
    socket.on('call:leave', ({ channelId }) => {
      socket.leave(`call:${channelId}`);
      
      // Notify others in the call
      socket.to(`call:${channelId}`).emit('call:user-left', {
        userId,
        username
      });

      console.log(`${username} left voice call in channel ${channelId}`);
    });

    // WebRTC offer
    socket.on('call:offer', ({ channelId, targetUserId, offer }) => {
      // Find target user's socket(s)
      const targetSockets = onlineUsers.get(targetUserId);
      if (targetSockets) {
        targetSockets.forEach(socketId => {
          io.to(socketId).emit('call:offer', {
            fromUserId: userId,
            fromUsername: username,
            channelId,
            offer
          });
        });
      }
    });

    // WebRTC answer
    socket.on('call:answer', ({ channelId, targetUserId, answer }) => {
      const targetSockets = onlineUsers.get(targetUserId);
      if (targetSockets) {
        targetSockets.forEach(socketId => {
          io.to(socketId).emit('call:answer', {
            fromUserId: userId,
            fromUsername: username,
            channelId,
            answer
          });
        });
      }
    });

    // ICE candidate
    socket.on('call:ice-candidate', ({ channelId, targetUserId, candidate }) => {
      const targetSockets = onlineUsers.get(targetUserId);
      if (targetSockets) {
        targetSockets.forEach(socketId => {
          io.to(socketId).emit('call:ice-candidate', {
            fromUserId: userId,
            channelId,
            candidate
          });
        });
      }
    });

    /**
     * Handle disconnection
     */
    socket.on('disconnect', async () => {
      console.log(`User disconnected: ${username} (${userId})`);

      // Remove socket from tracking
      const userSocketSet = onlineUsers.get(userId);
      if (userSocketSet) {
        userSocketSet.delete(socket.id);
        
        // If user has no more sockets, mark as offline
        if (userSocketSet.size === 0) {
          onlineUsers.delete(userId);
          
          // Update database
          await User.update(
            { isOnline: false, lastSeen: new Date() },
            { where: { id: userId } }
          );

          // Broadcast user offline status
          io.emit('user:status', { userId, username, isOnline: false });
        }
      }
      
      userSockets.delete(socket.id);
    });

    /**
     * Error handling
     */
    socket.on('error', (error) => {
      console.error(`Socket error for ${username}:`, error);
    });
  });

  return io;
}
