import api, { setTokens, setUserData, clearTokens, getUserData, getAccessToken } from './api';
import { API_ENDPOINTS } from '@/constants/api';

// Types for API requests and responses
export interface User {
  id: number;
  username: string;
  email: string;
  name?: string;
  first_name?: string;
  last_name?: string;
  phone_number?: string;
  national_id?: string;
  role: string;
  verified: boolean;
  trust_score: number;
}

export interface SignInRequest {
  username?: string;
  email?: string;
  phone?: string;
  password: string;
}

export interface SignInResponse {
  success: boolean;
  message?: string;
  data?: {
    access: string;
    refresh: string;
    user: User;
  };
}

export interface SignUpRequest {
  fullName: string;
  email: string;
  phone: string;
  nationalId: string;
  password: string;
}

export interface SignUpResponse {
  success: boolean;
  message?: string;
  data?: {
    access: string;
    refresh: string;
    user: User;
  };
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}

/**
 * Sign in user with username/email/phone and password
 * @param credentials - User credentials (username/email/phone and password)
 * @returns Promise with sign in response
 */
export const signIn = async (credentials: SignInRequest): Promise<SignInResponse> => {
  try {
    const response = await api.post<SignInResponse>(API_ENDPOINTS.AUTH.SIGNIN, credentials);
    
    // Save tokens and user data on successful login
    if (response.data.success && response.data.data) {
      await setTokens(response.data.data.access, response.data.data.refresh);
      await setUserData(response.data.data.user);
    }
    
    return response.data;
  } catch (error: any) {
    const apiError: ApiError = {
      message: error.response?.data?.message || error.message || 'Sign in failed',
      errors: error.response?.data?.errors,
    };
    throw apiError;
  }
};

/**
 * Sign up new user
 * @param userData - User registration data
 * @returns Promise with sign up response
 */
export const signUp = async (userData: SignUpRequest): Promise<SignUpResponse> => {
  try {
    const response = await api.post<SignUpResponse>(API_ENDPOINTS.AUTH.SIGNUP, userData);
    
    // Save tokens and user data on successful registration
    if (response.data.success && response.data.data) {
      await setTokens(response.data.data.access, response.data.data.refresh);
      await setUserData(response.data.data.user);
    }
    
    return response.data;
  } catch (error: any) {
    const apiError: ApiError = {
      message: error.response?.data?.message || error.message || 'Sign up failed',
      errors: error.response?.data?.errors,
    };
    throw apiError;
  }
};

/**
 * Forgot password request
 * @param emailOrPhone - User's email or phone number
 * @returns Promise with response
 */
export const forgotPassword = async (emailOrPhone: string): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await api.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, { emailOrPhone });
    return response.data;
  } catch (error: any) {
    const apiError: ApiError = {
      message: error.response?.data?.message || error.message || 'Request failed',
    };
    throw apiError;
  }
};

/**
 * Sign out user - clear all stored data
 */
export const signOut = async (): Promise<void> => {
  try {
    console.log('Clearing authentication tokens...');
    await clearTokens();
    console.log('Tokens cleared successfully');
    
    // Verify tokens are cleared
    const token = await getAccessToken();
    const userData = await getUserData();
    
    if (token || userData) {
      console.warn('Warning: Some data may not have been cleared');
    } else {
      console.log('All authentication data cleared');
    }
  } catch (error) {
    console.error('Error during sign out:', error);
    throw error;
  }
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = async (): Promise<boolean> => {
  const userData = await getUserData();
  return userData !== null;
};

/**
 * Get current user data from storage
 */
export const getCurrentUser = async (): Promise<User | null> => {
  return await getUserData();
};

/**
 * Get user profile from API
 */
export const getProfile = async (): Promise<User> => {
  try {
    const response = await api.get(API_ENDPOINTS.USER.ME);
    const userData = response.data;
    
    // Update stored user data with fresh data from API (includes national_id)
    await setUserData(userData);
    
    return userData;
  } catch (error: any) {
    const apiError: ApiError = {
      message: error.response?.data?.message || error.message || 'Failed to get profile',
    };
    throw apiError;
  }
};

/**
 * Update user profile
 */
export const updateProfile = async (data: Partial<{
  fullName: string;
  email: string;
  phone: string;
  nationalId: string;
  incomeRange: string;
  businessGoal: string;
  dateOfBirth: string;
}>): Promise<any> => {
  try {
    const response = await api.patch(API_ENDPOINTS.USER.PROFILE, data);
    
    // Update stored user data
    if (response.data.success && response.data.data) {
      await setUserData(response.data.data);
    }
    
    return response.data;
  } catch (error: any) {
    const apiError: ApiError = {
      message: error.response?.data?.message || error.message || 'Failed to update profile',
    };
    throw apiError;
  }
};

/**
 * Change password
 */
export const changePassword = async (oldPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await api.post(API_ENDPOINTS.USER.CHANGE_PASSWORD, {
      oldPassword,
      newPassword,
    });
    return response.data;
  } catch (error: any) {
    const apiError: ApiError = {
      message: error.response?.data?.message || error.message || 'Failed to change password',
    };
    throw apiError;
  }
};

