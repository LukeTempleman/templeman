// src/backend/models/Verse.js
// Verse model for Templeman application
const { pool } = require('../config/database');

class Verse {
  // Create or get a verse
  static async createOrGet(verseData) {
    try {
      const { versionId, book, chapter, verseStart, verseEnd, content, youversionUrl, reference } = verseData;
      
      // First try to find existing verse
      const findQuery = `
        SELECT * FROM verses 
        WHERE version_id = $1 AND book = $2 AND chapter = $3 AND verse_start = $4 AND (verse_end = $5 OR (verse_end IS NULL AND $5 IS NULL))
      `;
      
      const findResult = await pool.query(findQuery, [versionId, book, chapter, verseStart, verseEnd]);
      
      if (findResult.rows.length > 0) {
        return findResult.rows[0];
      }
      
      // If not found, create new verse
      constcreateQuery = `
        INSERT INTO verses (version_id, book, chapter, verse_start, verse_end, content, youversion_url, reference)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *
      `;
      
      const createValues = [versionId, book, chapter, verseStart, verseEnd, content, youversionUrl, reference];
      const createResult = await pool.query(createQuery, createValues);
      
      return createResult.rows[0];
    } catch (error) {
      throw new Error(`Error creating/getting verse: ${error.message}`);
    }
  }
  
  // Get verse by ID
  static async getById(id) {
    try {
      const query = 'SELECT * FROM verses WHERE id = $1';
      const result = await pool.query(query, [id]);
      
      return result.rows[0] || null;
    } catch (error) {
      throw new Error(`Error getting verse by ID: ${error.message}`);
    }
  }
  
  // Get verse by reference and version
  static async getByReference(reference, versionId) {
    try {
      // Parse reference - simple implementation for now
      const query = 'SELECT * FROM verses WHERE reference = $1 AND version_id = $2';
      const result = await pool.query(query, [reference, versionId]);
      
      return result.rows[0] || null;
    } catch (error) {
      throw new Error(`Error getting verse by reference: ${error.message}`);
    }
  }
}

module.exports = Verse;