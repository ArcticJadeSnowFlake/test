const express = require('express');
const { protect } = require('../middleware/auth');
const User = require('../models/User');
const router = express.Router();

// @desc    Get all profiles
// @route   GET /api/profile
// @access  Public
router.get('/', async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// @desc    Check if current user's profile is complete
// @route   GET /api/profile/check-completion
// @access  Private
router.get('/check-completion', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('isProfileComplete');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      isProfileComplete: user.isProfileComplete
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// @desc    Get single profile by ID
// @route   GET /api/profile/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    console.error(err);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// @desc    Update profile
// @route   PUT /api/profile
// @access  Private
router.put('/', protect, async (req, res) => {
  try {
    const { name, bio, location, website } = req.body;
    
    // First get the current user to check current values
    const currentUser = await User.findById(req.user.id);
    if (!currentUser) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Update user data
    const updatedFields = {
      name: name || currentUser.name,
      bio: bio !== undefined ? bio : currentUser.bio,
      location: location !== undefined ? location : currentUser.location,
      website: website !== undefined ? website : currentUser.website,
    };

    if (req.body.avatar) {
      updatedFields.avatar = req.body.avatar;
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updatedFields },
      { new: true, runValidators: true }
    ).select('-password');

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// @desc    Delete profile
// @route   DELETE /api/profile
// @access  Private
router.delete('/', protect, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.user.id);
    
    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

module.exports = router;
