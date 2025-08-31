import { useState } from 'react';
import { toast } from 'react-toastify';
import { uploadApi } from '../utils/api';

const useFileUpload = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [error, setError] = useState(null);

  const uploadFile = async (file) => {
    // Reset state
    setError(null);
    setProgress(0);
    setIsUploading(true);

    try {
      // Validate file
      if (!file) {
        throw new Error('Please select a file');
      }

      // Check file size (5MB max)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        throw new Error('File size must be less than 5MB');
      }

      // Check file type
      const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        throw new Error('Only JPEG, PNG, GIF, and WebP images are allowed');
      }

      // Create form data
      const formData = new FormData();
      formData.append('avatar', file);

      // Upload file
      const response = await uploadApi.uploadAvatar(formData, (progressEvent) => {
        const progress = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        setProgress(progress);
      });

      setUploadedFile(response.data);
      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.error || err.message || 'Upload failed';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setIsUploading(false);
    }
  };

  const reset = () => {
    setUploadedFile(null);
    setError(null);
    setProgress(0);
  };

  return {
    uploadFile,
    isUploading,
    progress,
    uploadedFile,
    error,
    reset,
  };
};

export default useFileUpload;
