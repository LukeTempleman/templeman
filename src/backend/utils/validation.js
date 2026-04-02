// src/backend/utils/validation.js
// Validation schemas for Templeman application
const { z } = require('zod');

// User registration validation
const registerSchema = z.object({
  username: z.string().min(3).max(30),
  email: z.string().email(),
  password: z.string().min(6),
  firstName: z.string().min(1).max(50),
  lastName: z.string().min(1).max(50)
});

// User login validation
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

// Verse reference validation
const verseReferenceSchema = z.object({
  reference: z.string().regex(/^[A-Za-z0-9\s:.-]+$/, 'Invalid verse reference format'),
  version: z.string().default('KJV')
});

// Game session validation
const gameSessionSchema = z.object({
  verseId: z.number().int().positive(),
  gameMode: z.enum(['fill_blank', 'multiple_choice', 'word_blitz', 'lightning_round', 'passage_recall', 'verse_hunt', 'memory_match', 'voice_recall']),
  score: z.number().int().nonnegative().default(0),
  durationSeconds: z.number().int().nonnegative().default(0),
  completed: z.boolean().default(false)
});

// Review validation
const reviewSchema = z.object({
  verseId: z.number().int().positive(),
  correct: z.boolean()
});

module.exports = {
  registerSchema,
  loginSchema,
  verseReferenceSchema,
  gameSessionSchema,
  reviewSchema
};