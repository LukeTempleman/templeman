// src/backend/controllers/authController.js
// Authentication controller for Templeman application
const User = require('../models/User');
const { generateToken } = require('../utils/jwt');
const { registerSchema, loginSchema } = require('../utils/validation');

// Register a new user
const register = async (req, res) => {
  try {
    // Validate input
    const validationResult = registerSchema.safeParse(req.body);
    
    if (!validationResult.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: validationResult.error.flatten()
      });
    }
    
    const { username, email, password, firstName, lastName } = validationResult.data;
    
    // Check if user already exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(409).json({
        error: 'Registration failed',
        message: 'A user with this email already exists'
      });
    }
    
    // Create user
    const user = await User.create({
      username,
      email,
      password,
      firstName,
      lastName
    });
    
    // Generate JWT token
    const token = generateToken({ userId: user.id });
    
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        xpPoints: user.xp_points,
        level: user.level
      },
      token
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      error: 'Registration failed',
      message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred during registration'
    });
  }
};

// Login user
const login = async (req, res) => {
  try {
    // Validate input
    const validationResult = loginSchema.safeParse(req.body);
    
    if (!validationResult.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: validationResult.error.flatten()
      });
    }
    
    const { email, password } = validationResult.data;
    
    // Check if user exists
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({
        error: 'Login failed',
        message: 'Invalid email or password'
      });
    }
    
    // Validate password
    const isValidPassword = await User.validatePassword(email, password);
    if (!isValidPassword) {
      return res.status(401).json({
        error: 'Login failed',
        message: 'Invalid email or password'
      });
    }
    
    // Generate JWT token
    const token = generateToken({ userId: user.id });
    
    res.status(200).json({
      success: true,
      message: 'Login successful',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        xpPoints: user.xp_points,
        level: user.level,
        profilePictureUrl: user.profile_picture_url
      },
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      error: 'Login failed',
      message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred during login'
    });
  }
};

// Get current user profile
const getCurrentUser = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      user: req.user
    });
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({
      error: 'Failed to get user profile',
      message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred while fetching user profile'
    });
  }
};

module.exports = {
  register,
  login,
  getCurrentUser
};