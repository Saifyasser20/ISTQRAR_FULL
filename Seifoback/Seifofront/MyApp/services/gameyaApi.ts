import api from './api';
import { API_ENDPOINTS } from '@/constants/api';

// Types
export interface Gameya {
  id: number;
  name: string;
  description?: string;
  contribution_amount: string;
  max_members?: number;
  total_members: number;
  duration_months: number;
  current_round: number;
  status: 'ACTIVE' | 'COMPLETED' | 'INACTIVE';
  created_at: string;
  start_date: string;
  next_payout_date?: string;
}

export interface MyGameya {
  gameya_id: number;
  gameya_name: string;
  joined_at: string;
  payout_order: number;
  current_round: number;
  total_members: number;
  max_members?: number;
  status: string;
  contributed_this_month: boolean;
}

export interface ActiveGameya {
  gameya_id: number;
  gameya_name: string;
  monthly_amount: string;
  total_amount: string;
  current_round: number;
  duration_months: number;
  progress: string;
  is_user_next: boolean;
  payout_order: number;
  max_members?: number;
  total_members: number;
  next_payout_date?: string;
}

export interface Contribution {
  id: number;
  amount: string;
  month: number;
  paid_at: string;
  confirmed: boolean;
  gameya_updated?: boolean;
  new_round?: number;
  gameya_status?: string;
}

export interface ContributionHistory {
  gameya_id: number;
  gameya_name: string;
  contribution_history: {
    month: number;
    date: string;
    amount: string;
    status: string;
  }[];
}

export interface GameyaListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Gameya[];
}

export interface Membership {
  id: number;
  user: number;
  user_username: string;
  user_email: string;
  user_name: string;
  gameya: number;
  gameya_name: string;
  joined_at: string;
  is_active: boolean;
  payout_order: number;
}

/**
 * Get all available gameyas
 */
export const getGameyas = async (page: number = 1): Promise<GameyaListResponse> => {
  try {
    const response = await api.get(`${API_ENDPOINTS.GAMEYA.LIST}?page=${page}`);
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to get gameyas',
    };
  }
};

/**
 * Get gameyas user has joined
 */
export const getMyGameyas = async (): Promise<MyGameya[]> => {
  try {
    const response = await api.get(API_ENDPOINTS.GAMEYA.MY_GAMEYAS);
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to get my gameyas',
    };
  }
};

/**
 * Get active gameyas with detailed info
 */
export const getActiveGameyas = async (): Promise<ActiveGameya[]> => {
  try {
    const response = await api.get(API_ENDPOINTS.GAMEYA.ACTIVE);
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to get active gameyas',
    };
  }
};

/**
 * Get gameya details by ID
 */
export const getGameyaById = async (gameyaId: number): Promise<Gameya> => {
  try {
    const response = await api.get(`${API_ENDPOINTS.GAMEYA.LIST}${gameyaId}/`);
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to get gameya details',
    };
  }
};

/**
 * Join a gameya
 */
export const joinGameya = async (gameyaId: number): Promise<Membership> => {
  try {
    const response = await api.post(API_ENDPOINTS.GAMEYA.JOIN(gameyaId));
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to join gameya',
    };
  }
};

/**
 * Leave a gameya
 */
export const leaveGameya = async (gameyaId: number): Promise<{ detail: string }> => {
  try {
    const response = await api.post(API_ENDPOINTS.GAMEYA.LEAVE(gameyaId));
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to leave gameya',
    };
  }
};

/**
 * Make a contribution to gameya
 */
export const contributeToGameya = async (gameyaId: number, month?: number): Promise<Contribution> => {
  try {
    const data = month ? { month } : {};
    const response = await api.post(API_ENDPOINTS.GAMEYA.CONTRIBUTE(gameyaId), data);
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to contribute',
    };
  }
};

/**
 * Get contribution history for a gameya
 */
export const getContributionHistory = async (gameyaId: number): Promise<ContributionHistory> => {
  try {
    const response = await api.get(API_ENDPOINTS.GAMEYA.CONTRIBUTION_HISTORY(gameyaId));
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to get contribution history',
    };
  }
};

/**
 * Calculate total payout amount for a gameya
 */
export const calculatePayoutAmount = (contributionAmount: number, totalMembers: number): number => {
  return contributionAmount * totalMembers;
};

/**
 * Format gameya status for display
 */
export const formatGameyaStatus = (status: Gameya['status']): string => {
  const statusMap: Record<Gameya['status'], string> = {
    ACTIVE: 'Active',
    COMPLETED: 'Completed',
    INACTIVE: 'Inactive',
  };
  return statusMap[status] || status;
};

/**
 * Check if user can join a gameya
 */
export const canJoinGameya = (gameya: Gameya): boolean => {
  if (gameya.status !== 'ACTIVE') return false;
  if (gameya.max_members && gameya.total_members >= gameya.max_members) return false;
  return true;
};

/**
 * Get members of a gameya (admin only)
 */
export const getGameyaMembers = async (gameyaId: number): Promise<Membership[]> => {
  try {
    const response = await api.get(`${API_ENDPOINTS.GAMEYA.LIST}${gameyaId}/members/`);
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to get gameya members',
    };
  }
};

/**
 * Create a new gameya (admin only)
 */
export const createGameya = async (data: {
  name: string;
  description?: string;
  contribution_amount: number;
  max_members?: number;
  duration_months: number;
}): Promise<Gameya> => {
  try {
    const response = await api.post(API_ENDPOINTS.GAMEYA.LIST, data);
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to create gameya',
    };
  }
};

