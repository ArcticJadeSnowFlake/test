import axios from 'axios';
import { API_BASE_URL } from './config';

const fileApi = {
  /**
   * Upload a file
   * @param {FormData} formData - FormData containing the file
   * @param {Function} onUploadProgress - Progress callback
   * @returns {Promise} - Response data
   */
  uploadFile: async (formData, onUploadProgress) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'x-auth-token': localStorage.getItem('token'),
        },
        onUploadProgress,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || 'Failed to upload file';
    }
  },

  /**
   * Delete a file
   * @param {string} filename - Name of the file to delete
   * @returns {Promise} - Response data
   */
  deleteFile: async (filename) => {
    try {
      const response = await axios.delete(`${API_BASE_URL}/upload/${filename}`, {
        headers: {
          'x-auth-token': localStorage.getItem('token'),
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || 'Failed to delete file';
    }
  },
};

export default fileApi;
