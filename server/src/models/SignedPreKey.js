import { DataTypes } from 'sequelize';
import { sequelize } from './index.js';

/**
 * SignedPreKey Model
 * Stores Signal Protocol signed pre-keys
 * These are medium-term keys signed by the identity key
 */
const SignedPreKey = sequelize.define('SignedPreKey', {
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
    comment: 'Numeric ID for this signed pre-key'
  },
  publicKey: {
    type: DataTypes.TEXT,
    allowNull: false,
    comment: 'Base64 encoded public signed pre-key'
  },
  signature: {
    type: DataTypes.TEXT,
    allowNull: false,
    comment: 'Signature from identity key'
  }
}, {
  timestamps: true,
  indexes: [
    { fields: ['userId', 'keyId'], unique: true }
  ]
});

export default SignedPreKey;
