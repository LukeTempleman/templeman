// src/backend/controllers/notificationsController.js
// Notifications controller for Templeman application
const NotificationService = require('../services/notificationService');
const { pool } = require('../config/database');

// Get all notifications for user
const getUserNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const { limit = 50 } = req.query;
    
    const notifications = await NotificationService.getAllNotifications(userId, limit);
    
    res.status(200).json({
      success: true,
      notifications: notifications
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({
      error: 'Failed to get notifications',
      message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred while fetching notifications'
    });
  }
};

// Get unread notifications for user
const getUnreadNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const notifications = await NotificationService.getUnreadNotifications(userId);
    
    res.status(200).json({
      success: true,
      notifications: notifications
    });
  } catch (error) {
    console.error('Get unread notifications error:', error);
    res.status(500).json({
      error: 'Failed to get unread notifications',
      message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred while fetching unread notifications'
    });
  }
};

// Mark notification as read
const markAsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    const { notificationId } = req.body;
    
    const notification = await NotificationService.markAsRead(notificationId, userId);
    
    res.status(200).json({
      success: true,
      message: 'Notification marked as read',
      notification: notification
    });
  } catch (error) {
    console.error('Mark notification as read error:', error);
    
    if (error.message.includes('not found')) {
      res.status(404).json({
        error: 'Notification not found',
        message: 'The specified notification could not be found or you are not authorized to modify it'
      });
    } else {
      res.status(500).json({
        error: 'Failed to mark notification as read',
        message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred while marking notification as read'
      });
    }
  }
};

// Mark all notifications as read
const markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const query = `
      UPDATE notifications 
      SET is_read = true, updated_at = CURRENT_TIMESTAMP
      WHERE user_id = $1 AND is_read = false
      RETURNING id
    `;
    
    const result = await pool.query(query, [userId]);
    const updatedCount = result.rowCount;
    
    res.status(200).json({
      success: true,
      message: `Marked ${updatedCount} notifications as read`,
      updatedCount: updatedCount
    });
  } catch (error) {
    console.error('Mark all notifications as read error:', error);
    res.status(500).json({
      error: 'Failed to mark notifications as read',
      message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred while marking notifications as read'
    });
  }
};

module.exports = {
  getUserNotifications,
  getUnreadNotifications,
  markAsRead,
  markAllAsRead
};