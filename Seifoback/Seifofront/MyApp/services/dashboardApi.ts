import api from './api';
import { API_ENDPOINTS } from '@/constants/api';

// Types
export interface DashboardGameya {
  id: number;
  name: string;
  contribution_amount: number;
  current_round: number;
  duration_months: number;
  next_payout_date: string;
  progress: number;
}

export interface DashboardLoan {
  id: number;
  amount: number;
  interest_rate: number;
  total_due: number;
  total_repaid: number;
  remaining: number;
  progress: number;
  next_payment_date?: string;
}

export interface DashboardTransaction {
  type: string;
  amount: number;
  date: string;
  description?: string;
}

export interface DashboardData {
  trust_score: number | null;
  active_gameya: DashboardGameya | null;
  active_loan: DashboardLoan | null;
  recent_transactions: DashboardTransaction[];
}

/**
 * Get dashboard data (trust score, active gameya, active loan, recent transactions)
 */
export const getDashboard = async (): Promise<DashboardData> => {
  try {
    const response = await api.get(API_ENDPOINTS.DASHBOARD);
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to get dashboard data',
    };
  }
};

/**
 * Get trust score level based on value
 */
export const getTrustScoreLevel = (score: number): { level: string; color: string } => {
  if (score >= 80) return { level: 'Excellent', color: '#10B981' };
  if (score >= 60) return { level: 'Good', color: '#3B82F6' };
  if (score >= 40) return { level: 'Fair', color: '#F59E0B' };
  if (score >= 20) return { level: 'Low', color: '#F97316' };
  return { level: 'Poor', color: '#EF4444' };
};

/**
 * Format currency amount
 */
export const formatCurrency = (amount: number, currency: string = 'LE'): string => {
  return `${currency} ${amount.toLocaleString()}`;
};

/**
 * Format date for display
 */
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

/**
 * Format transaction type for display
 */
export const formatTransactionType = (type: string): string => {
  const typeMap: Record<string, string> = {
    DEPOSIT: 'Deposit',
    WITHDRAWAL: 'Withdrawal',
    CONTRIBUTION: 'Gam3ya Contribution',
    PAYOUT: 'Gam3ya Payout',
    LOAN_DISBURSE: 'Loan Received',
    LOAN_REPAY: 'Loan Repayment',
  };
  return typeMap[type] || type;
};

/**
 * Check if transaction is income (positive)
 */
export const isIncomeTransaction = (type: string): boolean => {
  return ['DEPOSIT', 'PAYOUT', 'LOAN_DISBURSE'].includes(type);
};

