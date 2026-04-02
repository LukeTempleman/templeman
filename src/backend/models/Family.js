// src/backend/models/Family.js
// Family model for Templeman application
const { pool } = require('../config/database');

class Family {
  // Create family profile
  static async createFamilyProfile(parentUserId, childUserId) {
    try {
      const query = `
        INSERT INTO family_profiles (parent_user_id, child_user_id)
        VALUES ($1, $2)
        RETURNING *
      `;
      
      const values = [parentUserId, childUserId];
      const result = await pool.query(query, values);
      
      return result.rows[0];
    } catch (error) {
      throw new Error(`Error creating family profile: ${error.message}`);
    }
  }
  
  // Get family profiles for user
  static async getFamilyProfiles(userId) {
    try {
      const query = `
        SELECT fp.*, 
               p.username as parent_username, p.first_name as parent_first_name, p.last_name as parent_last_name,
               c.username as child_username, c.first_name as child_first_name, c.last_name as child_last_name
        FROM family_profiles fp
        JOIN users p ON fp.parent_user_id = p.id
        JOIN users c ON fp.child_user_id = c.id
        WHERE fp.parent_user_id = $1 OR fp.child_user_id = $1
        ORDER BY fp.created_at DESC
      `;
      
      const result = await pool.query(query, [userId]);
      return result.rows;
    } catch (error) {
      throw new Error(`Error getting family profiles: ${error.message}`);
    }
  }
  
  // Approve family profile
  static async approveFamilyProfile(profileId, userId) {
    try {
      const query = `
        UPDATE family_profiles 
        SET approved = true 
        WHERE id = $1 AND (parent_user_id = $2 OR child_user_id = $2)
        RETURNING *
      `;
      
      const result = await pool.query(query, [profileId, userId]);
      
      if (result.rows.length === 0) {
        throw new Error('Family profile not found or unauthorized');
      }
      
      return result.rows[0];
    } catch (error) {
      throw new Error(`Error approving family profile: ${error.message}`);
    }
  }
  
  // Get approved family members for user
  static async getApprovedFamilyMembers(userId) {
    try {
      const query = `
        SELECT 
          CASE 
            WHEN fp.parent_user_id = $1 THEN c.id
            ELSE p.id
          END as family_member_id,
          CASE 
            WHEN fp.parent_user_id = $1 THEN c.username
            ELSE p.username
          END as username,
          CASE 
            WHEN fp.parent_user_id = $1 THEN c.first_name
            ELSE p.first_name
          END as first_name,
          CASE 
            WHEN fp.parent_user_id = $1 THEN c.last_name
            ELSE p.last_name
          END as last_name,
          CASE 
            WHEN fp.parent_user_id = $1 THEN 'child'
            ELSE 'parent'
          END as relationship
        FROM family_profiles fp
        JOIN users p ON fp.parent_user_id = p.id
        JOIN users c ON fp.child_user_id = c.id
        WHERE (fp.parent_user_id = $1 OR fp.child_user_id = $1) 
        AND fp.approved = true
      `;
      
      const result = await pool.query(query, [userId]);
      return result.rows;
    } catch (error) {
      throw new Error(`Error getting family members: ${error.message}`);
    }
  }
  
  // Check if users are in same family
  static async areFamilyMembers(userId1, userId2) {
    try {
      const query = `
        SELECT 1 FROM family_profiles 
        WHERE ((parent_user_id = $1 AND child_user_id = $2) 
           OR (parent_user_id = $2 AND child_user_id = $1))
        AND approved = true
      `;
      
      const result = await pool.query(query, [userId1, userId2]);
      return result.rows.length > 0;
    } catch (error) {
      throw new Error(`Error checking family relationship: ${error.message}`);
    }
  }
  
  // Create family-friendly verse assignment
  static async createVerseAssignment(familyProfileId, assignedByUserId, verseId, dueDate = null) {
    try {
      // For simplicity, we'll store this in user_preferences for now
      // In a full implementation, this would be in a dedicated assignments table
      const query = `
        INSERT INTO user_preferences (user_id, theme)
        VALUES ($1, $2)
        ON CONFLICT (user_id) DO UPDATE
        SET theme = $2
        RETURNING *
      `;
      
      // Store assignment info in theme field as JSON for demo
      const assignmentInfo = JSON.stringify({
        familyProfileId,
        assignedByUserId,
        verseId,
        dueDate,
        assignedAt: new Date().toISOString()
      });
      
      const result = await pool.query(query, [assignedByUserId, assignmentInfo]);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Error creating verse assignment: ${error.message}`);
    }
  }
}

module.exports = Family;