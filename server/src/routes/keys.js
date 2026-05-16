import express from 'express';
import { body, validationResult } from 'express-validator';
import PreKey from '../models/PreKey.js';
import SignedPreKey from '../models/SignedPreKey.js';
import User from '../models/User.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

/**
 * POST /api/keys/prekeys
 * Upload pre-keys for Signal Protocol key exchange
 */
router.post('/prekeys',
  [
    body('preKeys').isArray({ min: 1 }).withMessage('Pre-keys array required'),
    body('preKeys.*.keyId').isInt().withMessage('Key ID must be an integer'),
    body('preKeys.*.publicKey').notEmpty().withMessage('Public key required')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { preKeys } = req.body;

      // Create pre-keys in database
      const createdKeys = await Promise.all(
        preKeys.map(key =>
          PreKey.create({
            userId: req.userId,
            keyId: key.keyId,
            publicKey: key.publicKey,
            isUsed: false
          })
        )
      );

      res.status(201).json({
        message: 'Pre-keys uploaded successfully',
        count: createdKeys.length
      });
    } catch (error) {
      console.error('Upload pre-keys error:', error);
      res.status(500).json({ error: 'Failed to upload pre-keys' });
    }
  }
);

/**
 * POST /api/keys/signed-prekey
 * Upload signed pre-key for Signal Protocol
 */
router.post('/signed-prekey',
  [
    body('keyId').isInt().withMessage('Key ID must be an integer'),
    body('publicKey').notEmpty().withMessage('Public key required'),
    body('signature').notEmpty().withMessage('Signature required')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { keyId, publicKey, signature } = req.body;

      // Create or update signed pre-key
      const [signedPreKey, created] = await SignedPreKey.upsert({
        userId: req.userId,
        keyId,
        publicKey,
        signature
      });

      res.status(created ? 201 : 200).json({
        message: created ? 'Signed pre-key created' : 'Signed pre-key updated',
        signedPreKey
      });
    } catch (error) {
      console.error('Upload signed pre-key error:', error);
      res.status(500).json({ error: 'Failed to upload signed pre-key' });
    }
  }
);

/**
 * GET /api/keys/bundle/:userId
 * Get key bundle for a user (for initiating encrypted session)
 * Returns: identity key, signed pre-key, and one pre-key
 */
router.get('/bundle/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    // Get user's identity key
    const user = await User.findByPk(userId, {
      attributes: ['id', 'username', 'identityKey', 'registrationId']
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (!user.identityKey) {
      return res.status(404).json({ error: 'User has not uploaded identity key' });
    }

    // Get signed pre-key
    const signedPreKey = await SignedPreKey.findOne({
      where: { userId },
      order: [['createdAt', 'DESC']]
    });

    if (!signedPreKey) {
      return res.status(404).json({ error: 'No signed pre-key available' });
    }

    // Get one unused pre-key
    const preKey = await PreKey.findOne({
      where: { userId, isUsed: false },
      order: [['createdAt', 'ASC']]
    });

    if (!preKey) {
      return res.status(404).json({ error: 'No pre-keys available' });
    }

    // Mark pre-key as used
    await preKey.update({ isUsed: true });

    // Return key bundle
    res.json({
      userId: user.id,
      username: user.username,
      identityKey: user.identityKey,
      registrationId: user.registrationId,
      signedPreKey: {
        keyId: signedPreKey.keyId,
        publicKey: signedPreKey.publicKey,
        signature: signedPreKey.signature
      },
      preKey: {
        keyId: preKey.keyId,
        publicKey: preKey.publicKey
      }
    });
  } catch (error) {
    console.error('Get key bundle error:', error);
    res.status(500).json({ error: 'Failed to get key bundle' });
  }
});

/**
 * GET /api/keys/prekeys/count
 * Get count of unused pre-keys for current user
 */
router.get('/prekeys/count', async (req, res) => {
  try {
    const count = await PreKey.count({
      where: { userId: req.userId, isUsed: false }
    });

    res.json({ count });
  } catch (error) {
    console.error('Get pre-key count error:', error);
    res.status(500).json({ error: 'Failed to get pre-key count' });
  }
});

export default router;
