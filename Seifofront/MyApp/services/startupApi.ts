import api from './api';
import { API_ENDPOINTS } from '@/constants/api';

// Types
export interface Article {
  id: number;
  title: string;
  content: string;
  thumbnail?: string;
  created_at: string;
  author?: number;
  author_name?: string;
}

export interface Mentor {
  id: number;
  user: number;
  username: string;
  expertise: string;
  bio?: string;
}

export interface GrantApplication {
  id: number;
  applicant: number;
  applicant_username: string;
  mentor?: number;
  mentor_username?: string;
  project_title: string;
  description: string;
  amount_requested: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  submitted_at: string;
}

export interface GrantApplicationRequest {
  project_title: string;
  description: string;
  amount_requested: number;
}

export interface ArticleListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Article[];
}

export interface GrantListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: GrantApplication[];
}

export interface MentorListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Mentor[];
}

/**
 * Get all articles
 */
export const getArticles = async (page: number = 1): Promise<ArticleListResponse> => {
  try {
    const response = await api.get(`${API_ENDPOINTS.STARTUP.ARTICLES}?page=${page}`);
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to get articles',
    };
  }
};

/**
 * Get article by ID
 */
export const getArticleById = async (articleId: number): Promise<Article> => {
  try {
    const response = await api.get(`${API_ENDPOINTS.STARTUP.ARTICLES}${articleId}/`);
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to get article',
    };
  }
};

/**
 * Get all mentors
 */
export const getMentors = async (page: number = 1): Promise<MentorListResponse> => {
  try {
    const response = await api.get(`${API_ENDPOINTS.STARTUP.MENTORS}?page=${page}`);
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to get mentors',
    };
  }
};

/**
 * Get mentor by ID
 */
export const getMentorById = async (mentorId: number): Promise<Mentor> => {
  try {
    const response = await api.get(`${API_ENDPOINTS.STARTUP.MENTORS}${mentorId}/`);
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to get mentor',
    };
  }
};

/**
 * Get user's grant applications
 */
export const getMyGrants = async (page: number = 1): Promise<GrantListResponse> => {
  try {
    const response = await api.get(`${API_ENDPOINTS.STARTUP.GRANTS}?page=${page}`);
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to get grants',
    };
  }
};

/**
 * Get grant application by ID
 */
export const getGrantById = async (grantId: number): Promise<GrantApplication> => {
  try {
    const response = await api.get(`${API_ENDPOINTS.STARTUP.GRANTS}${grantId}/`);
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to get grant',
    };
  }
};

/**
 * Submit a grant application
 */
export const applyForGrant = async (data: GrantApplicationRequest): Promise<GrantApplication> => {
  try {
    const response = await api.post(API_ENDPOINTS.STARTUP.GRANTS, data);
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to apply for grant',
    };
  }
};

/**
 * Format grant status for display
 */
export const formatGrantStatus = (status: GrantApplication['status']): string => {
  const statusMap: Record<GrantApplication['status'], string> = {
    PENDING: 'Under Review',
    APPROVED: 'Approved',
    REJECTED: 'Rejected',
  };
  return statusMap[status] || status;
};

/**
 * Get status color for grant
 */
export const getGrantStatusColor = (status: GrantApplication['status']): string => {
  const colorMap: Record<GrantApplication['status'], string> = {
    PENDING: '#F59E0B', // Amber
    APPROVED: '#10B981', // Green
    REJECTED: '#EF4444', // Red
  };
  return colorMap[status] || '#6B7280';
};

