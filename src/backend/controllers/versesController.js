// src/backend/controllers/versesController.js
// Verses controller for Templeman application
const Verse = require('../models/Verse');
const VerseProgress = require('../models/VerseProgress');
const { verseReferenceSchema } = require('../utils/validation');
const axios = require('axios');

// Mock YouVersion API integration - to be replaced with real implementation
const fetchFromYouVersionAPI = async (reference, version) => {
  // In a real implementation, this would call the actual YouVersion API
  // For now, we'll create mock data
  
  // Parse reference for book, chapter, verse
  const parts = reference.split(' ');
  const book = parts.slice(0, -1).join(' ');
  const referenceNumbers = parts[parts.length - 1]; // e.g., "3:16"
  const [chapter, verseStart] = referenceNumbers.split(':').map(Number);
  
  return {
    versionId: version,
    book: book,
    chapter: chapter,
    verseStart: verseStart,
    verseEnd: null,
    content: `Mock content for ${reference} in ${version}. This is where the actual scripture text would appear from YouVersion API.`,
    youversionUrl: `https://www.bibleref.com/${book.replace(/\s+/g, '-')}/${chapter}/${verseStart}`,
    reference: reference
  };
};

// Get a specific verse
const getVerse = async (req, res) => {
  try {
    // Validate input
    const validationResult = verseReferenceSchema.safeParse(req.params);
    
    if (!validationResult.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: validationResult.error.flatten()
      });
    }
    
    const { reference, version } = validationResult.data;
    
    // First try to get from database
    let verse = await Verse.getByReference(reference, version);
    
    // If not found, fetch from YouVersion API and save
    if (!verse) {
      const verseData = await fetchFromYouVersionAPI(reference, version);
      verse = await Verse.createOrGet(verseData);
    }
    
    res.status(200).json({
      success: true,
      verse: verse
    });
  } catch (error) {
    console.error('Get verse error:', error);
    res.status(500).json({
      error: 'Failed to get verse',
      message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred while fetching verse'
    });
  }
};

// Get user's verse progress
const getUserProgress = async (req, res) => {
  try {
    const userId = req.user.id;
    const progress = await VerseProgress.getByUserId(userId);
    
    res.status(200).json({
      success: true,
      progress: progress
    });
  } catch (error) {
    console.error('Get user progress error:', error);
    res.status(500).json({
      error: 'Failed to get progress',
      message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred while fetching progress'
    });
  }
};

// Get verses due for review
const getDueVerses = async (req, res) => {
  try {
    const userId = req.user.id;
    const dueVerses = await VerseProgress.getDueForReview(userId);
    
    res.status(200).json({
      success: true,
      dueVerses: dueVerses
    });
  } catch (error) {
    console.error('Get due verses error:', error);
    res.status(500).json({
      error: 'Failed to get due verses',
      message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred while fetching due verses'
    });
  }
};

// Record a review session
const recordReview = async (req, res) => {
  try {
    const userId = req.user.id;
    const { verseId, correct } = req.body;
    
    // Update mastery level
    const updatedProgress = await VerseProgress.updateMastery(userId, verseId, correct);
    
    // Award XP for correct answers (simplified system)
    let xpAwarded = 0;
    if (correct) {
      xpAwarded = updatedProgress.mastery_level === 3 ? 50 : 20; // Bonus for mastering
    }
    
    res.status(200).json({
      success: true,
      message: correct ? 'Correct! Verse mastery updated.' : 'Incorrect. Keep practicing!',
      progress: updatedProgress,
      xpAwarded: xpAwarded
    });
  } catch (error) {
    console.error('Record review error:', error);
    res.status(500).json({
      error: 'Failed to record review',
      message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred while recording review'
    });
  }
};

module.exports = {
  getVerse,
  getUserProgress,
  getDueVerses,
  recordReview
};