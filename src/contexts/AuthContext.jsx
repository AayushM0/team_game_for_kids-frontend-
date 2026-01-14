import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import socketService from '../services/socket';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));

      // Connect to appropriate socket based on role
      const userData = JSON.parse(storedUser);
      if (userData.role === 'driver') {
        socketService.connectDriver(storedToken);
      } else if (userData.role === 'rider') {
        socketService.connectRider(storedToken);
      }
    }

    setLoading(false);
  }, []);

  // Send OTP
  const sendOTP = async (phone) => {
    try {
      const response = await authAPI.sendOTP(phone);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to send OTP',
      };
    }
  };

  // Check if user exists
  const checkUserExists = async (phone) => {
    try {
      const response = await authAPI.checkUserExists(phone);
      return response.data.exists;
    } catch (error) {
      console.error('Check user exists error:', error);
      return false;
    }
  };

  // Verify OTP for signup (with user details and vehicle info)
  const verifyOTP = async (phone, otp, role, name, userData = {}) => {
    try {
      const response = await authAPI.signup({
        phone,
        otp,
        role,
        name,
        email: userData.email,
        vehicle: userData.vehicle,
        city: userData.city,
      });
      const { token: newToken, user: newUser } = response.data;

      // Store in state
      setToken(newToken);
      setUser(newUser);

      // Store in localStorage
      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(newUser));

      // Connect to appropriate socket
      if (newUser.role === 'driver') {
        socketService.connectDriver(newToken);
      } else if (newUser.role === 'rider') {
        socketService.connectRider(newToken);
      }

      return { success: true, user: newUser };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || error.response?.data?.message || 'Failed to verify OTP',
      };
    }
  };

  // Verify OTP for login (existing user)
  const verifyLoginOTP = async (phone, otp) => {
    try {
      const response = await authAPI.login({ phone, otp });
      const { token: newToken, user: newUser } = response.data;

      // Store in state
      setToken(newToken);
      setUser(newUser);

      // Store in localStorage
      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(newUser));

      // Connect to appropriate socket
      if (newUser.role === 'driver') {
        socketService.connectDriver(newToken);
      } else if (newUser.role === 'rider') {
        socketService.connectRider(newToken);
      }

      return { success: true, user: newUser };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || error.response?.data?.message || 'Failed to login',
      };
    }
  };

  // Logout
  const logout = () => {
    // Clear state
    setUser(null);
    setToken(null);

    // Clear localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    // Disconnect sockets
    socketService.disconnectAll();
  };

  // Update user data
  const updateUser = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!user,
    sendOTP,
    checkUserExists,
    verifyOTP,
    verifyLoginOTP,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
