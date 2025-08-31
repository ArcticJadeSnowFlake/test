// API Configuration
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Auth endpoints
export const AUTH_ENDPOINTS = {
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  ME: '/auth/me',
};

// Profile endpoints
export const PROFILE_ENDPOINTS = {
  GET_ALL: '/profile',
  GET_BY_ID: (id) => `/profile/${id}`,
  UPDATE: '/profile',
  DELETE: '/profile',
};

// Upload endpoints
export const UPLOAD_ENDPOINTS = {
  UPLOAD: '/upload',
  DELETE: (filename) => `/upload/${filename}`,
};

// Default avatar URL
export const DEFAULT_AVATAR = 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y';

// App settings
export const APP_CONFIG = {
  APP_NAME: 'Profile Site',
  TOKEN_KEY: 'profile-site-token',
  THEME_KEY: 'profile-site-theme',
  AVATAR_SIZE: 200, // Default avatar size in pixels
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_FILE_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
};
