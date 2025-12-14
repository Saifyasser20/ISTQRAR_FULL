import AppHeader from '@/components/app-header';
import BottomNav from '@/components/bottom-nav';
import { AppColors } from '@/constants/theme';
import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ExploreScreen() {
  const router = useRouter();

  const exploreOptions = [
    { id: 'gam3ya', title: 'Gam3ya Circles', description: 'Join savings circles', icon: '📊', route: '/gam3ya' },
    { id: 'microloan', title: 'Microloans', description: 'Apply for small loans', icon: '🏢', route: '/microloan' },
    { id: 'startup', title: 'Startup Support', description: 'Grants and resources', icon: '🚀', route: '/startup' },
    { id: 'wallet', title: 'Wallet', description: 'Manage your money', icon: '💳', route: '/wallet' },
  ];

  return (
    <View style={styles.container}>
      <AppHeader title="Explore" />
      <ScrollView style={styles.content}>
        {exploreOptions.map((option) => (
          <TouchableOpacity
            key={option.id}
            style={styles.optionCard}
            onPress={() => router.push(option.route as any)}
          >
            <Text style={styles.optionIcon}>{option.icon}</Text>
            <View style={styles.optionContent}>
              <Text style={styles.optionTitle}>{option.title}</Text>
              <Text style={styles.optionDescription}>{option.description}</Text>
            </View>
          </TouchableOpacity>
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
  optionCard: {
    flexDirection: 'row',
    backgroundColor: AppColors.white,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  optionIcon: {
    fontSize: 40,
    marginRight: 16,
  },
  optionContent: {
    flex: 1,
    justifyContent: 'center',
  },
  optionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: AppColors.black,
    marginBottom: 4,
  },
  optionDescription: {
    fontSize: 14,
    color: AppColors.gray,
  },
});