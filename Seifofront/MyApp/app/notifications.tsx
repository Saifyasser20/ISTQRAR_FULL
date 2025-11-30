import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { AppColors } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import AppHeader from '@/components/app-header';
import BottomNav from '@/components/bottom-nav';

export default function NotificationsScreen() {
  const notifications = [
    {
      id: 1,
      icon: 'alert-circle',
      iconColor: AppColors.error,
      message: 'Your gam3eya monthly contribution LE 250 is due today.',
    },
    {
      id: 2,
      icon: 'checkmark-circle',
      iconColor: AppColors.success,
      message: 'Your loan installment of LE 420 has been successfully received.',
    },
    {
      id: 3,
      icon: 'thumbs-up',
      iconColor: AppColors.primary,
      message: "You've reached 60% of your funding goal. Keep going!",
    },
  ];

  return (
    <View style={styles.container}>
      <AppHeader title="Notifications" showBack />
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {notifications.map((notification) => (
          <View key={notification.id} style={styles.notificationCard}>
            <View
              style={[
                styles.iconContainer,
                { backgroundColor: notification.iconColor + '20' },
              ]}
            >
              <Ionicons
                name={notification.icon as any}
                size={24}
                color={notification.iconColor}
              />
            </View>
            <Text style={styles.notificationText}>{notification.message}</Text>
          </View>
        ))}
      </ScrollView>
      <BottomNav />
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
  notificationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  notificationText: {
    flex: 1,
    fontSize: 14,
    color: AppColors.grayDark,
    lineHeight: 20,
  },
});

