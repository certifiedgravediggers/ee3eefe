import { DataTypes } from 'sequelize';
import { sequelize } from './index.js';

/**
 * Message Model
 * Stores encrypted messages - server cannot decrypt content
 * Each message is encrypted with Signal Protocol (Double Ratchet)
 */
const Message = sequelize.define('Message', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  channelId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  senderId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  // Encrypted message content (base64 encoded ciphertext)
  encryptedContent: {
    type: DataTypes.TEXT,
    allowNull: false,
    comment: 'Encrypted message body - server cannot decrypt'
  },
  // Message type for Signal Protocol
  messageType: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    comment: '1 = PreKeyWhisperMessage (initial), 3 = WhisperMessage (subsequent)'
  },
  // Additional encrypted metadata if needed
  encryptedMetadata: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Optional encrypted metadata (attachments, reactions, etc.)'
  },
  // Unencrypted timestamp for ordering
  timestamp: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    allowNull: false
  }
}, {
  timestamps: true,
  indexes: [
    { fields: ['channelId', 'timestamp'] },
    { fields: ['senderId'] }
  ]
});

export default Message;
