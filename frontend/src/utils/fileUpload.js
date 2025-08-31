import { uploadApi } from './api';
import { APP_CONFIG } from './config';
import { toast } from 'react-toastify';

/**
 * Uploads a file to the server with progress tracking
 * @param {File} file - The file to upload
 * @param {Function} onProgress - Callback function to track upload progress (0-100)
 * @returns {Promise<string>} - The URL of the uploaded file
 */
export const uploadFile = async (file, onProgress) => {
  try {
    // Validate file type
    if (!APP_CONFIG.ALLOWED_FILE_TYPES.includes(file.type)) {
      throw new Error(
        `Invalid file type. Allowed types: ${APP_CONFIG.ALLOWED_FILE_TYPES.join(', ')}`
      );
    }

    // Validate file size
    if (file.size > APP_CONFIG.MAX_FILE_SIZE) {
      throw new Error(
        `File is too large. Maximum size is ${APP_CONFIG.MAX_FILE_SIZE / 1024 / 1024}MB`
      );
    }

    // Track upload progress
    const progressCallback = (progressEvent) => {
      if (progressEvent.lengthComputable && typeof onProgress === 'function') {
        const progress = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        onProgress(progress);
      }
    };

    // Upload the file
    const response = await uploadApi.uploadAvatar(file, progressCallback);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to upload file');
    }

    // Return the file URL
    return response.data.url;
  } catch (error) {
    console.error('File upload error:', error);
    toast.error(error.message || 'Failed to upload file');
    throw error;
  }
};

/**
 * Deletes a file from the server
 * @param {string} fileUrl - The URL of the file to delete
 * @returns {Promise<boolean>} - Whether the deletion was successful
 */
export const deleteFile = async (fileUrl) => {
  try {
    if (!fileUrl) return true; // No file to delete
    
    // Extract filename from URL
    const filename = fileUrl.split('/').pop();
    
    // Skip if it's the default avatar or an external URL
    if (fileUrl === APP_CONFIG.DEFAULT_AVATAR || !filename) {
      return true;
    }
    
    const response = await uploadApi.deleteFile(filename);
    return response.success;
  } catch (error) {
    console.error('File deletion error:', error);
    // Don't show error to user for failed deletions
    return false;
  }
};

/**
 * Validates a file before upload
 * @param {File} file - The file to validate
 * @returns {{isValid: boolean, error?: string}} - Validation result
 */
export const validateFile = (file) => {
  if (!file) {
    return { isValid: false, error: 'No file selected' };
  }

  if (!APP_CONFIG.ALLOWED_FILE_TYPES.includes(file.type)) {
    return {
      isValid: false,
      error: `Invalid file type. Allowed types: ${APP_CONFIG.ALLOWED_FILE_TYPES.join(', ')}`,
    };
  }

  if (file.size > APP_CONFIG.MAX_FILE_SIZE) {
    return {
      isValid: false,
      error: `File is too large. Maximum size is ${APP_CONFIG.MAX_FILE_SIZE / 1024 / 1024}MB`,
    };
  }

  return { isValid: true };
};
