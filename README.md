# Profile Site

A full-stack web application where users can register, create profiles, and view other user profiles. Built with the MERN stack (MongoDB, Express.js, React, Node.js).

## Features

- User authentication (register, login, logout)
- User profile management
- Profile viewing with card-based layout
- Responsive design
- Image upload for profile pictures
- Modern UI with Material-UI

## Prerequisites

- Node.js (v14 or later)
- npm or yarn
- MongoDB (local or Atlas)

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the backend directory with the following variables:
   ```
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/profile-site
   JWT_SECRET=your_jwt_secret_key_here
   JWT_EXPIRE=30d
   ```

4. Start the backend server:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
profile-site/
├── backend/               # Backend server
│   ├── config/           # Configuration files
│   ├── controllers/      # Route controllers
│   ├── middleware/       # Custom middleware
│   ├── models/           # Database models
│   ├── routes/           # API routes
│   ├── utils/            # Utility functions
│   ├── .env              # Environment variables
│   ├── server.js         # Express server entry point
│   └── package.json      # Backend dependencies
│
└── frontend/             # Frontend React app
    ├── public/           # Static files
    ├── src/              # Source files
    │   ├── components/   # Reusable components
    │   ├── context/      # React context providers
    │   ├── pages/        # Page components
    │   ├── utils/        # Utility functions
    │   ├── App.jsx       # Main App component
    │   ├── index.jsx     # Entry point
    │   └── theme.js      # MUI theme configuration
    └── package.json      # Frontend dependencies
```

## Available Scripts

### Backend

- `npm run dev` - Start the development server with nodemon
- `npm start` - Start the production server
- `npm test` - Run tests

### Frontend

- `npm start` - Start the development server
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from create-react-app

## Environment Variables

### Backend

- `PORT` - Port to run the server on (default: 5000)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT token generation
- `JWT_EXPIRE` - JWT token expiration time

## Deployment

### Backend

1. Set `NODE_ENV=production` in your environment variables
2. Build the frontend and serve it from the backend:
   ```bash
   cd frontend
   npm run build
   ```
3. Configure your web server (Nginx, Apache) to proxy requests to your Node.js server

### Frontend

1. Update the API base URL in `src/config.js` to point to your production backend
2. Build for production:
   ```bash
   npm run build
   ```
3. Deploy the contents of the `build` directory to your hosting provider

## Contributing

1. Fork the repository
2. Create a new branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [Create React App](https://create-react-app.dev/)
- [Material-UI](https://mui.com/)
- [Express.js](https://expressjs.com/)
- [MongoDB](https://www.mongodb.com/)
