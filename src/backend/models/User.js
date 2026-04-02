// src/backend/models/User.js
// User model for Templeman application
const { pool } = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  // Create a new user
  static async create(userData) {
    try {
      const { username, email, password, firstName, lastName } = userData;
      
      // Hash password
      const saltRounds = 12;
      const passwordHash = await bcrypt.hash(password, saltRounds);
      
      const query = `
        INSERT INTO users (username, email, password_hash, first_name, last_name)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, username, email, first_name, last_name, xp_points, level, created_at
      `;
      
      const values = [username, email, passwordHash, firstName, lastName];
      const result = await pool.query(query, values);
      
      return result.rows[0];
    } catch (error) {
      throw new Error(`Error creating user: ${error.message}`);
    }
  }
  
  // Find user by email
  static async findByEmail(email) {
    try {
      const query = 'SELECT * FROM users WHERE email = $1';
      const result = await pool.query(query, [email]);
      
      return result.rows[0] || null;
    } catch (error) {
      throw new Error(`Error finding user by email: ${error.message}`);
    }
  }
  
  // Find user by ID
  static async findById(id) {
    try {
      const query = 'SELECT id, username, email, first_name, last_name, xp_points, level, profile_picture_url, created_at FROM users WHERE id = $1';
      const result = await pool.query(query, [id]);
      
      return result.rows[0] || null;
    } catch (error) {
      throw new Error(`Error finding user by ID: ${error.message}`);
    }
  }
  
  // Validate password
  static async validatePassword(email, password) {
    try {
      const user = await this.findByEmail(email);
      if (!user) return false;
      
      return await bcrypt.compare(password, user.password_hash);
    } catch (error) {
      throw new Error(`Error validating password: ${error.message}`);
    }
  }
  
  // Update user XP and level
  static async updateProgress(userId, xpIncrement) {
    try {
      // Calculate new XP and level (simplified leveling system)
      const user = await this.findById(userId);
      if (!user) throw new Error('User not found');
      
      const newXp = user.xp_points + xpIncrement;
      const newLevel = Math.floor(newXp / 1000) + 1;
      
      const query = `
        UPDATE users 
        SET xp_points = $1, level = $2, updated_at = CURRENT_TIMESTAMP
        WHERE id = $3
        RETURNING xp_points, level
      `;
      
      const values = [newXp, newLevel, userId];
      const result = await pool.query(query, values);
      
      return result.rows[0];
    } catch (error) {
      throw new Error(`Error updating user progress: ${error.message}`);
    }
  }
  
  // Get user ranking
  static async getRanking(userId) {
    try {
      const rankQuery = `
        SELECT COUNT(*) + 1 as rank
        FROM users 
        WHERE xp_points > (SELECT xp_points FROM users WHERE id = $1)
      `;
      
      const rankResult = await pool.query(rankQuery, [userId]);
      
      const totalQuery = 'SELECT COUNT(*) as total FROM users';
      const totalResult = await pool.query(totalQuery);
      
      return {
        rank: parseInt(rankResult.rows[0].rank),
        totalUsers: parseInt(totalResult.rows[0].total)
      };
    } catch (error) {
      throw new Error(`Error getting user ranking: ${error.message}`);
    }
  }
}

module.exports = User;