// src/backend/services/notificationService.js
// Notification service for Templeman
const { pool } = require('../config/database');

class NotificationService {
  // Create a notification for a user
  static async createNotification(userId, title, message, type = 'info', relatedEntityType = null, relatedEntityId = null) {
    try {
      const query = `
        INSERT INTO notifications (user_id, title, message, type, related_entity_type, related_entity_id)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
      `;
      
      const values = [userId, title, message, type, relatedEntityType, relatedEntityId];
      const result = await pool.query(query, values);
      
      return result.rows[0];
    } catch (error) {
      throw new Error(`Error creating notification: ${error.message}`);
    }
  }
  
  // Get unread notifications for a user
  static async getUnreadNotifications(userId) {
    try {
      const query = `
        SELECT * FROM notifications 
        WHERE user_id = $1 AND is_read = false
        ORDER BY created_at DESC
      `;
      
      const result = await pool.query(query, [userId]);
      return result.rows;
    } catch (error) {
      throw new Error(`Error fetching notifications: ${error.message}`);
    }
  }
  
  // Mark notification as read
  static async markAsRead(notificationId, userId) {
    try {
      const query = `
        UPDATE notifications 
        SET is_read = true, updated_at = CURRENT_TIMESTAMP
        WHERE id = $1 AND user_id = $2
        RETURNING *
      `;
      
      const result = await pool.query(query, [notificationId, userId]);
      
      if (result.rows.length === 0) {
        throw new Error('Notification not found or unauthorized');
      }
      
      return result.rows[0];
    } catch (error) {
      throw new Error(`Error marking notification as read: ${error.message}`);
    }
  }
  
  // Get all notifications for a user
  static async getAllNotifications(userId, limit = 50) {
    try {
      const query = `
        SELECT * FROM notifications 
        WHERE user_id = $1
        ORDER BY created_at DESC
        LIMIT $2
      `;
      
      const result = await pool.query(query, [userId, limit]);
      return result.rows;
    } catch (error) {
      throw new Error(`Error fetching notifications: ${error.message}`);
    }
  }
  
  // Create review reminder notification
  static async createReviewReminder(userId, verseCount) {
    try {
      const title = 'Time for Review!';
      const message = `You have ${verseCount} verse${verseCount > 1 ? 's' : ''} due for review today.`;
      
      return await this.createNotification(userId, title, message, 'info', 'review', null);
    } catch (error) {
      throw new Error(`Error creating review reminder: ${error.message}`);
    }
  }
  
  // Create achievement unlocked notification
  static async createAchievementNotification(userId, achievementName) {
    try {
      const title = 'Achievement Unlocked!';
      const message = `Congratulations! You've earned the "${achievementName}" achievement.`;
      
      return await this.createNotification(userId, title, message, 'success', 'achievement', null);
    } catch (error) {
      throw new Error(`Error creating achievement notification: ${error.message}`);
    }
  }
  
  // Create streak reminder notification
  static async createStreakReminder(userId, dayCount) {
    try {
      const title = 'Keep Your Streak Alive!';
      const message = `Don't break your ${dayCount}-day study streak!`;
      
      return await this.createNotification(userId, title, message, 'warning', 'streak', null);
    } catch (error) {
      throw new Error(`Error creating streak reminder: ${error.message}`);
    }
  }
}

module.exports = NotificationService;