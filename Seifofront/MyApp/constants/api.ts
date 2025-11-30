/**
 * API Configuration Constants
 * 
 * Update these values based on your backend setup
 */

import { Platform } from 'react-native';

// Get your computer's local IP address:
// Windows: Run `ipconfig` in CMD and look for "IPv4 Address" under your active network adapter
// Mac/Linux: Run `ifconfig` or `ip addr` and look for your local IP (usually 192.168.x.x or 10.x.x.x)
// Make sure your phone and computer are on the same Wi-Fi network!

// ⚠️ IMPORTANT: Replace this with YOUR computer's IP address for mobile testing
// Found automatically: 192.168.1.3
// If this doesn't work, find your IP: Windows: `ipconfig` | Mac/Linux: `ifconfig`
const YOUR_LOCAL_IP = '192.168.1.3'; // ⬅️ Your computer's IP address

// Auto-detect the correct API URL based on platform
const getApiBaseUrl = (): string => {
  if (Platform.OS === 'web') {
    // Web browser - use localhost
    return 'http://localhost:8000/api';
  } else if (Platform.OS === 'android') {
    // Android emulator uses special IP
    // For physical Android device, use your computer's IP
    return `http://${YOUR_LOCAL_IP}:8000/api`;
  } else {
    // iOS simulator or physical device - use your computer's IP
    return `http://${YOUR_LOCAL_IP}:8000/api`;
  }
};

export const API_BASE_URL = getApiBaseUrl();

// API Endpoints
export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    SIGNIN: '/users/auth/signin/',
    SIGNUP: '/users/auth/signup/',
    FORGOT_PASSWORD: '/users/auth/forgot-password/',
    TOKEN: '/token/',
    TOKEN_REFRESH: '/token/refresh/',
  },
  // User
  USER: {
    ME: '/users/users/me/',
    PROFILE: '/users/users/me/',
    TRUST_SCORE: '/users/users/trust_score/',
    CHANGE_PASSWORD: '/users/users/change_password/',
  },
  // Wallet
  WALLET: {
    ME: '/wallet/me/',
    DEPOSIT: '/wallet/deposit/',
    TRANSACTIONS: '/transactions/',
  },
  // Loans
  LOANS: {
    LIST: '/loans/',
    ACTIVE: '/loans/active/',
    HISTORY: '/loans/history/',
    APPLY: '/loans/',
    REPAY: (id: number) => `/loans/${id}/repay/`,
  },
  // Gameya (Savings Circles)
  GAMEYA: {
    LIST: '/gameyas/',
    MY_GAMEYAS: '/gameyas/my_gameyas/',
    ACTIVE: '/gameyas/active/',
    JOIN: (id: number) => `/gameyas/${id}/join/`,
    LEAVE: (id: number) => `/gameyas/${id}/leave/`,
    CONTRIBUTE: (id: number) => `/gameyas/${id}/contribute/`,
    CONTRIBUTION_HISTORY: (id: number) => `/gameyas/${id}/contribution_history/`,
  },
  // Startup
  STARTUP: {
    ARTICLES: '/startup/articles/',
    GRANTS: '/startup/grants/',
    MENTORS: '/startup/mentors/',
  },
  // Learning
  LEARNING: {
    COURSES: '/learning/courses/',
    LESSONS: '/learning/lessons/',
    ENROLLMENTS: '/learning/enrollments/',
    MY_ENROLLMENTS: '/learning/enrolled/',
    CERTIFICATES: '/learning/certificates/',
    COURSE_PROGRESS: (id: number) => `/learning/courses/${id}/progress/`,
    COMPLETE_LESSON: (id: number) => `/learning/lessons/${id}/complete/`,
    ISSUE_CERTIFICATE: (id: number) => `/learning/courses/${id}/issue_certificate/`,
  },
  // Dashboard
  DASHBOARD: '/dashboard/',
} as const;

// Request timeout in milliseconds
export const REQUEST_TIMEOUT = 15000;

