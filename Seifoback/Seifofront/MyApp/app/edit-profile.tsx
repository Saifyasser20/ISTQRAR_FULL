import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, useFocusEffect } from 'expo-router';
import React, { useState, useEffect, useCallback } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from 'react-native';
import { getCurrentUser, getProfile, User } from '@/services/authApi';
import { extractBirthDateFromNationalId } from '@/utils/nationalId';

export default function EditProfileScreen() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [birthDate, setBirthDate] = useState<{ day: string; month: string; year: string } | null>(null);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
  });

  const fetchUserData = async () => {
    try {
      setLoading(true);
      // Try to get from storage first (faster)
      let userData = await getCurrentUser();
      
      // Always fetch fresh data from API to ensure we have the latest info
      try {
        const freshData = await getProfile();
        userData = freshData;
      } catch (apiError) {
        // If API fails, use stored data
        if (!userData) {
          throw apiError;
        }
      }
      
      setUser(userData);
      
      // Update form data with user information
      const fullName = userData?.name || 
        (userData?.first_name && userData?.last_name 
          ? `${userData.first_name} ${userData.last_name}` 
          : userData?.first_name || userData?.username || '');
      
      // Extract birth date from National ID
      console.log('National ID from user data:', userData?.national_id);
      console.log('National ID length:', userData?.national_id?.length);
      const extractedBirthDate = extractBirthDateFromNationalId(userData?.national_id);
      console.log('Extracted birth date:', extractedBirthDate);
      if (!extractedBirthDate && userData?.national_id) {
        console.error('Failed to extract birth date. National ID:', userData.national_id);
      }
      
      // Set birth date only if successfully extracted
      setBirthDate(extractedBirthDate);
      
      // Update form data
      setFormData({
        fullName: fullName,
        email: userData?.email || '',
        phone: userData?.phone_number || '',
      });
    } catch (error) {
      console.error('Failed to fetch user data:', error);
      // Try to get from storage as fallback
      const storedUser = await getCurrentUser();
      if (storedUser) {
        setUser(storedUser);
        const fullName = storedUser?.name || 
          (storedUser?.first_name && storedUser?.last_name 
            ? `${storedUser.first_name} ${storedUser.last_name}` 
            : storedUser?.first_name || storedUser?.username || '');
        
        // Extract birth date from National ID
        console.log('National ID from stored user:', storedUser?.national_id);
        const extractedBirthDate = extractBirthDateFromNationalId(storedUser?.national_id);
        console.log('Extracted birth date from stored user:', extractedBirthDate);
        
        // Set birth date only if successfully extracted
        setBirthDate(extractedBirthDate);
        
        // Update form data
        setFormData({
          fullName: fullName,
          email: storedUser?.email || '',
          phone: storedUser?.phone_number || '',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, []);

  // Refresh user data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchUserData();
    }, [])
  );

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

          <TouchableOpacity 
            style={styles.notificationButton}
            onPress={() => router.push('/notifications')}
          >
            <Ionicons name="notifications-outline" size={22} color="#6B7280" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Header Card */}
      <View style={styles.headerCard}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="#374151" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Profile Avatar */}
        <View style={styles.profileSection}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={40} color="#9CA3AF" />
          </View>
          {loading ? (
            <ActivityIndicator size="small" color="#6B7280" style={{ marginTop: 8 }} />
          ) : (
            <Text style={styles.profileName}>
              {formData.fullName || user?.username || user?.email || 'User'}
            </Text>
          )}
        </View>

        {/* Form Fields */}
        <View style={styles.fieldsContainer}>
          {/* Full Name */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Full Name</Text>
            <View style={styles.fieldRow}>
              <Ionicons name="person-outline" size={20} color="#9CA3AF" />
              {loading ? (
                <ActivityIndicator size="small" color="#9CA3AF" />
              ) : (
                <Text style={styles.fieldValue}>
                  {formData.fullName || user?.username || 'Not set'}
                </Text>
              )}
            </View>
            <View style={styles.fieldDivider} />
          </View>

          {/* Email Address */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Email Address</Text>
            <View style={styles.fieldRow}>
              <Ionicons name="mail-outline" size={20} color="#9CA3AF" />
              {loading ? (
                <ActivityIndicator size="small" color="#9CA3AF" />
              ) : (
                <Text style={styles.fieldValue}>
                  {formData.email || user?.email || 'Not set'}
                </Text>
              )}
            </View>
            <View style={styles.fieldDivider} />
          </View>

          {/* Phone Number */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Phone Number</Text>
            <View style={styles.fieldRow}>
              <Ionicons name="call-outline" size={20} color="#9CA3AF" />
              {loading ? (
                <ActivityIndicator size="small" color="#9CA3AF" />
              ) : (
                <Text style={styles.fieldValue}>
                  {formData.phone || user?.phone_number || 'Not set'}
                </Text>
              )}
            </View>
            <View style={styles.fieldDivider} />
          </View>

          {/* Birth Date - Extracted from National ID */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Birth Date</Text>
            {loading ? (
              <View style={styles.dateRow}>
                <View style={styles.dateBox}>
                  <ActivityIndicator size="small" color="#9CA3AF" />
                </View>
                <View style={styles.dateBoxWide}>
                  <ActivityIndicator size="small" color="#9CA3AF" />
                </View>
                <View style={styles.dateBox}>
                  <ActivityIndicator size="small" color="#9CA3AF" />
                </View>
              </View>
            ) : birthDate ? (
              <View style={styles.dateRow}>
                <View style={styles.dateBox}>
                  <Text style={styles.dateValue}>{birthDate.day}</Text>
                </View>
                <View style={styles.dateBoxWide}>
                  <Text style={styles.dateValue}>{birthDate.month}</Text>
                </View>
                <View style={styles.dateBox}>
                  <Text style={styles.dateValue}>{birthDate.year}</Text>
                </View>
              </View>
            ) : (
              <View style={styles.fieldRow}>
                <Ionicons name="calendar-outline" size={20} color="#9CA3AF" />
                <Text style={styles.fieldValue}>
                  {user?.national_id 
                    ? (user.national_id.length === 14 
                        ? 'Unable to extract from National ID' 
                        : `National ID must be 14 digits (found ${user.national_id.length})`)
                    : 'National ID not available'}
                </Text>
              </View>
            )}
            <View style={styles.fieldDivider} />
          </View>

          {/* Recover Password */}
          <TouchableOpacity 
            style={styles.recoverButton}
            onPress={() => router.push('/recover-password')}
          >
            <Text style={styles.recoverText}>Recover Password</Text>
          </TouchableOpacity>
        </View>

        {/* Joined Date */}
        <Text style={styles.joinedText}>Joined 28 Nov 2025</Text>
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
  notificationButton: {
    position: 'relative',
  },
  headerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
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
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  headerPlaceholder: {
    width: 36,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  profileSection: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  profileName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  fieldsContainer: {
    marginTop: 16,
  },
  fieldGroup: {
    marginBottom: 20,
  },
  fieldLabel: {
    fontSize: 13,
    color: '#9CA3AF',
    marginBottom: 8,
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingBottom: 12,
  },
  fieldValue: {
    fontSize: 15,
    color: '#374151',
  },
  fieldDivider: {
    height: 1,
    backgroundColor: '#F3F4F6',
  },
  dateRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  dateBox: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  dateBoxWide: {
    flex: 2,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  dateValue: {
    fontSize: 15,
    color: '#374151',
  },
  recoverButton: {
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  recoverText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
  },
  joinedText: {
    fontSize: 14,
    color: '#3B82F6',
    textAlign: 'center',
    marginTop: 24,
  },
  bottomAccent: {
    height: 6,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
});
