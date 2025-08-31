import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const AuthContext = createContext();

const API_URL = 'http://localhost:5000/api';
const AUTH_URL = `${API_URL}/auth`;
const PROFILE_URL = `${API_URL}/profile`;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Set auth token header and get user on initial load
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      loadUser();
    } else {
      setLoading(false);
    }
    // eslint-disable-next-line
  }, [token]);

  // Load user from API
  const loadUser = async () => {
    try {
      const [userRes, profileRes] = await Promise.all([
        axios.get(`${AUTH_URL}/me`),
        axios.get(`${PROFILE_URL}/check-completion`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);
      
      setUser({
        ...userRes.data.data,
        isProfileComplete: profileRes.data.isProfileComplete
      });
    } catch (err) {
      console.error('Error loading user', err);
      logout();
    } finally {
      setLoading(false);
    }
  };

  // Register user
  const register = async (formData) => {
    try {
      const res = await axios.post(`${AUTH_URL}/register`, formData);
      const { token, user } = res.data;
      
      localStorage.setItem('token', token);
      setToken(token);
      setUser({
        ...user,
        isProfileComplete: false // New users need to complete their profile
      });
      
      toast.success('Registration successful! Please complete your profile.');
      
      // Redirect to profile setup after registration
      navigate('/profile/setup');
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Registration failed';
      toast.error(errorMessage);
      throw err;
    }
  };

  // Login user
  const login = async (formData) => {
    try {
      const [loginRes, profileRes] = await Promise.all([
        axios.post(`${AUTH_URL}/login`, formData),
        axios.get(`${PROFILE_URL}/check-completion`, {
          headers: { 
            Authorization: `Bearer ${loginRes?.data?.token || ''}` 
          }
        })
      ]);
      
      const { token, user } = loginRes.data;
      
      localStorage.setItem('token', token);
      setToken(token);
      setUser({
        ...user,
        isProfileComplete: profileRes.data.isProfileComplete
      });
      
      toast.success('Login successful!');
      
      // Redirect to profile setup if not complete, otherwise to home
      if (!profileRes.data.isProfileComplete) {
        navigate('/profile/setup');
      } else {
        navigate('/');
      }
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Login failed';
      toast.error(errorMessage);
      throw err;
    }
  };

  // Logout user
  const logout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
    setToken(null);
    navigate('/login');
    toast.success('You have been logged out');
  };

  // Update user data in context
  const updateUser = (userData) => {
    setUser(prevUser => ({
      ...prevUser,
      ...userData
    }));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!user,
        register,
        login,
        logout,
        loadUser,
        updateUser,
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
