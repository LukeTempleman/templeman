// src/backend/controllers/familyController.js
// Family controller for Templeman application
const Family = require('../models/Family');
const User = require('../models/User');

// Create family profile
const createFamilyProfile = async (req, res) => {
  try {
    const parentUserId = req.user.id;
    const { childUserId } = req.body;
    
    // Validate that child user exists and is marked as child account
    const childUser = await User.findById(childUserId);
    if (!childUser) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Child user not found'
      });
    }
    
    if (!childUser.is_family_child) {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'User is not a child account'
      });
    }
    
    // Check if family profile already exists
    const existingProfiles = await Family.getFamilyProfiles(parentUserId);
    const existingProfile = existingProfiles.find(
      profile => profile.child_user_id === childUserId
    );
    
    if (existingProfile) {
      return res.status(400).json({
        error: 'Already exists',
        message: 'Family profile already exists for this child'
      });
    }
    
    const familyProfile = await Family.createFamilyProfile(parentUserId, childUserId);
    
    res.status(201).json({
      success: true,
      message: 'Family profile created successfully. Waiting for approval.',
      familyProfile: familyProfile
    });
  } catch (error) {
    console.error('Create family profile error:', error);
    res.status(500).json({
      error: 'Failed to create family profile',
      message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred while creating family profile'
    });
  }
};

// Get family profiles
const getFamilyProfiles = async (req, res) => {
  try {
    const userId = req.user.id;
    const familyProfiles = await Family.getFamilyProfiles(userId);
    
    res.status(200).json({
      success: true,
      familyProfiles: familyProfiles
    });
  } catch (error) {
    console.error('Get family profiles error:', error);
    res.status(500).json({
      error: 'Failed to get family profiles',
      message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred while fetching family profiles'
    });
  }
};

// Approve family profile
const approveFamilyProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { profileId } = req.body;
    
    const familyProfile = await Family.approveFamilyProfile(profileId, userId);
    
    res.status(200).json({
      success: true,
      message: 'Family profile approved',
      familyProfile: familyProfile
    });
  } catch (error) {
    console.error('Approve family profile error:', error);
    
    if (error.message.includes('not found')) {
      res.status(404).json({
        error: 'Not found',
        message: 'Family profile not found or you are not authorized to approve it'
      });
    } else {
      res.status(500).json({
        error: 'Failed to approve family profile',
        message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred while approving family profile'
      });
    }
  }
};

// Get approved family members
const getFamilyMembers = async (req, res) => {
  try {
    const userId = req.user.id;
    const familyMembers = await Family.getApprovedFamilyMembers(userId);
    
    res.status(200).json({
      success: true,
      familyMembers: familyMembers
    });
  } catch (error) {
    console.error('Get family members error:', error);
    res.status(500).json({
      error: 'Failed to get family members',
      message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred while fetching family members'
    });
  }
};

// Assign verse to family member
const assignVerse = async (req, res) => {
  try {
    const userId = req.user.id;
    const { familyMemberId, verseId, dueDate } = req.body;
    
    // Check if users are family members
    const areFamily = await Family.areFamilyMembers(userId, familyMemberId);
    if (!areFamily) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You can only assign verses to family members'
      });
    }
    
    // Create verse assignment
    const assignment = await Family.createVerseAssignment(null, familyMemberId, verseId, dueDate);
    
    res.status(200).json({
      success: true,
      message: 'Verse assigned successfully',
      assignment: assignment
    });
  } catch (error) {
    console.error('Assign verse error:', error);
    res.status(500).json({
      error: 'Failed to assign verse',
      message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred while assigning verse'
    });
  }
};

module.exports = {
  createFamilyProfile,
  getFamilyProfiles,
  approveFamilyProfile,
  getFamilyMembers,
  assignVerse
};