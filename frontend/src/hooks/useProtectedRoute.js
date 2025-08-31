import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Custom hook to protect routes that require authentication
 * @param {boolean} [requireAdmin=false] - Whether the route requires admin privileges
 * @returns {Object} Object containing the current user and loading state
 */
const useProtectedRoute = (requireAdmin = false) => {
  const { user, loading, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!loading) {
      // Redirect to login if not authenticated
      if (!isAuthenticated) {
        // Store the current location to redirect back after login
        navigate('/login', { 
          state: { from: location },
          replace: true 
        });
      } 
      // Redirect to home if admin access is required but user is not an admin
      else if (requireAdmin && !user?.isAdmin) {
        navigate('/', { replace: true });
      }
    }
  }, [user, loading, isAuthenticated, requireAdmin, navigate, location]);

  return { user, loading };
};

export default useProtectedRoute;
