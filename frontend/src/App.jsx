import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { useAuth } from './context/AuthContext';

// Layouts
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import ProfileSetup from './pages/ProfileSetup';
import EditProfile from './pages/EditProfile';
import NotFound from './pages/NotFound';

// Protected Route Component
const ProtectedRoute = ({ children, requireCompleteProfile = false }) => {
  const { isAuthenticated, loading, user } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Redirect to profile setup if profile is not complete and it's required for this route
  if (requireCompleteProfile && !user?.isProfileComplete && location.pathname !== '/profile/setup') {
    return <Navigate to="/profile/setup" state={{ from: location }} replace />;
  }

  // If profile is complete and user is trying to access setup page, redirect to home
  if (!requireComplete && user?.isProfileComplete && location.pathname === '/profile/setup') {
    return <Navigate to="/" replace />;
  }

  return children;
};

// Public Route Component
const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={
        <ProtectedRoute requireCompleteProfile={true}>
          <MainLayout>
            <Home />
          </MainLayout>
        </ProtectedRoute>
      } />
      
      <Route path="/login" element={
        <PublicRoute>
          <AuthLayout>
            <Login />
          </AuthLayout>
        </PublicRoute>
      } />
      
      <Route path="/register" element={
        <PublicRoute>
          <AuthLayout>
            <Register />
          </AuthLayout>
        </PublicRoute>
      } />
      
      <Route path="/profile/:id" element={
        <MainLayout>
          <Profile />
        </MainLayout>
      } />
      
      {/* Profile Setup Route */}
      <Route path="/profile/setup" element={
        <ProtectedRoute requireCompleteProfile={false}>
          <MainLayout>
            <ProfileSetup />
          </MainLayout>
        </ProtectedRoute>
      } />
      
      {/* Protected Routes */}
      <Route path="/edit-profile" element={
        <ProtectedRoute requireCompleteProfile={true}>
          <MainLayout>
            <EditProfile />
          </MainLayout>
        </ProtectedRoute>
      } />
      
      {/* 404 Route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
