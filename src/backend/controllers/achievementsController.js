// src/backend/controllers/achievementsController.js
// Achievements controller for Templeman application
const AchievementsService = require('../services/achievementsService');

// Get all achievements
const getAllAchievements = async (req, res) => {
  try {
    const achievements = await AchievementsService.getAllAchievements();
    
    res.status(200).json({
      success: true,
      achievements: achievements
    });
  } catch (error) {
    console.error('Get achievements error:', error);
    res.status(500).json({
      error: 'Failed to get achievements',
      message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred while fetching achievements'
    });
  }
};

// Get user's unlocked achievements
const getUserAchievements = async (req, res) => {
  try {
    const userId = req.user.id;
    const achievements = await AchievementsService.getUserAchievements(userId);
    
    res.status(200).json({
      success: true,
      achievements: achievements
    });
  } catch (error) {
    console.error('Get user achievements error:', error);
    res.status(500).json({
      error: 'Failed to get user achievements',
      message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred while fetching user achievements'
    });
  }
};

// Unlock an achievement for a user
const unlockAchievement = async (req, res) => {
  try {
    const userId = req.user.id;
    const { achievementId } = req.body;
    
    const result = await AchievementsService.unlockAchievement(userId, achievementId);
    
    if (result.success) {
      res.status(200).json({
        success: true,
        message: result.message,
        achievement: result.achievement,
        xpAwarded: result.xpAwarded
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.message
      });
    }
  } catch (error) {
    console.error('Unlock achievement error:', error);
    res.status(500).json({
      error: 'Failed to unlock achievement',
      message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred while unlocking achievement'
    });
  }
};

module.exports = {
  getAllAchievements,
  getUserAchievements,
  unlockAchievement
};