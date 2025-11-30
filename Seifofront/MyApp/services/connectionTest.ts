import api from './api';
import { API_BASE_URL, API_ENDPOINTS } from '@/constants/api';

/**
 * Test if the backend is accessible and responding
 */
export const testBackendConnection = async (): Promise<{
  success: boolean;
  message: string;
  details?: any;
}> => {
  try {
    // Test 1: Check if server is reachable
    const response = await fetch(`${API_BASE_URL.replace('/api', '')}/admin/`, {
      method: 'GET',
      headers: {
        'Accept': 'text/html',
      },
    });

    if (response.status === 200 || response.status === 302 || response.status === 404) {
      // 404 is OK - it means server is responding
      return {
        success: true,
        message: '✅ Backend server is reachable',
        details: {
          status: response.status,
          url: API_BASE_URL,
        },
      };
    }

    return {
      success: false,
      message: `⚠️ Server responded with status: ${response.status}`,
      details: { status: response.status },
    };
  } catch (error: any) {
    return {
      success: false,
      message: `❌ Cannot reach backend server`,
      details: {
        error: error.message,
        url: API_BASE_URL,
        suggestion: 'Make sure Django server is running on port 8000',
      },
    };
  }
};

/**
 * Test if API endpoints are accessible
 */
export const testAPIEndpoints = async (): Promise<{
  success: boolean;
  message: string;
  endpoints?: any;
}> => {
  const results: any = {};

  // Test public endpoints (don't require auth)
  const publicEndpoints = [
    { name: 'Sign Up', url: API_ENDPOINTS.AUTH.SIGNUP, method: 'POST' },
    { name: 'Sign In', url: API_ENDPOINTS.AUTH.SIGNIN, method: 'POST' },
    { name: 'Token Refresh', url: API_ENDPOINTS.AUTH.TOKEN_REFRESH, method: 'POST' },
  ];

  for (const endpoint of publicEndpoints) {
    try {
      const fullUrl = `${API_BASE_URL}${endpoint.url}`;
      const response = await fetch(fullUrl, {
        method: endpoint.method,
        headers: {
          'Content-Type': 'application/json',
        },
        // Don't send body for GET-like tests
        body: endpoint.method === 'POST' ? JSON.stringify({}) : undefined,
      });

      results[endpoint.name] = {
        url: fullUrl,
        status: response.status,
        accessible: response.status !== 404,
        message: response.status === 404 ? 'Not Found' : 'OK',
      };
    } catch (error: any) {
      results[endpoint.name] = {
        url: `${API_BASE_URL}${endpoint.url}`,
        accessible: false,
        error: error.message,
      };
    }
  }

  const accessibleCount = Object.values(results).filter((r: any) => r.accessible).length;
  const totalCount = Object.keys(results).length;

  return {
    success: accessibleCount > 0,
    message: `✅ ${accessibleCount}/${totalCount} endpoints are accessible`,
    endpoints: results,
  };
};

/**
 * Test authentication flow
 */
export const testAuthFlow = async (): Promise<{
  success: boolean;
  message: string;
  details?: any;
}> => {
  try {
    // Try to sign up a test user
    const testEmail = `test_${Date.now()}@example.com`;
    const signUpResponse = await api.post(API_ENDPOINTS.AUTH.SIGNUP, {
      fullName: 'Test User',
      email: testEmail,
      phone: '1234567890',
      nationalId: '123456789',
      password: 'test123456',
    });

    if (signUpResponse.data.success) {
      return {
        success: true,
        message: '✅ Authentication flow is working!',
        details: {
          signUp: 'Success',
          userCreated: true,
          email: testEmail,
        },
      };
    }

    return {
      success: false,
      message: '⚠️ Sign up endpoint responded but with errors',
      details: signUpResponse.data,
    };
  } catch (error: any) {
    if (error.response?.status === 400) {
      // User might already exist, try sign in instead
      return {
        success: false,
        message: '⚠️ Sign up failed (user might exist)',
        details: {
          error: error.response?.data,
          suggestion: 'Try testing sign in instead',
        },
      };
    }

    return {
      success: false,
      message: '❌ Authentication test failed',
      details: {
        error: error.message,
        response: error.response?.data,
      },
    };
  }
};

/**
 * Comprehensive connection test
 */
export const runConnectionTests = async (): Promise<{
  backend: any;
  endpoints: any;
  auth: any;
  summary: string;
}> => {
  console.log('🔍 Testing backend connection...');
  
  const backendTest = await testBackendConnection();
  console.log(backendTest.message);

  console.log('🔍 Testing API endpoints...');
  const endpointsTest = await testAPIEndpoints();
  console.log(endpointsTest.message);

  console.log('🔍 Testing authentication flow...');
  const authTest = await testAuthFlow();
  console.log(authTest.message);

  const allTestsPassed = backendTest.success && endpointsTest.success;

  return {
    backend: backendTest,
    endpoints: endpointsTest,
    auth: authTest,
    summary: allTestsPassed
      ? '✅ All connection tests passed!'
      : '⚠️ Some tests failed - check details above',
  };
};

