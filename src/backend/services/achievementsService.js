// src/backend/services/achievementsService.js
// Achievements service for Templeman
const { pool } = require('../config/database');

class AchievementsService {
  // Get all achievements
  static async getAllAchievements() {
    try {
      const query = 'SELECT * FROM achievements ORDER BY category, xp_reward';
      const result = await pool.query(query);
      return result.rows;
    } catch (error) {
      throw new Error(`Error fetching achievements: ${error.message}`);
    }
  }
  
  // Get user's achievements with unlock status
  static async getUserAchievements(userId) {
    try {
      const query = `
        SELECT a.*, ua.unlocked_at
        FROM achievements a
        LEFT JOIN achievements_unlocked ua ON a.id = ua.achievement_id AND ua.user_id = $1
        ORDER BY a.category, a.xp_reward
      `;
      
      const result = await pool.query(query, [userId]);
      return result.rows;
    } catch (error) {
      throw new Error(`Error fetching user achievements: ${error.message}`);
    }
  }
  
  // Check if user has unlocked achievement
  static async isAchievementUnlocked(userId, achievementId) {
    try {
      const query = 'SELECT 1 FROM achievements_unlocked WHERE user_id = $1 AND achievement_id = $2';
      const result = await pool.query(query, [userId, achievementId]);
      return result.rows.length > 0;
    } catch (error) {
      throw new Error(`Error checking achievement status: ${error.message}`);
    }
  }
  
  // Unlock achievement for user
  static async unlockAchievement(userId, achievementId) {
    try {
      // Check if already unlocked
      const isUnlocked = await this.isAchievementUnlocked(userId, achievementId);
      if (isUnlocked) {
        return { success: false, message: 'Achievement already unlocked' };
      }
      
      // Get achievement details
      const achievementQuery = 'SELECT * FROM achievements WHERE id = $1';
      const achievementResult = await pool.query(achievementQuery, [achievementId]);
      
      if (achievementResult.rows.length === 0) {
        throw new Error('Achievement not found');
      }
      
      const achievement = achievementResult.rows[0];
      
      // Unlock achievement
      const unlockQuery = `
        INSERT INTO achievements_unlocked (user_id, achievement_id)
        VALUES ($1, $2)
        RETURNING unlocked_at
      `;
      
      const unlockResult = await pool.query(unlockQuery, [userId, achievementId]);
      
      return {
        success: true,
        message: `Achievement "${achievement.name}" unlocked!`,
        achievement: {
          ...achievement,
          unlocked_at: unlockResult.rows[0].unlocked_at
        },
        xpAwarded: achievement.xp_reward
      };
    } catch (error) {
      throw new Error(`Error unlocking achievement: ${error.message}`);
    }
  }
  
  // Check for automatic unlocks based on user progress
  static async checkAutomaticUnlocks(userId) {
    try {
      const unlockedAchievements = [];
      
      // Get user progress data
      const progressQuery = 'SELECT COUNT(*) as mastered_count FROM verse_progress WHERE user_id = $1 AND mastery_level = 3';
      const progressResult = await pool.query(progressQuery, [userId]);
      const masteredCount = parseInt(progressResult.rows[0].mastered_count);
      
      // Check for "Memory Master" achievement (10 mastered verses)
      if (masteredCount >= 10) {
        const achievementQuery = 'SELECT id FROM achievements WHERE name = $1';
        const achievementResult = await pool.query(achievementQuery, ['Memory Master']);
        
        if (achievementResult.rows.length > 0) {
          const achievementId = achievementResult.rows[0].id;
          const isUnlocked = await this.isAchievementUnlocked(userId, achievementId);
          
          if (!isUnlocked) {
            const result = await this.unlockAchievement(userId, achievementId);
            if (result.success) {
              unlockedAchievements.push(result);
            }
          }
        }
      }
      
      // Additional achievement checks could be added here
      
      return unlockedAchievements;
    } catch (error) {
      throw new Error(`Error checking automatic unlocks: ${error.message}`);
    }
  }
}

module.exports = AchievementsService;