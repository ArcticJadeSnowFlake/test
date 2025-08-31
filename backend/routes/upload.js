const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { uploadAvatar, handleUploadErrors } = require('../utils/fileUpload');
const { 
  uploadAvatar: uploadAvatarCtrl, 
  deleteAvatar 
} = require('../controllers/uploadController');

// @route   POST /api/upload
// @desc    Upload avatar
// @access  Private
router.post(
  '/', 
  protect, 
  uploadAvatar, 
  handleUploadErrors, 
  uploadAvatarCtrl
);

// @route   DELETE /api/upload/:filename
// @desc    Delete avatar
// @access  Private
router.delete('/:filename', protect, deleteAvatar);

module.exports = router;
