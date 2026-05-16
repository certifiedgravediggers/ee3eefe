import { DataTypes } from 'sequelize';
import { sequelize } from './index.js';

/**
 * PreKey Model
 * Stores Signal Protocol pre-keys for asynchronous key exchange (X3DH)
 * These are one-time keys used to establish initial encrypted sessions
 */
const PreKey = sequelize.define('PreKey', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  keyId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'Numeric ID for this pre-key'
  },
  publicKey: {
    type: DataTypes.TEXT,
    allowNull: false,
    comment: 'Base64 encoded public pre-key'
  },
  isUsed: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'One-time keys are marked as used after consumption'
  }
}, {
  timestamps: true,
  indexes: [
    { fields: ['userId', 'keyId'], unique: true },
    { fields: ['userId', 'isUsed'] }
  ]
});

export default PreKey;
