import express from 'express';
import { body, validationResult } from 'express-validator';
import { Op } from 'sequelize';
import Message from '../models/Message.js';
import Channel from '../models/Channel.js';
import User from '../models/User.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

/**
 * GET /api/messages/:channelId
 * Get messages for a channel
 */
router.get('/:channelId', async (req, res) => {
  try {
    const { channelId } = req.params;
    const { limit = 50, before } = req.query;

    // Verify channel exists
    const channel = await Channel.findByPk(channelId);
    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }

    // Build query
    const where = { channelId };
    if (before) {
      where.timestamp = { [Op.lt]: new Date(before) };
    }

    // Get messages
    const messages = await Message.findAll({
      where,
      limit: parseInt(limit),
      order: [['timestamp', 'DESC']],
      include: [{
        model: User,
        as: 'sender',
        attributes: ['id', 'username']
      }]
    });

    res.json({
      messages: messages.reverse(), // Return in chronological order
      hasMore: messages.length === parseInt(limit)
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ error: 'Failed to get messages' });
  }
});

/**
 * POST /api/messages/:channelId
 * Send a message to a channel (via HTTP, though Socket.io is preferred)
 */
router.post('/:channelId',
  [
    body('encryptedContent').notEmpty().withMessage('Encrypted content required'),
    body('messageType').isInt().withMessage('Message type must be an integer')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { channelId } = req.params;
      const { encryptedContent, messageType, encryptedMetadata } = req.body;

      // Verify channel exists
      const channel = await Channel.findByPk(channelId);
      if (!channel) {
        return res.status(404).json({ error: 'Channel not found' });
      }

      // Create message
      const message = await Message.create({
        channelId,
        senderId: req.userId,
        encryptedContent,
        messageType,
        encryptedMetadata,
        timestamp: new Date()
      });

      res.status(201).json({
        message: 'Message sent successfully',
        messageId: message.id
      });
    } catch (error) {
      console.error('Send message error:', error);
      res.status(500).json({ error: 'Failed to send message' });
    }
  }
);

/**
 * DELETE /api/messages/:messageId
 * Delete a message (only sender can delete)
 */
router.delete('/:messageId', async (req, res) => {
  try {
    const { messageId } = req.params;

    const message = await Message.findByPk(messageId);

    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    // Check if user is the sender
    if (message.senderId !== req.userId) {
      return res.status(403).json({ error: 'Only sender can delete message' });
    }

    await message.destroy();

    res.json({ message: 'Message deleted successfully' });
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({ error: 'Failed to delete message' });
  }
});

export default router;
