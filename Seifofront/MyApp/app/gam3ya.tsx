import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState, useEffect, useCallback } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';

import { 
  getActiveGameyas, 
  getGameyas, 
  getMyGameyas,
  joinGameya, 
  contributeToGameya,
  ActiveGameya, 
  Gameya,
  MyGameya,
} from '@/services/gameyaApi';

export default function Gam3yaScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'active' | 'available' | 'history'>('active');
  const [sortBy, setSortBy] = useState<'amount' | 'duration'>('amount');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeCircles, setActiveCircles] = useState<ActiveGameya[]>([]);
  const [availableGameyas, setAvailableGameyas] = useState<Gameya[]>([]);
  const [myGameyas, setMyGameyas] = useState<MyGameya[]>([]);

  const fetchData = useCallback(async () => {
    try {
      const [activeData, availableData, myData] = await Promise.all([
        getActiveGameyas(),
        getGameyas(),
        getMyGameyas(),
      ]);
      setActiveCircles(activeData);
      setAvailableGameyas(availableData.results || []);
      setMyGameyas(myData);
    } catch (error) {
      console.error('Failed to fetch gameya data:', error);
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

  const handleJoinGameya = async (gameyaId: number) => {
    try {
      await joinGameya(gameyaId);
      Alert.alert('Success', 'You have joined the Gam3ya!');
      fetchData();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to join Gam3ya');
    }
  };

  const handleContribute = async (gameyaId: number) => {
    try {
      const result = await contributeToGameya(gameyaId);
      if (result.gameya_updated) {
        Alert.alert('Success', `Contribution successful! Round ${result.new_round} started.`);
      } else {
        Alert.alert('Success', 'Contribution successful!');
      }
      // Refresh data to show updated progress and status
      fetchData();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to contribute');
    }
  };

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
        <Text style={styles.headerTitle}>My Gam3ya Circles</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'active' && styles.tabActive]}
          onPress={() => setActiveTab('active')}
        >
          <Text style={[styles.tabText, activeTab === 'active' && styles.tabTextActive]}>
            Active Circles
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'available' && styles.tabActive]}
          onPress={() => setActiveTab('available')}
        >
          <Text style={[styles.tabText, activeTab === 'available' && styles.tabTextActive]}>
            Available to Join
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'history' && styles.tabActive]}
          onPress={() => setActiveTab('history')}
        >
          <Text style={[styles.tabText, activeTab === 'history' && styles.tabTextActive]}>
            History
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3B82F6" />
          <Text style={styles.loadingText}>Loading Gam3ya data...</Text>
        </View>
      ) : (
      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#3B82F6']} />
        }
      >
        {/* Active Circles Tab */}
        {activeTab === 'active' && (
          <>
            {activeCircles.length > 0 ? (
              activeCircles.map((circle) => (
                <View key={circle.gameya_id} style={styles.circleCard}>
                  <View style={styles.cardHeader}>
                    <Text style={styles.circleAmount}>
                      LE {parseFloat(circle.total_amount).toLocaleString()} Circle
                    </Text>
                    {circle.is_user_next && (
                      <View style={styles.payoutBadge}>
                        <Text style={styles.payoutBadgeText}>Your Payout Soon</Text>
                      </View>
                    )}
                  </View>
                  
                  <Text style={styles.circleMonthly}>
                    LE {parseFloat(circle.monthly_amount).toLocaleString()}/ month
                  </Text>
                  
                  <View style={styles.progressSection}>
                    <Text style={styles.progressLabel}>Progress</Text>
                    <Text style={styles.progressValue}>
                      {circle.progress}
                    </Text>
                  </View>
                  
                  <View style={styles.progressBar}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${(circle.current_round / circle.duration_months) * 100}%`,
                        },
                      ]}
                    />
                  </View>
                  
                  <Text style={styles.payoutText}>
                    Next Payout: {circle.next_payout_date ? new Date(circle.next_payout_date).toLocaleDateString() : 'TBD'}
                  </Text>
                  
                  <TouchableOpacity 
                    style={[
                      styles.contributeButton,
                      circle.contributed_this_month && styles.contributeButtonDisabled
                    ]}
                    onPress={() => handleContribute(circle.gameya_id)}
                    disabled={circle.contributed_this_month}
                  >
                    <Text style={styles.contributeButtonText}>
                      {circle.contributed_this_month ? 'Contribution Paid' : 'Pay Contribution'}
                    </Text>
                  </TouchableOpacity>
                  
                  {/* Show message if payout date has passed */}
                  {circle.next_payout_date && new Date(circle.next_payout_date) <= new Date() && !circle.contributed_this_month && (
                    <Text style={styles.payoutDueText}>
                      Payout date has arrived - Please pay for the next round
                    </Text>
                  )}
                </View>
              ))
            ) : (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No active Gam3ya circles</Text>
                <Text style={styles.emptySubtext}>Join a circle from the Available tab</Text>
              </View>
            )}
          </>
        )}

        {/* Available to Join Tab */}
        {activeTab === 'available' && (
          <>
            {/* Search Input */}
            <View style={styles.searchContainer}>
              <Ionicons name="search" size={20} color="#9CA3AF" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search"
                placeholderTextColor="#9CA3AF"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>

            {/* Available Circles */}
            {availableGameyas
              .filter((g) => 
                g.status === 'ACTIVE' && 
                g.name.toLowerCase().includes(searchQuery.toLowerCase())
              )
              .sort((a, b) => 
                sortBy === 'amount' 
                  ? parseFloat(b.contribution_amount) - parseFloat(a.contribution_amount)
                  : b.duration_months - a.duration_months
              )
              .map((gameya) => (
                <TouchableOpacity 
                  key={gameya.id} 
                  style={styles.availableCard}
                  onPress={() => router.push(`/gam3ya-detail?id=${gameya.id}`)}
                >
                  <View style={styles.availableCardHeader}>
                    <Text style={styles.availableAmount}>
                      {gameya.name}
                    </Text>
                    <TouchableOpacity 
                      style={styles.joinButton}
                      onPress={() => handleJoinGameya(gameya.id)}
                    >
                      <Text style={styles.joinButtonText}>Join</Text>
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.availableMonthly}>
                    LE {parseFloat(gameya.contribution_amount).toLocaleString()}/ month • {gameya.duration_months} months
                  </Text>
                  <Text style={styles.slotsText}>
                    Slots: {gameya.total_members}/{gameya.max_members || '∞'} Members
                  </Text>
                </TouchableOpacity>
              ))
            }

            {availableGameyas.filter(g => g.status === 'ACTIVE').length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No available Gam3ya circles</Text>
              </View>
            )}

            {/* Sort Buttons */}
            <View style={styles.sortButtons}>
              <TouchableOpacity
                style={[
                  styles.sortButton,
                  sortBy === 'amount' && styles.sortButtonActive,
                ]}
                onPress={() => setSortBy('amount')}
              >
                <Text
                  style={[
                    styles.sortButtonText,
                    sortBy === 'amount' && styles.sortButtonTextActive,
                  ]}
                >
                  By Amount
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.sortButton,
                  sortBy === 'duration' && styles.sortButtonActive,
                ]}
                onPress={() => setSortBy('duration')}
              >
                <Text
                  style={[
                    styles.sortButtonText,
                    sortBy === 'duration' && styles.sortButtonTextActive,
                  ]}
                >
                  By Duration
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <>
            {/* Circle Visualization */}
            <View style={styles.circleVisualization}>
              <View style={styles.outerRing}>
                {/* Progress Arc */}
                <View style={styles.progressArc} />
                
                {/* Member avatars around the circle */}
                {[0, 1, 2, 3, 4, 5, 6, 7].map((index) => {
                  const angle = (index * 45 - 90) * (Math.PI / 180);
                  const radius = 70;
                  const x = Math.cos(angle) * radius;
                  const y = Math.sin(angle) * radius;
                  return (
                    <View
                      key={index}
                      style={[
                        styles.memberAvatar,
                        {
                          transform: [
                            { translateX: x },
                            { translateY: y },
                          ],
                        },
                      ]}
                    >
                      <Ionicons name="person" size={14} color="#93C5FD" />
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Payout Date */}
            <Text style={styles.payoutDateText}>Your Payout Date December 20th</Text>

            {/* Contribution History */}
            <Text style={styles.historyLabel}>Contribution History</Text>

            {/* History Card 1 - Unpaid */}
            <View style={styles.historyCard}>
              <View style={styles.historyCardLeft}>
                <View style={styles.historyRow}>
                  <Text style={styles.historyDateLabel}>Date:</Text>
                  <Text style={styles.historyDateValue}>Nov 1st</Text>
                </View>
                <Text style={styles.historyStatus}>Status</Text>
              </View>
              <View style={styles.historyCardRight}>
                <Text style={styles.historyAmount}>Amount : LE 5000</Text>
                <TouchableOpacity style={styles.payNowButton}>
                  <Text style={styles.payNowText}>Pay Now</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* History Card 2 - Paid */}
            <View style={styles.historyCard}>
              <View style={styles.historyCardLeft}>
                <View style={styles.historyRow}>
                  <Text style={styles.historyDateLabel}>Date:</Text>
                  <Text style={styles.historyDateValue}>Nov 1st</Text>
                </View>
                <Text style={styles.historyStatus}>Status</Text>
              </View>
              <View style={styles.historyCardRight}>
                <Text style={styles.historyAmountPaid}>Amount Paid</Text>
              </View>
            </View>
          </>
        )}
      </ScrollView>
      )}

      {/* Bottom Accent Bar */}
      <LinearGradient
        colors={['#5AA7FF', '#6A65F0']}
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
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 8,
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: '#1F2937',
  },
  tabText: {
    fontSize: 13,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  tabTextActive: {
    color: '#1F2937',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  scrollContent: {
    paddingTop: 20,
    paddingBottom: 20,
  },
  // Active Circles Styles
  circleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  circleAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
  },
  payoutBadge: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  payoutBadgeText: {
    fontSize: 11,
    color: '#3B82F6',
    fontWeight: '500',
  },
  circleMonthly: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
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
    backgroundColor: '#3B82F6',
    borderRadius: 5,
  },
  payoutText: {
    fontSize: 13,
    color: '#3B82F6',
  },
  // Available to Join Styles
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 20,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#1F2937',
  },
  availableCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  availableAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  availableMonthly: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 8,
  },
  slotsText: {
    fontSize: 14,
    color: '#6B7280',
  },
  sortButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginTop: 20,
    paddingBottom: 20,
  },
  sortButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  sortButtonActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  sortButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  sortButtonTextActive: {
    color: '#FFFFFF',
  },
  // History Tab Styles
  circleVisualization: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 30,
  },
  outerRing: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 3,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  progressArc: {
    position: 'absolute',
    top: -3,
    left: 30,
    width: 100,
    height: 50,
    borderTopWidth: 4,
    borderTopColor: '#3B82F6',
    borderTopLeftRadius: 50,
    borderTopRightRadius: 50,
  },
  memberAvatar: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#EBF5FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  payoutDateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 24,
  },
  historyLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 12,
  },
  historyCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  historyCardLeft: {
    flex: 1,
  },
  historyCardRight: {
    alignItems: 'flex-end',
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  historyDateLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  historyDateValue: {
    fontSize: 14,
    color: '#6B7280',
  },
  historyStatus: {
    fontSize: 13,
    color: '#9CA3AF',
  },
  historyAmount: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 8,
  },
  historyAmountPaid: {
    fontSize: 13,
    color: '#9CA3AF',
  },
  payNowButton: {
    backgroundColor: '#FCD34D',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  payNowText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1F2937',
  },
  // Empty State
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#9CA3AF',
  },
  emptySubtext: {
    fontSize: 13,
    color: '#D1D5DB',
    marginTop: 4,
  },
  bottomAccent: {
    height: 6,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6B7280',
  },
  contributeButton: {
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  contributeButtonDisabled: {
    backgroundColor: '#9CA3AF',
    opacity: 0.6,
  },
  contributeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  payoutDueText: {
    fontSize: 12,
    color: '#F59E0B',
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 8,
  },
  availableCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  joinButton: {
    backgroundColor: '#10B981',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  joinButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
