import { DataTypes } from 'sequelize';
import { sequelize } from './index.js';
import argon2 from 'argon2';

/**
 * User Model
 * Stores user authentication and identity key information
 */
const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  username: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      len: [3, 30],
      isAlphanumeric: true
    }
  },
  email: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  passwordHash: {
    type: DataTypes.STRING,
    allowNull: false
  },
  // Signal Protocol Identity Key (public)
  identityKey: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  // Registration ID for Signal Protocol
  registrationId: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  isOnline: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  lastSeen: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  timestamps: true,
  indexes: [
    { fields: ['username'] },
    { fields: ['email'] }
  ]
});

/**
 * Hash password using Argon2
 * @param {string} password - Plain text password
 * @returns {Promise<string>} Hashed password
 */
User.hashPassword = async function(password) {
  return await argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 65536, // 64 MB
    timeCost: 3,
    parallelism: 4
  });
};

/**
 * Verify password against hash
 * @param {string} password - Plain text password
 * @param {string} hash - Stored password hash
 * @returns {Promise<boolean>} True if password matches
 */
User.verifyPassword = async function(password, hash) {
  try {
    return await argon2.verify(hash, password);
  } catch (error) {
    return false;
  }
};

/**
 * Instance method to verify password
 */
User.prototype.verifyPassword = async function(password) {
  return await User.verifyPassword(password, this.passwordHash);
};

/**
 * Get safe user data (without sensitive fields)
 */
User.prototype.toSafeObject = function() {
  return {
    id: this.id,
    username: this.username,
    identityKey: this.identityKey,
    registrationId: this.registrationId,
    isOnline: this.isOnline,
    lastSeen: this.lastSeen,
    createdAt: this.createdAt
  };
};

export default User;
