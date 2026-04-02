// src/backend/utils/jwt.js
// JWT utility functions for Templeman application
const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET || 'templeman_jwt_secret_key_change_in_production';
const EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Generate JWT token
const generateToken = (payload) => {
  try {
    return jwt.sign(payload, SECRET, { expiresIn: EXPIRES_IN });
  } catch (error) {
    throw new Error(`Error generating JWT token: ${error.message}`);
  }
};

// Verify JWT token
const verifyToken = (token) => {
  try {
    return jwt.verify(token, SECRET);
  } catch (error) {
    throw new Error(`Invalid token: ${error.message}`);
  }
};

module.exports = {
  generateToken,
  verifyToken
};