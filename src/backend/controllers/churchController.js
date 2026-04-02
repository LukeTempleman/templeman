// src/backend/controllers/churchController.js
// Church controller for Templeman application
const Church = require('../models/Church');

// Create a new church
const createChurch = async (req, res) => {
  try {
    const userId = req.user.id;
    const churchData = req.body;
    
    // Validate input
    if (!churchData.name || churchData.name.trim().length === 0) {
      return res.status(400).json({
        error: 'Validation failed',
        message: 'Church name is required'
      });
    }
    
    const church = await Church.create(churchData, userId);
    
    // Automatically add creator as admin
    await Church.addMember(church.id, userId, 'admin');
    
    res.status(201).json({
      success: true,
      message: 'Church created successfully',
      church: church
    });
  } catch (error) {
    console.error('Create church error:', error);
    res.status(500).json({
      error: 'Failed to create church',
      message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred while creating church'
    });
  }
};

// Get all churches
const getAllChurches = async (req, res) => {
  try {
    const churches = await Church.getAllWithMemberCount();
    
    res.status(200).json({
      success: true,
      churches: churches
    });
  } catch (error) {
    console.error('Get churches error:', error);
    res.status(500).json({
      error: 'Failed to get churches',
      message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred while fetching churches'
    });
  }
};

// Get church by ID
const getChurchById = async (req, res) => {
  try {
    const { id } = req.params;
    const church = await Church.getById(id);
    
    if (!church) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Church not found'
      });
    }
    
    // Get additional data
    const members = await Church.getMembers(id);
    const announcements = await Church.getAnnouncements(id);
    
    res.status(200).json({
      success: true,
      church: {
        ...church,
        members: members,
        announcements: announcements
      }
    });
  } catch (error) {
    console.error('Get church error:', error);
    res.status(500).json({
      error: 'Failed to get church',
      message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred while fetching church'
    });
  }
};

// Join a church
const joinChurch = async (req, res) => {
  try {
    const userId = req.user.id;
    const { churchId } = req.body;
    
    // Check if already member
    const isMember = await Church.isMember(churchId, userId);
    if (isMember) {
      return res.status(400).json({
        error: 'Already member',
        message: 'You are already a member of this church'
      });
    }
    
    const membership = await Church.addMember(churchId, userId);
    
    res.status(200).json({
      success: true,
      message: 'Joined church successfully',
      membership: membership
    });
  } catch (error) {
    console.error('Join church error:', error);
    res.status(500).json({
      error: 'Failed to join church',
      message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred while joining church'
    });
  }
};

// Create announcement
const createAnnouncement = async (req, res) => {
  try {
    const userId = req.user.id;
    const { churchId, title, content, pinned } = req.body;
    
    // Validate input
    if (!title || title.trim().length === 0) {
      return res.status(400).json({
        error: 'Validation failed',
        message: 'Announcement title is required'
      });
    }
    
    // Check if user is admin of church
    const members = await Church.getMembers(churchId);
    const userMembership = members.find(member => member.id === userId);
    
    if (!userMembership || userMembership.role !== 'admin') {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'Only church admins can create announcements'
      });
    }
    
    const announcement = await Church.createAnnouncement(churchId, userId, title, content, pinned);
    
    res.status(201).json({
      success: true,
      message: 'Announcement created successfully',
      announcement: announcement
    });
  } catch (error) {
    console.error('Create announcement error:', error);
    res.status(500).json({
      error: 'Failed to create announcement',
      message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred while creating announcement'
    });
  }
};

module.exports = {
  createChurch,
  getAllChurches,
  getChurchById,
  joinChurch,
  createAnnouncement
};