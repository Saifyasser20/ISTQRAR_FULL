import api from './api';
import { API_ENDPOINTS } from '@/constants/api';

// Types
export interface Wallet {
  id: number;
  balance: string;
  last_updated: string;
}

export interface Transaction {
  id: number;
  transaction_type: 'DEPOSIT' | 'WITHDRAWAL' | 'CONTRIBUTION' | 'PAYOUT' | 'LOAN_DISBURSE' | 'LOAN_REPAY' | 'GRANT_DISBURSE';
  amount: string;
  reference_id?: string;
  created_at: string;
  description?: string;
}

export interface TransactionListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Transaction[];
}

/**
 * Get current user's wallet
 */
export const getWallet = async (): Promise<Wallet> => {
  try {
    const response = await api.get(API_ENDPOINTS.WALLET.ME);
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to get wallet',
    };
  }
};

/**
 * Add money to wallet (deposit)
 */
export const depositToWallet = async (amount: number): Promise<{ detail: string; balance: string }> => {
  try {
    const response = await api.post(API_ENDPOINTS.WALLET.DEPOSIT, { amount });
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to deposit',
    };
  }
};

/**
 * Get wallet transactions
 */
export const getTransactions = async (page: number = 1): Promise<TransactionListResponse> => {
  try {
    const response = await api.get(`${API_ENDPOINTS.WALLET.TRANSACTIONS}?page=${page}`);
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to get transactions',
    };
  }
};

/**
 * Format transaction type for display
 */
export const formatTransactionType = (type: Transaction['transaction_type']): string => {
  const typeMap: Record<Transaction['transaction_type'], string> = {
    DEPOSIT: 'Deposit',
    WITHDRAWAL: 'Withdrawal',
    CONTRIBUTION: 'Gam3ya Contribution',
    PAYOUT: 'Gam3ya Payout',
    LOAN_DISBURSE: 'Loan Disbursement',
    LOAN_REPAY: 'Loan Repayment',
    GRANT_DISBURSE: 'Grant Disbursement',
  };
  return typeMap[type] || type;
};

/**
 * Check if transaction is income (positive)
 */
export const isIncomeTransaction = (type: Transaction['transaction_type']): boolean => {
  return ['DEPOSIT', 'PAYOUT', 'LOAN_DISBURSE', 'GRANT_DISBURSE'].includes(type);
};

