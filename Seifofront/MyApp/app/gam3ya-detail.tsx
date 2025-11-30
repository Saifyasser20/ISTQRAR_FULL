import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import PrimaryButton from '@/components/primary-button';

export default function Gam3yaDetailScreen() {
  const router = useRouter();

  const contributions = [
    { id: 1, month: 'July', title: 'July Contribution', date: 'July 24, 2024', amount: 500, status: 'paid' },
    { id: 2, month: 'August', title: 'August Contribution', date: 'August 20, 2024', amount: 500, status: 'paid' },
    { id: 3, month: 'September', title: 'September Contribution', date: 'Due September 20, 2024', amount: 500, status: 'pending' },
  ];

  // Member positions around the circle
  const memberAngles = [0, 45, 90, 135, 180, 225, 270, 315];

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
        <Text style={styles.headerTitle}>LE 5,000 Gam3ya</Text>
      </View>

      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Circle Visualization */}
        <View style={styles.circleContainer}>
          <View style={styles.circleRing}>
            {/* Center Content */}
            <View style={styles.centerContent}>
              <Text style={styles.payoutLabel}>Your Payout</Text>
              <Text style={styles.payoutDate}>Nov 20th</Text>
            </View>

            {/* Member Avatars */}
            {memberAngles.map((angle, index) => {
              const radian = (angle - 90) * (Math.PI / 180);
              const radius = 85;
              const x = Math.cos(radian) * radius;
              const y = Math.sin(radian) * radius;
              const isHighlighted = index === 0; // First member highlighted

              return (
                <View
                  key={index}
                  style={[
                    styles.memberAvatar,
                    isHighlighted && styles.memberAvatarHighlighted,
                    {
                      transform: [
                        { translateX: x },
                        { translateY: y },
                      ],
                    },
                  ]}
                >
                  <Ionicons 
                    name="person" 
                    size={16} 
                    color={isHighlighted ? '#22C55E' : '#93C5FD'} 
                  />
                </View>
              );
            })}
          </View>
        </View>

        {/* Contribution History */}
        <View style={styles.historySection}>
          <Text style={styles.historyTitle}>Contribution History</Text>

          {contributions.map((item) => (
            <View key={item.id} style={styles.contributionRow}>
              <View style={styles.contributionLeft}>
                <View style={[
                  styles.statusIcon,
                  item.status === 'paid' ? styles.statusPaid : styles.statusPending
                ]}>
                  {item.status === 'paid' ? (
                    <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                  ) : (
                    <Ionicons name="time" size={14} color="#FFFFFF" />
                  )}
                </View>
                <View>
                  <Text style={styles.contributionTitle}>{item.title}</Text>
                  <Text style={styles.contributionDate}>{item.date}</Text>
                </View>
              </View>
              <View style={styles.contributionRight}>
                <Text style={styles.contributionAmount}>LE {item.amount}</Text>
                <Text style={[
                  styles.contributionStatus,
                  item.status === 'paid' ? styles.statusTextPaid : styles.statusTextPending
                ]}>
                  {item.status === 'paid' ? 'Paid' : 'Pending'}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Make Payment Button */}
        <View style={styles.buttonContainer}>
          <PrimaryButton
            title="Make Payment"
            onPress={() => router.push('/wallet')}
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
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  circleContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 30,
  },
  circleRing: {
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 3,
    borderColor: '#DBEAFE',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  centerContent: {
    alignItems: 'center',
  },
  payoutLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  payoutDate: {
    fontSize: 20,
    fontWeight: '700',
    color: '#22C55E',
  },
  memberAvatar: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EBF5FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  memberAvatarHighlighted: {
    backgroundColor: '#DCFCE7',
    borderColor: '#22C55E',
  },
  historySection: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 16,
  },
  contributionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  contributionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statusIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusPaid: {
    backgroundColor: '#22C55E',
  },
  statusPending: {
    backgroundColor: '#F59E0B',
  },
  contributionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  contributionDate: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  contributionRight: {
    alignItems: 'flex-end',
  },
  contributionAmount: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  contributionStatus: {
    fontSize: 12,
    fontWeight: '500',
  },
  statusTextPaid: {
    color: '#22C55E',
  },
  statusTextPending: {
    color: '#F59E0B',
  },
  buttonContainer: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  bottomAccent: {
    height: 6,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
});

