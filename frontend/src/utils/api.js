import axios from 'axios';
import { API_BASE_URL, AUTH_ENDPOINTS, PROFILE_ENDPOINTS, UPLOAD_ENDPOINTS } from './config';

// Create axios instance with base URL
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to add the auth token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle common errors
api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    // Handle common errors (e.g., 401 Unauthorized)
    if (error.response) {
      // Token expired or invalid
      if (error.response.status === 401) {
        // Clear auth data and redirect to login
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      
      // Return error response data if available
      return Promise.reject(
        error.response.data || { message: 'An error occurred' }
      );
    } else if (error.request) {
      // The request was made but no response was received
      return Promise.reject({ message: 'No response from server' });
    } else {
      // Something happened in setting up the request
      return Promise.reject({ message: error.message });
    }
  }
);

// Auth API
export const authApi = {
  login: (credentials) => api.post(AUTH_ENDPOINTS.LOGIN, credentials),
  register: (userData) => api.post(AUTH_ENDPOINTS.REGISTER, userData),
  getMe: () => api.get(AUTH_ENDPOINTS.ME),
};

// Profile API
export const profileApi = {
  getAll: () => api.get(PROFILE_ENDPOINTS.GET_ALL),
  getById: (id) => api.get(PROFILE_ENDPOINTS.GET_BY_ID(id)),
  update: (data) => api.put(PROFILE_ENDPOINTS.UPDATE, data),
  delete: () => api.delete(PROFILE_ENDPOINTS.DELETE),
};

// File Upload API
export const uploadApi = {
  /**
   * Upload an avatar file
   * @param {File} file - The file to upload
   * @param {Function} onUploadProgress - Progress callback
   * @returns {Promise} - Response data
   */
  uploadAvatar: (file, onUploadProgress) => {
    const formData = new FormData();
    formData.append('avatar', file);
    
    return api.post(UPLOAD_ENDPOINTS.UPLOAD, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress,
    });
  },
  
  /**
   * Delete an uploaded file
   * @param {string} filename - The filename to delete
   * @returns {Promise} - Response data
   */
  deleteFile: (filename) => {
    return api.delete(UPLOAD_ENDPOINTS.DELETE(filename));
  },
};

export default api;
