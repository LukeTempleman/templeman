// src/backend/models/Church.js
// Church model for Templeman application
const { pool } = require('../config/database');

class Church {
  // Create a new church
  static async create(churchData, createdByUserId) {
    try {
      const { name, description, websiteUrl } = churchData;
      
      const query = `
        INSERT INTO churches (name, description, website_url, created_by)
        VALUES ($1, $2, $3, $4)
        RETURNING *
      `;
      
      const values = [name, description, websiteUrl, createdByUserId];
      const result = await pool.query(query, values);
      
      return result.rows[0];
    } catch (error) {
      throw new Error(`Error creating church: ${error.message}`);
    }
  }
  
  // Get church by ID
  static async getById(id) {
    try {
      const query = 'SELECT * FROM churches WHERE id = $1';
      const result = await pool.query(query, [id]);
      
      return result.rows[0] || null;
    } catch (error) {
      throw new Error(`Error getting church: ${error.message}`);
    }
  }
  
  // Get churches with member count
  static async getAllWithMemberCount() {
    try {
      const query = `
        SELECT c.*, COUNT(cm.id) as member_count
        FROM churches c
        LEFT JOIN church_members cm ON c.id = cm.church_id
        GROUP BY c.id
        ORDER BY member_count DESC, c.name
      `;
      
      const result = await pool.query(query);
      return result.rows;
    } catch (error) {
      throw new Error(`Error getting churches: ${error.message}`);
    }
  }
  
  // Add member to church
  static async addMember(churchId, userId, role = 'member') {
    try {
      const query = `
        INSERT INTO church_members (church_id, user_id, role)
        VALUES ($1, $2, $3)
        ON CONFLICT (church_id, user_id) DO UPDATE
        SET role = $3, joined_at = CURRENT_TIMESTAMP
        RETURNING *
      `;
      
      const values = [churchId, userId, role];
      const result = await pool.query(query, values);
      
      return result.rows[0];
    } catch (error) {
      throw new Error(`Error adding church member: ${error.message}`);
    }
  }
  
  // Get church members
  static async getMembers(churchId) {
    try {
      const query = `
        SELECT u.id, u.username, u.first_name, u.last_name, cm.role, cm.joined_at
        FROM church_members cm
        JOIN users u ON cm.user_id = u.id
        WHERE cm.church_id = $1
        ORDER BY cm.role, u.first_name, u.last_name
      `;
      
      const result = await pool.query(query, [churchId]);
      return result.rows;
    } catch (error) {
      throw new Error(`Error getting church members: ${error.message}`);
    }
  }
  
  // Check if user is member of church
  static async isMember(churchId, userId) {
    try {
      const query = 'SELECT 1 FROM church_members WHERE church_id = $1 AND user_id = $2';
      const result = await pool.query(query, [churchId, userId]);
      
      return result.rows.length > 0;
    } catch (error) {
      throw new Error(`Error checking church membership: ${error.message}`);
    }
  }
  
  // Create church announcement
  static async createAnnouncement(churchId, userId, title, content, pinned = false) {
    try {
      const query = `
        INSERT INTO church_announcements (church_id, author_id, title, content, pinned)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      `;
      
      const values = [churchId, userId, title, content, pinned];
      const result = await pool.query(query, values);
      
      return result.rows[0];
    } catch (error) {
      throw new Error(`Error creating announcement: ${error.message}`);
    }
  }
  
  // Get church announcements
  static async getAnnouncements(churchId, limit = 10) {
    try {
      const query = `
        SELECT ca.*, u.first_name, u.last_name
        FROM church_announcements ca
        JOIN users u ON ca.author_id = u.id
        WHERE ca.church_id = $1
        ORDER BY ca.pinned DESC, ca.created_at DESC
        LIMIT $2
      `;
      
      const result = await pool.query(query, [churchId, limit]);
      return result.rows;
    } catch (error) {
      throw new Error(`Error getting announcements: ${error.message}`);
    }
  }
}

module.exports = Church;