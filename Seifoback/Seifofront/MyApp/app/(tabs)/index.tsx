import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState, useCallback } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';

import { getDashboard, DashboardData, formatCurrency, formatDate, formatTransactionType, isIncomeTransaction } from '@/services/dashboardApi';
import { isAuthenticated, getCurrentUser } from '@/services/authApi';

// Trust Score Ring Component
const TrustScoreRing = ({ percentage }: { percentage: number }) => {
  return (
    <View style={trustStyles.container}>
      {/* Background Circle */}
      <View style={trustStyles.backgroundCircle} />
      {/* Progress Arc */}
      <View style={trustStyles.progressArcContainer}>
        <View style={trustStyles.progressArcBlue} />
        <View style={trustStyles.progressArcPurple} />
      </View>
      {/* Inner white circle */}
      <View style={trustStyles.innerCircle}>
        <Text style={trustStyles.percentageText}>{Math.round(percentage)}%</Text>
      </View>
    </View>
  );
};

const trustStyles = StyleSheet.create({
  container: {
    width: 100,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backgroundCircle: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 10,
    borderColor: '#E8E8F0',
  },
  progressArcContainer: {
    position: 'absolute',
    width: 100,
    height: 100,
  },
  progressArcBlue: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 10,
    borderColor: 'transparent',
    borderTopColor: '#4F8EF7',
    borderRightColor: '#7C6CF6',
    transform: [{ rotate: '-90deg' }],
  },
  progressArcPurple: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 10,
    borderColor: 'transparent',
    borderTopColor: '#8B6CEF',
    transform: [{ rotate: '0deg' }],
  },
  innerCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  percentageText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#6B7CB7',
  },
});

export default function DashboardScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);

  const fetchDashboardData = useCallback(async () => {
    try {
      // Check if user is authenticated
      const authenticated = await isAuthenticated();
      if (!authenticated) {
        console.log('User not authenticated, redirecting to login...');
        router.replace('/signin');
        return;
      }

      const data = await getDashboard();
      setDashboardData(data);
    } catch (error: any) {
      console.error('Failed to fetch dashboard data:', error);
      
      // Handle 401 Unauthorized - redirect to login
      if (error.response?.status === 401 || error.message?.includes('401')) {
        console.log('Unauthorized access, redirecting to login...');
        router.replace('/signin');
        return;
      }
      
      // For other errors, show empty state
      setDashboardData({
        trust_score: null,
        active_gameya: null,
        active_loan: null,
        recent_transactions: [],
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [router]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchDashboardData();
  }, [fetchDashboardData]);

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color="#5B9EF7" />
        <Text style={styles.loadingText}>Loading your dashboard...</Text>
      </View>
    );
  }

  const trustScore = dashboardData?.trust_score ?? 50;
  const activeGameya = dashboardData?.active_gameya;
  const activeLoan = dashboardData?.active_loan;
  const recentTransactions = dashboardData?.recent_transactions ?? [];

  return (
    <View style={styles.container}>
      {/* Blue Gradient Header */}
      <LinearGradient
        colors={['#5B9EF7', '#7B8BF7']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.headerGradient}
      >
        {/* Top Navigation Bar */}
        <View style={styles.topBar}>
          <View style={styles.topBarLeft}>
            <TouchableOpacity style={styles.homeButton}>
              <Ionicons name="home-outline" size={22} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.avatarButton}
              onPress={() => router.push('/profile')}
            >
              <View style={styles.avatar}>
                <Ionicons name="person" size={18} color="#FFFFFF" />
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.topBarRight}>
            <TouchableOpacity onPress={() => router.push('/settings')}>
              <Ionicons name="settings-outline" size={24} color="#1F2937" />
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.notificationButton}
              onPress={() => router.push('/notifications')}
            >
              <Ionicons name="notifications-outline" size={24} color="#1F2937" />
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#5B9EF7']} />
        }
      >
        {/* Title */}
        <Text style={styles.pageTitle}>Your Financial Hub</Text>

        {/* Quick Actions */}
        <Text style={styles.sectionLabel}>Quick Actions</Text>
        <View style={styles.quickActionsCard}>
          <TouchableOpacity
            style={styles.actionItem}
            onPress={() => router.push('/gam3ya')}
            activeOpacity={0.7}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#EBF3FF' }]}>
              <Text style={styles.actionEmoji}>🤝</Text>
            </View>
            <Text style={styles.actionLabel}>Gam3ya</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionItem}
            onPress={() => router.push('/microloan')}
            activeOpacity={0.7}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#F3EBFF' }]}>
              <Text style={styles.actionEmoji}>🪙</Text>
            </View>
            <Text style={styles.actionLabel}>Microloan</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionItem}
            onPress={() => router.push('/startup')}
            activeOpacity={0.7}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#FFF5EB' }]}>
              <Text style={styles.actionEmoji}>🎁</Text>
            </View>
            <Text style={styles.actionLabel}>Startup</Text>
          </TouchableOpacity>
        </View>

        {/* Trust Score */}
        <Text style={styles.sectionLabel}>Trust Score</Text>
        <View style={styles.trustScoreContainer}>
          <TrustScoreRing percentage={trustScore} />
        </View>

        {/* Your Status */}
        <Text style={styles.sectionLabel}>Your Status</Text>

        {/* Gam3ya Status Card */}
        {activeGameya ? (
          <TouchableOpacity style={styles.statusCard} onPress={() => router.push('/gam3ya')}>
            <Text style={styles.statusAmount}>
              {formatCurrency(activeGameya.contribution_amount * activeGameya.duration_months)} Gam3ya
            </Text>
            <Text style={styles.statusSubtitle}>
              {formatCurrency(activeGameya.contribution_amount)}/month
            </Text>
            <Text style={styles.statusInfo}>
              Payout: {activeGameya.next_payout_date ? formatDate(activeGameya.next_payout_date) : 'TBD'}
            </Text>
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <LinearGradient
                  colors={['#4F8EF7', '#5B9EF7']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[styles.progressFill, { width: `${activeGameya.progress}%` }]}
                />
              </View>
              <Text style={styles.progressLabel}>
                {activeGameya.current_round}/{activeGameya.duration_months} Months
              </Text>
            </View>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.statusCard} onPress={() => router.push('/gam3ya')}>
            <Text style={styles.emptyStatusText}>No active Gam3ya</Text>
            <Text style={styles.emptyStatusSubtext}>Tap to join a savings circle</Text>
          </TouchableOpacity>
        )}

        {/* Loan Status Card */}
        {activeLoan ? (
          <TouchableOpacity style={styles.statusCard} onPress={() => router.push('/microloan')}>
            <Text style={styles.statusAmount}>{formatCurrency(activeLoan.amount)} Loan</Text>
            <Text style={[styles.statusSubtitle, { color: '#8B5CF6' }]}>
              {formatCurrency(activeLoan.remaining)} remaining
            </Text>
            <Text style={styles.statusInfo}>
              Next payment: {activeLoan.next_payment_date ? formatDate(activeLoan.next_payment_date) : 'TBD'}
            </Text>
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <LinearGradient
                  colors={['#8B6CEF', '#A78BFA']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[styles.progressFill, { width: `${activeLoan.progress}%` }]}
                />
              </View>
              <Text style={styles.progressLabel}>{activeLoan.progress}% Complete</Text>
            </View>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.statusCard} onPress={() => router.push('/microloan')}>
            <Text style={styles.emptyStatusText}>No active Loan</Text>
            <Text style={styles.emptyStatusSubtext}>Tap to apply for a microloan</Text>
          </TouchableOpacity>
        )}

        {/* Activity & Alerts */}
        <Text style={styles.sectionLabel}>Activity & Alerts</Text>
        {recentTransactions.length > 0 ? (
          recentTransactions.map((transaction, index) => (
            <View key={index} style={styles.activityCard}>
              <Text style={styles.activityText}>
                {formatTransactionType(transaction.type)} of {formatCurrency(Math.abs(transaction.amount))}
                {transaction.description ? ` - ${transaction.description}` : ''}
              </Text>
            </View>
          ))
        ) : (
          <View style={styles.activityCard}>
            <Text style={styles.activityText}>No recent activity</Text>
          </View>
        )}
      </ScrollView>

      {/* Bottom Accent Bar */}
      <LinearGradient
        colors={['#5B9EF7', '#8B6CEF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.bottomAccent}
      />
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
  headerGradient: {
    paddingTop: 50,
    paddingBottom: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  topBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  homeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarButton: {
    marginLeft: 4,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2D3748',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  notificationButton: {
    position: 'relative',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: '700',
    fontStyle: 'italic',
    color: '#3B6EF6',
    marginBottom: 20,
    marginTop: 20,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
    marginBottom: 12,
    marginTop: 8,
  },
  quickActionsCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    paddingVertical: 24,
    justifyContent: 'space-around',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  actionItem: {
    alignItems: 'center',
    gap: 8,
  },
  actionIcon: {
    width: 60,
    height: 60,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionEmoji: {
    fontSize: 28,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
  },
  trustScoreContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  statusCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  statusAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  statusSubtitle: {
    fontSize: 13,
    fontWeight: '500',
    color: '#3B82F6',
    marginBottom: 2,
  },
  statusInfo: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 12,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: '#9CA3AF',
    minWidth: 75,
    textAlign: 'right',
  },
  activityCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  activityText: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
  },
  bottomAccent: {
    height: 6,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  emptyStatusText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 4,
  },
  emptyStatusSubtext: {
    fontSize: 13,
    color: '#9CA3AF',
  },
});
