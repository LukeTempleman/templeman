// src/backend/models/VerseProgress.js
// Verse Progress model for Templeman's spaced repetition system
const { pool } = require('../config/database');

class VerseProgress {
  // Create or update verse progress
  static async createOrUpdate(userId, verseId, reviewData) {
    try {
      const { easeFactor, intervalDays, repetitions, reviewCount, correctCount, masteryLevel, nextReviewDate } = reviewData;
      
      // Check if progress exists
      const findQuery = 'SELECT * FROM verse_progress WHERE user_id = $1 AND verse_id = $2';
      const findResult = await pool.query(findQuery, [userId, verseId]);
      
      if (findResult.rows.length > 0) {
        // Update existing progress
        const updateQuery = `
          UPDATE verse_progress 
          SET ease_factor = $1, interval_days = $2, repetitions = $3, review_count = $4, 
              correct_count = $5, mastery_level = $6, next_review_date = $7, 
              last_reviewed = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
          WHERE user_id = $8 AND verse_id = $9
          RETURNING *
        `;
        
        const updateValues = [
          easeFactor, intervalDays, repetitions, reviewCount, 
          correctCount, masteryLevel, nextReviewDate, userId, verseId
        ];
        
        const updateResult = await pool.query(updateQuery, updateValues);
        return updateResult.rows[0];
      } else {
        // Create new progress record
        const createQuery = `
          INSERT INTO verse_progress 
            (user_id, verse_id, ease_factor, interval_days, repetitions, review_count, 
             correct_count, mastery_level, next_review_date)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
          RETURNING *
        `;
        
        const createValues = [
          userId, verseId, easeFactor, intervalDays, repetitions, 
          reviewCount, correctCount, masteryLevel, nextReviewDate
        ];
        
        const createResult = await pool.query(createQuery, createValues);
        return createResult.rows[0];
      }
    } catch (error) {
      throw new Error(`Error creating/updating verse progress: ${error.message}`);
    }
  }
  
  // Get user's verse progress
  static async getByUserId(userId) {
    try {
      const query = `
        SELECT vp.*, v.reference, v.content, v.book, v.chapter, v.verse_start, v.verse_end
        FROM verse_progress vp
        JOIN verses v ON vp.verse_id = v.id
        WHERE vp.user_id = $1
        ORDER BY vp.next_review_date ASC, vp.created_at DESC
      `;
      
      const result = await pool.query(query, [userId]);
      return result.rows;
    } catch (error) {
      throw new Error(`Error getting user's verse progress: ${error.message}`);
    }
  }
  
  // Get verses due for review
  static async getDueForReview(userId) {
    try {
      const query = `
        SELECT vp.*, v.reference, v.content, v.book, v.chapter, v.verse_start, v.verse_end
        FROM verse_progress vp
        JOIN verses v ON vp.verse_id = v.id
        WHERE vp.user_id = $1 
        AND (vp.next_review_date <= CURRENT_DATE OR vp.next_review_date IS NULL)
        AND vp.mastery_level < 3  -- Not yet mastered
        ORDER BY vp.next_review_date ASC
      `;
      
      const result = await pool.query(query, [userId]);
      return result.rows;
    } catch (error) {
      throw new Error(`Error getting due verses for review: ${error.message}`);
    }
  }
  
  // Get verse progress by user and verse
  static async getByUserAndVerse(userId, verseId) {
    try {
      const query = 'SELECT * FROM verse_progress WHERE user_id = $1 AND verse_id = $2';
      const result = await pool.query(query, [userId, verseId]);
      
      return result.rows[0] || null;
    } catch (error) {
      throw new Error(`Error getting verse progress: ${error.message}`);
    }
  }
  
  // Update mastery level based on recall performance
  static async updateMastery(userId, verseId, isCorrect) {
    try {
      const progress = await this.getByUserAndVerse(userId, verseId);
      if (!progress) {
        throw new Error('Verse progress not found');
      }
      
      // Simplified mastery calculation for now
      let newCorrectCount = progress.correct_count;
      let newReviewCount = progress.review_count + 1;
      let newMasteryLevel = progress.mastery_level;
      
      if (isCorrect) {
        newCorrectCount = progress.correct_count + 1;
        
        // Determine mastery level based on consecutive correct recalls
        if (newCorrectCount >= 3 && progress.mastery_level < 3) {
          newMasteryLevel = 3; // Mastered
        } else if (newCorrectCount >= 2 && progress.mastery_level < 2) {
          newMasteryLevel = 2; // Reviewed
        } else if (progress.masteryLevel < 1) {
          newMasteryLevel = 1; // Learning
        }
      } else {
        // Reset correct count on incorrect recall
        newCorrectCount = 0;
        if (newMasteryLevel > 0) {
          newMasteryLevel = 0; // Reset to learning
        }
      }
      
      const updateQuery = `
        UPDATE verse_progress 
        SET correct_count = $1, review_count = $2, mastery_level = $3, 
            last_reviewed = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
        WHERE user_id = $4 AND verse_id = $5
        RETURNING *
      `;
      
      const updateValues = [newCorrectCount, newReviewCount, newMasteryLevel, userId, verseId];
      const result = await pool.query(updateQuery, updateValues);
      
      return result.rows[0];
    } catch (error) {
      throw new Error(`Error updating verse mastery: ${error.message}`);
    }
  }
}

module.exports = VerseProgress;