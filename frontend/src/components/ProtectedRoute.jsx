import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

/**
 * A component that renders children only if the user is authenticated.
 * If not authenticated, redirects to the login page.
 * 
 * @param {Object} props - Component props
 * @param {boolean} [props.requireAdmin=false] - Whether the route requires admin privileges
 * @param {React.ReactNode} [props.children] - Child elements to render when authenticated
 * @returns {JSX.Element} The protected route component
 */
const ProtectedRoute = ({ requireAdmin = false, children }) => {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  // Show loading spinner while checking auth status
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '60vh',
      }}>
        <LoadingSpinner size={60} />
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Redirect to home if admin access is required but user is not an admin
  if (requireAdmin && !user?.isAdmin) {
    return <Navigate to="/" replace />;
  }

  // Render children if authenticated (and admin if required)
  return children ? children : <Outlet />;
};

export default ProtectedRoute;
