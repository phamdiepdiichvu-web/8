// Authentication utilities for LuxBer Salon Management System
// Updated to work with SQL Server backend

import { authAPI as apiAuth } from './api';

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: string;
  avatar?: string;
  created_at?: string;
  last_login?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

// Get current user from localStorage
export const getCurrentUser = (): User | null => {
  try {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  } catch (error) {
    console.error('Error parsing user from localStorage:', error);
    return null;
  }
};

// Check if user is authenticated
export const isAuthenticated = (): boolean => {
  const token = localStorage.getItem('accessToken');
  const user = getCurrentUser();
  return !!(token && user);
};

// Login function
export const login = async (credentials: LoginCredentials): Promise<{ success: boolean; user?: User; message?: string }> => {
  try {
    const response = await apiAuth.login(credentials.email, credentials.password);
    
    if (response.success) {
      return {
        success: true,
        user: response.data.user,
      };
    } else {
      return {
        success: false,
        message: response.message || 'Login failed',
      };
    }
  } catch (error) {
    console.error('Login error:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Login failed',
    };
  }
};

// Register function
export const register = async (userData: RegisterData): Promise<{ success: boolean; user?: User; message?: string }> => {
  try {
    const response = await apiAuth.register(userData);
    
    if (response.success) {
      return {
        success: true,
        user: response.data.user,
      };
    } else {
      return {
        success: false,
        message: response.message || 'Registration failed',
      };
    }
  } catch (error) {
    console.error('Registration error:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Registration failed',
    };
  }
};

// Logout function
export const logout = async (): Promise<void> => {
  try {
    await apiAuth.logout();
  } catch (error) {
    console.error('Logout error:', error);
  }
  
  // Clear local storage regardless of API call success
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
  
  // Redirect to login page
  window.location.href = '/';
};

// Update user profile
export const updateProfile = async (userData: { name: string; phone?: string }): Promise<{ success: boolean; user?: User; message?: string }> => {
  try {
    const response = await apiAuth.updateProfile(userData);
    
    if (response.success) {
      // Update user in localStorage
      localStorage.setItem('user', JSON.stringify(response.data.user));
      
      return {
        success: true,
        user: response.data.user,
      };
    } else {
      return {
        success: false,
        message: response.message || 'Profile update failed',
      };
    }
  } catch (error) {
    console.error('Profile update error:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Profile update failed',
    };
  }
};

// Change password
export const changePassword = async (currentPassword: string, newPassword: string): Promise<{ success: boolean; message?: string }> => {
  try {
    const response = await apiAuth.changePassword(currentPassword, newPassword);
    
    return {
      success: response.success,
      message: response.message,
    };
  } catch (error) {
    console.error('Change password error:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Password change failed',
    };
  }
};

// Forgot password
export const forgotPassword = async (email: string): Promise<{ success: boolean; message?: string }> => {
  try {
    const response = await apiAuth.forgotPassword(email);
    
    return {
      success: response.success,
      message: response.message,
    };
  } catch (error) {
    console.error('Forgot password error:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Password reset request failed',
    };
  }
};

// Refresh user data from server
export const refreshUserData = async (): Promise<User | null> => {
  try {
    const response = await apiAuth.getCurrentUser();
    
    if (response.success) {
      localStorage.setItem('user', JSON.stringify(response.data.user));
      return response.data.user;
    }
  } catch (error) {
    console.error('Refresh user data error:', error);
    // If refresh fails, user might need to login again
    logout();
  }
  
  return null;
};

// Check if user has specific role
export const hasRole = (role: string): boolean => {
  const user = getCurrentUser();
  return user?.role === role;
};

// Check if user is admin
export const isAdmin = (): boolean => {
  return hasRole('admin');
};

// Get user's display name
export const getUserDisplayName = (): string => {
  const user = getCurrentUser();
  return user?.name || user?.email || 'User';
};

// Get user's initials for avatar
export const getUserInitials = (): string => {
  const user = getCurrentUser();
  if (!user?.name) return 'U';
  
  const names = user.name.split(' ');
  if (names.length >= 2) {
    return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
  }
  return user.name[0].toUpperCase();
};

// Validate token expiration (basic check)
export const isTokenExpired = (): boolean => {
  const token = localStorage.getItem('accessToken');
  if (!token) return true;
  
  try {
    // Basic JWT decode to check expiration
    const payload = JSON.parse(atob(token.split('.')[1]));
    const currentTime = Date.now() / 1000;
    return payload.exp < currentTime;
  } catch (error) {
    console.error('Token validation error:', error);
    return true;
  }
};

// Auto-refresh token if needed
export const ensureValidToken = async (): Promise<boolean> => {
  if (!isAuthenticated()) return false;
  
  if (isTokenExpired()) {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) {
        logout();
        return false;
      }
      
      // The API layer will handle token refresh automatically
      await apiAuth.getCurrentUser();
      return true;
    } catch (error) {
      console.error('Token refresh failed:', error);
      logout();
      return false;
    }
  }
  
  return true;
};

// Export authAPI for compatibility
export const authAPI = apiAuth;

// Token manager object for compatibility
export const tokenManager = {
  getCurrentUser,
  isAuthenticated,
  login,
  register,
  logout,
  updateProfile,
  changePassword,
  forgotPassword,
  refreshUserData,
  hasRole,
  isAdmin,
  getUserDisplayName,
  getUserInitials,
  isTokenExpired,
  ensureValidToken,
};

// Export all functions as default
export default {
  getCurrentUser,
  isAuthenticated,
  login,
  register,
  logout,
  updateProfile,
  changePassword,
  forgotPassword,
  refreshUserData,
  hasRole,
  isAdmin,
  getUserDisplayName,
  getUserInitials,
  isTokenExpired,
  ensureValidToken,
  tokenManager,
  authAPI,
};