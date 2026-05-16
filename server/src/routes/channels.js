import express from 'express';
import { body, validationResult } from 'express-validator';
import Channel from '../models/Channel.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

/**
 * GET /api/channels
 * Get all channels accessible to the user
 */
router.get('/', async (req, res) => {
  try {
    const channels = await Channel.findAll({
      order: [['createdAt', 'ASC']]
    });

    res.json({ channels });
  } catch (error) {
    console.error('Get channels error:', error);
    res.status(500).json({ error: 'Failed to get channels' });
  }
});

/**
 * POST /api/channels
 * Create a new channel
 */
router.post('/',
  [
    body('name')
      .trim()
      .isLength({ min: 1, max: 100 })
      .withMessage('Channel name must be 1-100 characters'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Description must be less than 500 characters'),
    body('isPrivate')
      .optional()
      .isBoolean()
      .withMessage('isPrivate must be a boolean')
  ],
  async (req, res) => {
    try {
      // Validate input
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { name, description, isPrivate } = req.body;

      // Create channel
      const channel = await Channel.create({
        name,
        description,
        isPrivate: isPrivate || false,
        createdBy: req.userId
      });

      res.status(201).json({
        message: 'Channel created successfully',
        channel
      });
    } catch (error) {
      console.error('Create channel error:', error);
      res.status(500).json({ error: 'Failed to create channel' });
    }
  }
);

/**
 * GET /api/channels/:channelId
 * Get channel details
 */
router.get('/:channelId', async (req, res) => {
  try {
    const { channelId } = req.params;

    const channel = await Channel.findByPk(channelId);

    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }

    res.json({ channel });
  } catch (error) {
    console.error('Get channel error:', error);
    res.status(500).json({ error: 'Failed to get channel' });
  }
});

/**
 * DELETE /api/channels/:channelId
 * Delete a channel (only creator can delete)
 */
router.delete('/:channelId', async (req, res) => {
  try {
    const { channelId } = req.params;

    const channel = await Channel.findByPk(channelId);

    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }

    // Check if user is the creator
    if (channel.createdBy !== req.userId) {
      return res.status(403).json({ error: 'Only channel creator can delete' });
    }

    await channel.destroy();

    res.json({ message: 'Channel deleted successfully' });
  } catch (error) {
    console.error('Delete channel error:', error);
    res.status(500).json({ error: 'Failed to delete channel' });
  }
});

export default router;
