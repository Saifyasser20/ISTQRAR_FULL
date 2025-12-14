import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl, Alert, Modal, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppColors } from '@/constants/theme';
import AppHeader from '@/components/app-header';
import InputField from '@/components/input-field';
import PrimaryButton from '@/components/primary-button';
import BottomNav from '@/components/bottom-nav';
import { getWallet, getTransactions, depositToWallet, Wallet, Transaction, formatTransactionType, isIncomeTransaction } from '@/services/walletApi';

export default function WalletScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [depositLoading, setDepositLoading] = useState(false);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [depositAmount, setDepositAmount] = useState('');

  const fetchData = useCallback(async () => {
    try {
      const [walletData, transactionsData] = await Promise.all([
        getWallet(),
        getTransactions(),
      ]);
      setWallet(walletData);
      setTransactions(transactionsData.results || []);
    } catch (error) {
      console.error('Failed to fetch wallet data:', error);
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

  const balance = wallet ? parseFloat(wallet.balance) : 0;

  const handleAddMoney = async () => {
    if (!depositAmount || isNaN(parseFloat(depositAmount)) || parseFloat(depositAmount) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    setDepositLoading(true);
    try {
      const result = await depositToWallet(parseFloat(depositAmount));
      Alert.alert('Success', `LE ${parseFloat(depositAmount).toLocaleString()} added successfully!`);
      setDepositAmount('');
      setShowDepositModal(false);
      // Refresh wallet data to show updated balance
      await fetchData();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to add money');
    } finally {
      setDepositLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color={AppColors.primary} />
        <Text style={styles.loadingText}>Loading wallet...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <AppHeader title="Wallet" showBack />
      <ScrollView 
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[AppColors.primary]} />
        }
      >
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Balance</Text>
          <Text style={styles.balanceAmount}>LE {balance.toLocaleString()}</Text>
          <Text style={styles.balanceSubtext}>Available to spend</Text>
          <View style={styles.balanceActions}>
            <TouchableOpacity
              style={styles.balanceButton}
              onPress={() => setShowDepositModal(true)}
            >
              <Text style={styles.balanceButtonText}>+ Add Money</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.balanceButton}
              onPress={() => router.push('/success?type=payment')}
            >
              <Text style={styles.balanceButtonText}>Pay Now</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        {transactions.length > 0 ? (
          transactions.map((transaction, index) => {
            const isIncome = isIncomeTransaction(transaction.transaction_type);
            const color = isIncome ? AppColors.success : AppColors.error;
            const amount = parseFloat(transaction.amount);
            
            return (
              <View key={transaction.id || index} style={styles.transactionCard}>
                <View style={styles.transactionLeft}>
                  <View style={[styles.transactionIcon, { backgroundColor: color + '20' }]}>
                    <Text style={[styles.transactionIconText, { color }]}>
                      {isIncome ? '✓' : '−'}
                    </Text>
                  </View>
                  <View>
                    <Text style={styles.transactionDescription}>
                      {transaction.description || formatTransactionType(transaction.transaction_type)}
                    </Text>
                    <Text style={styles.transactionDate}>
                      {new Date(transaction.created_at).toLocaleDateString()}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.transactionAmount, { color }]}>
                  {isIncome ? '+' : '-'} LE {amount.toLocaleString()}
                </Text>
              </View>
            );
          })
        ) : (
          <View style={styles.noTransactions}>
            <Text style={styles.noTransactionsText}>No transactions yet</Text>
          </View>
        )}
      </ScrollView>
      <BottomNav />

      {/* Deposit Modal */}
      <Modal
        visible={showDepositModal}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setShowDepositModal(false);
          setDepositAmount('');
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Money to Wallet</Text>
              <TouchableOpacity
                onPress={() => {
                  setShowDepositModal(false);
                  setDepositAmount('');
                }}
                style={styles.modalCloseButton}
              >
                <Ionicons name="close" size={24} color={AppColors.grayDark} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <Text style={styles.currentBalanceLabel}>Current Balance</Text>
              <Text style={styles.currentBalanceAmount}>LE {balance.toLocaleString()}</Text>

              <View style={styles.amountInputContainer}>
                <Text style={styles.amountLabel}>Amount to Deposit</Text>
                <View style={styles.amountInputWrapper}>
                  <Text style={styles.currencySymbol}>LE</Text>
                  <TextInput
                    style={styles.amountInput}
                    placeholder="0.00"
                    value={depositAmount}
                    onChangeText={setDepositAmount}
                    keyboardType="numeric"
                    placeholderTextColor={AppColors.gray}
                  />
                </View>
              </View>

              {depositAmount && !isNaN(parseFloat(depositAmount)) && parseFloat(depositAmount) > 0 && (
                <View style={styles.newBalancePreview}>
                  <Text style={styles.newBalanceLabel}>New Balance</Text>
                  <Text style={styles.newBalanceAmount}>
                    LE {(balance + parseFloat(depositAmount)).toLocaleString()}
                  </Text>
                </View>
              )}

              <TouchableOpacity
                style={[styles.confirmButton, depositLoading && styles.confirmButtonDisabled]}
                onPress={handleAddMoney}
                disabled={depositLoading || !depositAmount || isNaN(parseFloat(depositAmount)) || parseFloat(depositAmount) <= 0}
              >
                {depositLoading ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text style={styles.confirmButtonText}>Confirm & Add Money</Text>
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
    backgroundColor: AppColors.white,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  balanceCard: {
    backgroundColor: AppColors.primary,
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
  },
  balanceLabel: {
    fontSize: 14,
    color: AppColors.white + 'CC',
    marginBottom: 8,
  },
  balanceAmount: {
    fontSize: 32,
    fontWeight: '700',
    color: AppColors.white,
    marginBottom: 4,
  },
  balanceSubtext: {
    fontSize: 14,
    color: AppColors.white + 'CC',
    marginBottom: 20,
  },
  balanceActions: {
    flexDirection: 'row',
    gap: 12,
  },
  balanceButton: {
    flex: 1,
    backgroundColor: AppColors.white + '20',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  balanceButtonActive: {
    backgroundColor: AppColors.white,
  },
  balanceButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: AppColors.white,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: AppColors.grayDark,
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: AppColors.grayDark,
    marginBottom: 12,
    marginTop: 8,
  },
  paymentMethods: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 30,
  },
  paymentMethodCard: {
    flex: 1,
    backgroundColor: AppColors.white,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: AppColors.grayLight,
  },
  paymentMethodCardActive: {
    borderColor: AppColors.primary,
  },
  paymentMethodIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  paymentMethodLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: AppColors.grayDark,
  },
  transactionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: AppColors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionIconText: {
    fontSize: 18,
    fontWeight: '700',
  },
  transactionDescription: {
    fontSize: 14,
    color: AppColors.grayDark,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '700',
  },
  transactionDate: {
    fontSize: 12,
    color: AppColors.gray,
    marginTop: 2,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: AppColors.gray,
  },
  noTransactions: {
    padding: 24,
    alignItems: 'center',
  },
  noTransactionsText: {
    fontSize: 14,
    color: AppColors.gray,
  },
  // Deposit Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: AppColors.white,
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
    borderBottomColor: AppColors.grayLight,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: AppColors.grayDark,
  },
  modalCloseButton: {
    padding: 4,
  },
  modalBody: {
    padding: 20,
  },
  currentBalanceLabel: {
    fontSize: 14,
    color: AppColors.gray,
    marginBottom: 8,
  },
  currentBalanceAmount: {
    fontSize: 28,
    fontWeight: '700',
    color: AppColors.primary,
    marginBottom: 24,
  },
  amountInputContainer: {
    marginBottom: 20,
  },
  amountLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: AppColors.grayDark,
    marginBottom: 12,
  },
  amountInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.grayLight + '30',
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 2,
    borderColor: AppColors.primary,
  },
  currencySymbol: {
    fontSize: 20,
    fontWeight: '600',
    color: AppColors.grayDark,
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: '600',
    color: AppColors.grayDark,
    paddingVertical: 16,
  },
  newBalancePreview: {
    backgroundColor: AppColors.success + '15',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: AppColors.success + '30',
  },
  newBalanceLabel: {
    fontSize: 12,
    color: AppColors.gray,
    marginBottom: 4,
  },
  newBalanceAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: AppColors.success,
  },
  confirmButton: {
    backgroundColor: AppColors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmButtonDisabled: {
    opacity: 0.5,
  },
  confirmButtonText: {
    color: AppColors.white,
    fontSize: 16,
    fontWeight: '700',
  },
});

