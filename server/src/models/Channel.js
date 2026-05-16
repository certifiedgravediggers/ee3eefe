import { DataTypes } from 'sequelize';
import { sequelize } from './index.js';

/**
 * Channel Model
 * Represents a chat channel/room where users can communicate
 */
const Channel = sequelize.define('Channel', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      len: [1, 100]
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  serverId: {
    type: DataTypes.UUID,
    allowNull: true,
    comment: 'Optional server/guild ID for organizing channels'
  },
  isPrivate: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  createdBy: {
    type: DataTypes.UUID,
    allowNull: false
  }
}, {
  timestamps: true,
  indexes: [
    { fields: ['serverId'] },
    { fields: ['createdBy'] }
  ]
});

export default Channel;
