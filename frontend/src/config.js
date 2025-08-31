const config = {
  // API endpoints
  api: {
    baseUrl: 'http://localhost:5000/api',
    auth: {
      login: '/auth/login',
      register: '/auth/register',
      me: '/auth/me',
    },
    profile: {
      base: '/profile',
      getById: (id) => `/profile/${id}`,
      update: '/profile',
    },
    upload: '/upload',
  },
  
  // Default avatar URL
  defaultAvatar: 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y',
  
  // App settings
  app: {
    name: 'Profile Site',
    description: 'A platform to create and share user profiles',
  },
  
  // Pagination
  pagination: {
    itemsPerPage: 9,
  },
};

export default config;
