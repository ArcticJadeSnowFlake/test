const path = require('path');
const fs = require('fs');

// @desc    Upload avatar
// @route   POST /api/upload
// @access  Private
exports.uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ 
        success: false, 
        error: 'Please upload a file' 
      });
    }

    // Construct the file URL
    const fileUrl = `/uploads/${req.file.filename}`;

    res.status(200).json({
      success: true,
      data: fileUrl,
      message: 'File uploaded successfully',
    });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ 
      success: false, 
      error: 'Server error during file upload' 
    });
  }
};

// @desc    Delete avatar
// @route   DELETE /api/upload/:filename
// @access  Private
exports.deleteAvatar = async (req, res, next) => {
  try {
    const { filename } = req.params;
    const filePath = path.join(__dirname, `../uploads/${filename}`);

    // Check if file exists
    if (fs.existsSync(filePath)) {
      // Delete file
      fs.unlink(filePath, (err) => {
        if (err) {
          console.error('Error deleting file:', err);
          return res.status(500).json({ 
            success: false, 
            error: 'Error deleting file' 
          });
        }
        res.status(200).json({
          success: true,
          data: {},
          message: 'File deleted successfully',
        });
      });
    } else {
      res.status(404).json({ 
        success: false, 
        error: 'File not found' 
      });
    }
  } catch (err) {
    console.error('Delete file error:', err);
    res.status(500).json({ 
      success: false, 
      error: 'Server error during file deletion' 
    });
  }
};
