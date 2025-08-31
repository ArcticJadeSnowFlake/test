const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const router = express.Router();

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
router.post('/register', async (req, res) => {
  try {
    console.log('Registration request received:', req.body);
    
    // 1. Validate required fields
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ 
        success: false, 
        error: 'Please provide name, email, and password',
        code: 'MISSING_FIELDS'
      });
    }

    // 2. Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Please provide a valid email address',
        code: 'INVALID_EMAIL'
      });
    }

    // 3. Validate password length
    if (password.length < 6) {
      return res.status(400).json({ 
        success: false, 
        error: 'Password must be at least 6 characters long',
        code: 'PASSWORD_TOO_SHORT'
      });
    }

    // 4. Check if user already exists
    try {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ 
          success: false, 
          error: 'User with this email already exists',
          code: 'USER_EXISTS'
        });
      }
    } catch (dbError) {
      console.error('Database error during user lookup:', dbError);
      return res.status(500).json({ 
        success: false, 
        error: 'Error checking user existence',
        code: 'DB_LOOKUP_ERROR',
        details: process.env.NODE_ENV === 'development' ? dbError.message : undefined
      });
    }

    // 5. Create new user
    let user;
    try {
      user = await User.create({
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password,
      });
      console.log('User created successfully:', { userId: user._id, email: user.email });
    } catch (createError) {
      console.error('Error creating user:', createError);
      
      // Handle validation errors
      if (createError.name === 'ValidationError') {
        const errors = Object.values(createError.errors).map(err => ({
          field: err.path,
          message: err.message
        }));
        
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          code: 'VALIDATION_ERROR',
          errors: errors
        });
      }
      
      return res.status(500).json({
        success: false,
        error: 'Error creating user account',
        code: 'USER_CREATION_ERROR',
        details: process.env.NODE_ENV === 'development' ? createError.message : undefined
      });
    }

    // 6. Generate JWT token
    let token;
    try {
      token = user.getSignedJwtToken();
    } catch (tokenError) {
      console.error('Error generating token:', tokenError);
      return res.status(500).json({
        success: false,
        error: 'Error generating authentication token',
        code: 'TOKEN_GENERATION_ERROR'
      });
    }

    // 7. Success response
    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        role: user.role
      }
    });
    
  } catch (err) {
    console.error('Unexpected error in registration:', err);
    res.status(500).json({ 
      success: false, 
      error: 'An unexpected error occurred',
      code: 'UNEXPECTED_ERROR',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate email & password
    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Please provide an email and password' });
    }

    // Check for user
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    // Create token
    const token = user.getSignedJwtToken();

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        role: user.role
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

module.exports = router;
