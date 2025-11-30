import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppColors } from '@/constants/theme';
import AppHeader from '@/components/app-header';
import BottomNav from '@/components/bottom-nav';
import { signOut } from '@/services/authApi';

export default function SettingsScreen() {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await signOut();
      // Dismiss all modals/overlays and reset navigation stack
      router.dismissAll();
      // Replace with signin and prevent back navigation
      router.replace('/signin');
    } catch (error) {
      console.error('Logout error:', error);
      Alert.alert('Error', 'Failed to sign out. Please try again.');
    }
  };

  return (
    <View style={styles.container}>
      <AppHeader title="Settings" showBack />
      <ScrollView style={styles.content}>
        <Text style={styles.sectionTitle}>Settings</Text>
        
        {/* Account Section */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Account</Text>
          <TouchableOpacity style={styles.settingItem} onPress={() => router.push('/profile')}>
            <View style={styles.settingItemLeft}>
              <Ionicons name="person-outline" size={22} color="#6B7280" />
              <Text style={styles.settingItemText}>Profile</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#D1D5DB" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem} onPress={() => router.push('/edit-profile')}>
            <View style={styles.settingItemLeft}>
              <Ionicons name="create-outline" size={22} color="#6B7280" />
              <Text style={styles.settingItemText}>Edit Profile</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#D1D5DB" />
          </TouchableOpacity>
        </View>

        {/* Security Section */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Security</Text>
          <TouchableOpacity style={styles.settingItem} onPress={() => router.push('/recover-password')}>
            <View style={styles.settingItemLeft}>
              <Ionicons name="lock-closed-outline" size={22} color="#6B7280" />
              <Text style={styles.settingItemText}>Change Password</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#D1D5DB" />
          </TouchableOpacity>
        </View>

        {/* Preferences Section */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Preferences</Text>
          <TouchableOpacity style={styles.settingItem} onPress={() => router.push('/notifications')}>
            <View style={styles.settingItemLeft}>
              <Ionicons name="notifications-outline" size={22} color="#6B7280" />
              <Text style={styles.settingItemText}>Notifications</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#D1D5DB" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem} onPress={() => router.push('/language')}>
            <View style={styles.settingItemLeft}>
              <Ionicons name="language-outline" size={22} color="#6B7280" />
              <Text style={styles.settingItemText}>Language</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#D1D5DB" />
          </TouchableOpacity>
        </View>

        {/* Admin Section */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Admin</Text>
          <TouchableOpacity style={styles.settingItem} onPress={() => router.push('/admin')}>
            <View style={styles.settingItemLeft}>
              <Ionicons name="shield-checkmark-outline" size={22} color="#6B7280" />
              <Text style={styles.settingItemText}>Admin Panel</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#D1D5DB" />
          </TouchableOpacity>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>About</Text>
          <TouchableOpacity style={styles.settingItem} onPress={() => router.push('/help')}>
            <View style={styles.settingItemLeft}>
              <Ionicons name="help-circle-outline" size={22} color="#6B7280" />
              <Text style={styles.settingItemText}>Help & Support</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#D1D5DB" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem} onPress={() => router.push('/privacy-policy')}>
            <View style={styles.settingItemLeft}>
              <Ionicons name="shield-checkmark-outline" size={22} color="#6B7280" />
              <Text style={styles.settingItemText}>Privacy Policy</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#D1D5DB" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem} onPress={() => router.push('/terms')}>
            <View style={styles.settingItemLeft}>
              <Ionicons name="document-text-outline" size={22} color="#6B7280" />
              <Text style={styles.settingItemText}>Terms of Service</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#D1D5DB" />
          </TouchableOpacity>
        </View>

        {/* Logout Button */}
        <View style={styles.logoutSection}>
          <TouchableOpacity 
            style={styles.logoutButton} 
            onPress={handleLogout}
            activeOpacity={0.8}
          >
            <Ionicons name="log-out-outline" size={20} color="#FFFFFF" />
            <Text style={styles.logoutButtonText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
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
  sectionTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: AppColors.primary,
    marginBottom: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#9CA3AF',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  settingItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  settingItemText: {
    fontSize: 15,
    color: '#374151',
  },
  logoutSection: {
    marginTop: 32,
    marginBottom: 40,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EF4444',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
    gap: 8,
  },
  logoutButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});

