import api from './api';
import { API_ENDPOINTS } from '@/constants/api';
import { Platform } from 'react-native';

// Types
export interface Loan {
  id: number;
  amount: string;
  purpose: string;
  repayment_period: 3 | 6 | 12;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'PAID';
  created_at: string;
  approved_at?: string;
  due_date?: string;
  interest_rate: string;
  total_due?: string;
  total_repaid?: string;
  remaining?: string;
  user?: {
    id: number;
    username: string;
    email: string;
    name?: string;
    first_name?: string;
    last_name?: string;
  };
  national_id_document?: string;
  proof_of_savings_document?: string;
}

export interface ActiveLoan {
  loan_id: number;
  amount: string;
  interest_rate: string;
  total_due: string;
  total_repaid: string;
  repayment_period?: number;
  progress_text: string;
  progress_percent: number;
  next_payment_date?: string;
  status: string;
  purpose: string;
}

export interface LoanHistory {
  loan_id: number;
  amount: string;
  purpose: string;
  total_repaid: string;
  paid_on?: string;
}

export interface LoanApplicationRequest {
  amount: number;
  purpose: string;
  repayment_period: 3 | 6 | 12;
}

export interface LoanListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Loan[];
}

/**
 * Get all loans for current user
 */
export const getLoans = async (page: number = 1): Promise<LoanListResponse> => {
  try {
    const response = await api.get(`${API_ENDPOINTS.LOANS.LIST}?page=${page}`);
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to get loans',
    };
  }
};

/**
 * Get active loan for current user
 */
export const getActiveLoan = async (): Promise<ActiveLoan | null> => {
  try {
    const response = await api.get(API_ENDPOINTS.LOANS.ACTIVE);
    if (response.data.detail === 'No active loan.') {
      return null;
    }
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to get active loan',
    };
  }
};

/**
 * Get loan history (completed loans)
 */
export const getLoanHistory = async (): Promise<LoanHistory[]> => {
  try {
    const response = await api.get(API_ENDPOINTS.LOANS.HISTORY);
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to get loan history',
    };
  }
};

/**
 * Apply for a new loan
 */
export const applyForLoan = async (data: LoanApplicationRequest): Promise<Loan> => {
  try {
    const response = await api.post(API_ENDPOINTS.LOANS.APPLY, data);
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to apply for loan',
    };
  }
};

/**
 * Apply for a loan with documents (multipart form)
 */
export const applyForLoanWithDocuments = async (
  data: LoanApplicationRequest,
  nationalIdDocument?: any,
  proofOfSavingsDocument?: any
): Promise<Loan> => {
  try {
    const formData = new FormData();
    // Backend expects amount as a number (decimal)
    formData.append('amount', data.amount.toString());
    formData.append('purpose', data.purpose);
    // Backend expects repayment_period as an integer (3, 6, or 12)
    formData.append('repayment_period', data.repayment_period.toString());

    if (nationalIdDocument) {
      if (Platform.OS === 'web') {
        // For web, we need to fetch the file and convert it to a Blob
        try {
          const response = await fetch(nationalIdDocument.uri);
          const blob = await response.blob();
          const file = new File([blob], nationalIdDocument.name || 'national_id.pdf', {
            type: nationalIdDocument.type || 'application/pdf',
          });
          formData.append('national_id_document', file);
        } catch (error) {
          console.error('Error converting file for web:', error);
          // Fallback: try with URI
          formData.append('national_id_document', {
            uri: nationalIdDocument.uri,
            type: nationalIdDocument.type || 'application/pdf',
            name: nationalIdDocument.name || 'national_id.pdf',
          } as any);
        }
      } else {
        // For React Native (iOS/Android)
        formData.append('national_id_document', {
          uri: nationalIdDocument.uri,
          type: nationalIdDocument.type || 'application/pdf',
          name: nationalIdDocument.name || 'national_id.pdf',
        } as any);
      }
    }
    if (proofOfSavingsDocument) {
      if (Platform.OS === 'web') {
        // For web, we need to fetch the file and convert it to a Blob
        try {
          const response = await fetch(proofOfSavingsDocument.uri);
          const blob = await response.blob();
          const file = new File([blob], proofOfSavingsDocument.name || 'proof_of_savings.pdf', {
            type: proofOfSavingsDocument.type || 'application/pdf',
          });
          formData.append('proof_of_savings_document', file);
        } catch (error) {
          console.error('Error converting file for web:', error);
          // Fallback: try with URI
          formData.append('proof_of_savings_document', {
            uri: proofOfSavingsDocument.uri,
            type: proofOfSavingsDocument.type || 'application/pdf',
            name: proofOfSavingsDocument.name || 'proof_of_savings.pdf',
          } as any);
        }
      } else {
        // For React Native (iOS/Android)
        formData.append('proof_of_savings_document', {
          uri: proofOfSavingsDocument.uri,
          type: proofOfSavingsDocument.type || 'application/pdf',
          name: proofOfSavingsDocument.name || 'proof_of_savings.pdf',
        } as any);
      }
    }

    // Don't set Content-Type header - let axios set it automatically for FormData
    // This is important: axios will add the boundary parameter automatically
    const response = await api.post(API_ENDPOINTS.LOANS.APPLY, formData);
    return response.data;
  } catch (error: any) {
    console.error('Loan application error:', error);
    console.error('Error response:', error.response?.data);
    console.error('Error status:', error.response?.status);
    
    // Extract detailed error message
    let errorMessage = 'Failed to apply for loan';
    if (error.response?.data) {
      if (error.response.data.detail) {
        errorMessage = error.response.data.detail;
      } else if (error.response.data.message) {
        errorMessage = error.response.data.message;
      } else if (typeof error.response.data === 'string') {
        errorMessage = error.response.data;
      } else if (Array.isArray(error.response.data)) {
        errorMessage = error.response.data.join(', ');
      } else if (error.response.data.non_field_errors) {
        errorMessage = Array.isArray(error.response.data.non_field_errors) 
          ? error.response.data.non_field_errors.join(', ')
          : error.response.data.non_field_errors;
      } else {
        // Try to extract field errors
        const fieldErrors = Object.entries(error.response.data)
          .map(([field, errors]: [string, any]) => {
            const errorText = Array.isArray(errors) ? errors.join(', ') : errors;
            return `${field}: ${errorText}`;
          })
          .join('; ');
        if (fieldErrors) {
          errorMessage = fieldErrors;
        }
      }
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    throw {
      message: errorMessage,
      status: error.response?.status,
      data: error.response?.data,
    };
  }
};

/**
 * Repay a loan
 */
export const repayLoan = async (loanId: number, amount: number): Promise<{ detail: string; loan: Loan }> => {
  try {
    const response = await api.post(API_ENDPOINTS.LOANS.REPAY(loanId), { amount });
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to repay loan',
    };
  }
};

/**
 * Get loan details by ID
 */
export const getLoanById = async (loanId: number): Promise<Loan> => {
  try {
    const response = await api.get(`${API_ENDPOINTS.LOANS.LIST}${loanId}/`);
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to get loan details',
    };
  }
};

/**
 * Get all loans (for admin - returns all users' loans)
 */
export const getAllLoans = async (): Promise<Loan[]> => {
  try {
    const response = await api.get(API_ENDPOINTS.LOANS.LIST);
    return response.data.results || [];
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to get loans',
    };
  }
};

/**
 * Approve a loan (admin only)
 */
export const approveLoan = async (loanId: number, interestRate?: number): Promise<Loan> => {
  try {
    const data: any = {};
    if (interestRate !== undefined) {
      data.interest_rate = interestRate;
    }
    const response = await api.post(`${API_ENDPOINTS.LOANS.LIST}${loanId}/approve/`, data);
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to approve loan',
    };
  }
};

/**
 * Reject a loan (admin only)
 */
export const rejectLoan = async (loanId: number): Promise<{ detail: string }> => {
  try {
    const response = await api.post(`${API_ENDPOINTS.LOANS.LIST}${loanId}/reject/`);
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to reject loan',
    };
  }
};

/**
 * Format loan status for display
 */
export const formatLoanStatus = (status: Loan['status']): string => {
  const statusMap: Record<Loan['status'], string> = {
    PENDING: 'Pending Approval',
    APPROVED: 'Active',
    REJECTED: 'Rejected',
    PAID: 'Paid Off',
  };
  return statusMap[status] || status;
};

/**
 * Get status color for UI
 */
export const getLoanStatusColor = (status: Loan['status']): string => {
  const colorMap: Record<Loan['status'], string> = {
    PENDING: '#F59E0B', // Amber
    APPROVED: '#3B82F6', // Blue
    REJECTED: '#EF4444', // Red
    PAID: '#10B981', // Green
  };
  return colorMap[status] || '#6B7280';
};

