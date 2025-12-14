import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState, useEffect, useCallback } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Modal,
  TextInput,
} from 'react-native';

import PrimaryButton from '@/components/primary-button';
import { getActiveLoan, getLoanHistory, repayLoan, ActiveLoan, LoanHistory } from '@/services/loansApi';
import { getProfile, User } from '@/services/authApi';
import { getTrustScoreLevel } from '@/services/dashboardApi';

export default function MicroloanScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeLoan, setActiveLoan] = useState<ActiveLoan | null>(null);
  const [loanHistory, setLoanHistory] = useState<LoanHistory[]>([]);
  const [userProfile, setUserProfile] = useState<User | null>(null);
  const [payingLoan, setPayingLoan] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');

  const fetchData = useCallback(async () => {
    try {
      const [activeData, historyData, profile] = await Promise.all([
        getActiveLoan(),
        getLoanHistory(),
        getProfile(),
      ]);
      setActiveLoan(activeData);
      setLoanHistory(historyData);
      setUserProfile(profile);
    } catch (error) {
      console.error('Failed to fetch loan data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchData();
  }, [fetchData]);

  const handlePayNow = () => {
    if (!activeLoan) return;
    
    // Calculate installment amount (total_due / repayment_period)
    const totalDue = parseFloat(activeLoan.total_due);
    const totalRepaid = parseFloat(activeLoan.total_repaid);
    const remaining = totalDue - totalRepaid;
    
    // Calculate monthly installment based on repayment period
    const repaymentPeriod = activeLoan.repayment_period || 6; // Default to 6 months if not provided
    const monthlyInstallment = totalDue / repaymentPeriod;
    const suggestedAmount = Math.min(monthlyInstallment, remaining);
    
    setPaymentAmount(suggestedAmount.toFixed(2));
    setShowPaymentModal(true);
  };

  const handleConfirmPayment = async () => {
    if (!activeLoan) return;

    if (!paymentAmount || isNaN(parseFloat(paymentAmount)) || parseFloat(paymentAmount) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    const totalDue = parseFloat(activeLoan.total_due);
    const totalRepaid = parseFloat(activeLoan.total_repaid);
    const remaining = totalDue - totalRepaid;
    const amount = parseFloat(paymentAmount);

    if (amount > remaining) {
      Alert.alert('Error', `You cannot pay more than the remaining amount (LE ${remaining.toLocaleString()})`);
      return;
    }

    setPayingLoan(true);
    try {
      await repayLoan(activeLoan.loan_id, amount);
      Alert.alert('Success', 'Payment successful!');
      setShowPaymentModal(false);
      setPaymentAmount('');
      fetchData();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Payment failed');
    } finally {
      setPayingLoan(false);
    }
  };

  const trustScore = userProfile?.trust_score ?? 50;
  const trustScoreInfo = getTrustScoreLevel(trustScore);

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text style={styles.loadingText}>Loading loan data...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Top Navigation Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity 
          style={styles.homeButton}
          onPress={() => router.push('/(tabs)')}
        >
          <Ionicons name="home" size={20} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.topBarRight}>
          <TouchableOpacity style={styles.avatarButtonActive}>
            <Ionicons name="person" size={18} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/settings')}>
            <Ionicons name="settings-outline" size={22} color="#6B7280" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/notifications')}>
            <Ionicons name="notifications-outline" size={22} color="#6B7280" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="#374151" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>MicroLoan Hub</Text>
      </View>

      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#3B82F6']} />
        }
      >
        {/* Trust Score Card */}
        <View style={styles.trustScoreCard}>
          <Text style={styles.trustScoreLabel}>My Trust Score</Text>
          <Text style={[styles.trustScoreValue, { color: trustScoreInfo.color }]}>
            {Math.round(trustScore)}
          </Text>
          <Text style={[styles.trustScoreStatus, { color: trustScoreInfo.color }]}>
            {trustScoreInfo.level}
          </Text>
        </View>

        {/* Active Loan Section */}
        <Text style={styles.sectionTitle}>Active Loan</Text>
        
        {activeLoan ? (
          <View style={styles.activeLoanCard}>
            <View style={styles.loanHeader}>
              <View>
                <Text style={styles.loanType}>{activeLoan.purpose}</Text>
                <Text style={styles.loanAmount}>LE {parseFloat(activeLoan.amount).toLocaleString()}</Text>
              </View>
              <TouchableOpacity 
                style={[styles.payNowButton, payingLoan && styles.payNowButtonDisabled]} 
                onPress={handlePayNow}
                disabled={payingLoan}
              >
                <Text style={styles.payNowText}>{payingLoan ? 'Paying...' : 'Pay Now'}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.progressSection}>
              <Text style={styles.progressLabel}>Repayment Progress</Text>
              <Text style={styles.progressValue}>{activeLoan.progress_text}</Text>
            </View>
            
            <View style={styles.progressBar}>
              <LinearGradient
                colors={['#3B82F6', '#60A5FA']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.progressFill, { width: `${activeLoan.progress_percent}%` }]}
              />
            </View>
            
            <Text style={styles.nextPayment}>
              {activeLoan.next_payment_date 
                ? `Next Payment due on ${new Date(activeLoan.next_payment_date).toLocaleDateString()}`
                : 'Payment due date TBD'}
            </Text>
          </View>
        ) : (
          <View style={styles.noLoanCard}>
            <Text style={styles.noLoanText}>No active loan</Text>
            <Text style={styles.noLoanSubtext}>Apply for a microloan below</Text>
          </View>
        )}

        {/* Loan History Section */}
        <Text style={styles.sectionTitle}>Loan History</Text>

        {loanHistory.length > 0 ? (
          loanHistory.map((loan) => (
            <View key={loan.loan_id} style={styles.historyCard}>
              <View style={styles.historyIcon}>
                <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
              </View>
              <View style={styles.historyInfo}>
                <Text style={styles.historyTitle}>{loan.purpose}</Text>
                <Text style={styles.historyDate}>
                  Paid off on {loan.paid_on ? new Date(loan.paid_on).toLocaleDateString() : 'N/A'}
                </Text>
              </View>
              <Text style={styles.historyAmount}>LE {parseFloat(loan.amount).toLocaleString()}</Text>
            </View>
          ))
        ) : (
          <View style={styles.noHistoryCard}>
            <Text style={styles.noHistoryText}>No loan history yet</Text>
          </View>
        )}

        {/* Apply Button */}
        <View style={styles.applyButtonContainer}>
          <PrimaryButton
            title="Apply for a New Loan"
            onPress={() => router.push('/apply-loan')}
          />
        </View>
      </ScrollView>

      {/* Bottom Accent Bar */}
      <LinearGradient
        colors={['#5AA7FF', '#6A65F0']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.bottomAccent}
      />

      {/* Payment Modal */}
      <Modal
        visible={showPaymentModal}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setShowPaymentModal(false);
          setPaymentAmount('');
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Make Payment</Text>
              <TouchableOpacity
                onPress={() => {
                  setShowPaymentModal(false);
                  setPaymentAmount('');
                }}
                style={styles.modalCloseButton}
              >
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              {activeLoan && (
                <>
                  <View style={styles.paymentInfo}>
                    <Text style={styles.paymentInfoLabel}>Total Due</Text>
                    <Text style={styles.paymentInfoValue}>
                      LE {parseFloat(activeLoan.total_due).toLocaleString()}
                    </Text>
                  </View>
                  <View style={styles.paymentInfo}>
                    <Text style={styles.paymentInfoLabel}>Total Repaid</Text>
                    <Text style={styles.paymentInfoValue}>
                      LE {parseFloat(activeLoan.total_repaid).toLocaleString()}
                    </Text>
                  </View>
                  <View style={styles.paymentInfo}>
                    <Text style={styles.paymentInfoLabel}>Remaining</Text>
                    <Text style={styles.paymentInfoValue}>
                      LE {(parseFloat(activeLoan.total_due) - parseFloat(activeLoan.total_repaid)).toLocaleString()}
                    </Text>
                  </View>
                </>
              )}

              <View style={styles.amountInputContainer}>
                <Text style={styles.amountLabel}>Payment Amount</Text>
                <View style={styles.amountInputWrapper}>
                  <Text style={styles.currencySymbol}>LE</Text>
                  <TextInput
                    style={styles.amountInput}
                    placeholder="0.00"
                    value={paymentAmount}
                    onChangeText={setPaymentAmount}
                    keyboardType="numeric"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
              </View>

              <TouchableOpacity
                style={[styles.confirmPaymentButton, payingLoan && styles.confirmPaymentButtonDisabled]}
                onPress={handleConfirmPayment}
                disabled={payingLoan || !paymentAmount || isNaN(parseFloat(paymentAmount)) || parseFloat(paymentAmount) <= 0}
              >
                {payingLoan ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text style={styles.confirmPaymentButtonText}>Confirm Payment</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6B7280',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
  },
  homeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatarButtonActive: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 20,
    marginHorizontal: 16,
  },
  backButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: '#3B82F6',
    textAlign: 'center',
    marginRight: 36,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  scrollContent: {
    paddingTop: 20,
    paddingBottom: 20,
  },
  trustScoreCard: {
    backgroundColor: '#F0F7FF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
  },
  trustScoreLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  trustScoreValue: {
    fontSize: 48,
    fontWeight: '700',
    color: '#3B82F6',
    marginBottom: 4,
  },
  trustScoreStatus: {
    fontSize: 14,
    color: '#3B82F6',
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
  },
  activeLoanCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  loanHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  loanType: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  loanAmount: {
    fontSize: 28,
    fontWeight: '700',
    color: '#3B82F6',
  },
  payNowButton: {
    backgroundColor: '#E5E7EB',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  payNowText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  progressSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 13,
    color: '#9CA3AF',
  },
  progressValue: {
    fontSize: 13,
    color: '#6B7280',
  },
  progressBar: {
    height: 10,
    backgroundColor: '#E5E7EB',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    borderRadius: 5,
  },
  nextPayment: {
    fontSize: 13,
    color: '#3B82F6',
  },
  historyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  historyIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  historyInfo: {
    flex: 1,
  },
  historyTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  historyDate: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  historyAmount: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
  },
  applyButtonContainer: {
    marginTop: 16,
  },
  bottomAccent: {
    height: 6,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  noLoanCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
  },
  noLoanText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 4,
  },
  noLoanSubtext: {
    fontSize: 13,
    color: '#9CA3AF',
  },
  noHistoryCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  noHistoryText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  payNowButtonDisabled: {
    backgroundColor: '#D1D5DB',
  },
  // Payment Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 40,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
  },
  modalCloseButton: {
    padding: 4,
  },
  modalBody: {
    padding: 20,
  },
  paymentInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  paymentInfoLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  paymentInfoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  amountInputContainer: {
    marginTop: 20,
    marginBottom: 20,
  },
  amountLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  amountInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 2,
    borderColor: '#3B82F6',
  },
  currencySymbol: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: '600',
    color: '#1F2937',
    paddingVertical: 16,
  },
  confirmPaymentButton: {
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmPaymentButtonDisabled: {
    opacity: 0.5,
  },
  confirmPaymentButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
