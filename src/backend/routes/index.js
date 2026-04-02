// src/backend/routes/index.js
// Main routes file for Templeman application
const express = require('express');
const { authenticate } = require('../middleware/auth');

// Import controllers
const authController = require('../controllers/authController');
const versesController = require('../controllers/versesController');
const achievementsController = require('../controllers/achievementsController');
const notificationsController = require('../controllers/notificationsController');
const churchController = require('../controllers/churchController');
const familyController = require('../controllers/familyController');

const router = express.Router();

// Public routes
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);

// Protected routes
router.get('/auth/me', authenticate, authController.getCurrentUser);

// Verse routes
router.get('/verses/:reference/:version?', authenticate, versesController.getVerse);
router.get('/progress', authenticate, versesController.getUserProgress);
router.get('/review/due', authenticate, versesController.getDueVerses);
router.post('/review', authenticate, versesController.recordReview);

// Achievement routes
router.get('/achievements', authenticate, achievementsController.getAllAchievements);
router.get('/achievements/user', authenticate, achievementsController.getUserAchievements);
router.post('/achievements/unlock', authenticate, achievementsController.unlockAchievement);

// Notification routes
router.get('/notifications', authenticate, notificationsController.getUserNotifications);
router.get('/notifications/unread', authenticate, notificationsController.getUnreadNotifications);
router.post('/notifications/read', authenticate, notificationsController.markAsRead);
router.post('/notifications/read-all', authenticate, notificationsController.markAllAsRead);

// Church routes
router.post('/churches', authenticate, churchController.createChurch);
router.get('/churches', authenticate, churchController.getAllChurches);
router.get('/churches/:id', authenticate, churchController.getChurchById);
router.post('/churches/join', authenticate, churchController.joinChurch);
router.post('/announcements', authenticate, churchController.createAnnouncement);

// Family routes
router.post('/family/profiles', authenticate, familyController.createFamilyProfile);
router.get('/family/profiles', authenticate, familyController.getFamilyProfiles);
router.post('/family/profiles/approve', authenticate, familyController.approveFamilyProfile);
router.get('/family/members', authenticate, familyController.getFamilyMembers);
router.post('/family/assign', authenticate, familyController.assignVerse);

module.exports = router;