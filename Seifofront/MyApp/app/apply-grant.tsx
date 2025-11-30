import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import PrimaryButton from '@/components/primary-button';

export default function ApplyGrantScreen() {
  const router = useRouter();
  const [businessName, setBusinessName] = useState('');
  const [businessDescription, setBusinessDescription] = useState('');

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
        <Text style={styles.headerTitle}>Grant Application</Text>
      </View>

      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Title Section */}
        <Text style={styles.pageTitle}>Request Larger Financing</Text>
        <Text style={styles.pageSubtitle}>
          Request larger financing to scale or launch your new business venture
        </Text>

        {/* Business Name */}
        <View style={styles.fieldSection}>
          <Text style={styles.fieldLabel}>Business Name</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Innovate Inc."
            placeholderTextColor="#9CA3AF"
            value={businessName}
            onChangeText={setBusinessName}
          />
        </View>

        {/* Business Description */}
        <View style={styles.fieldSection}>
          <Text style={styles.fieldLabel}>Business Description</Text>
          <View style={styles.textAreaContainer}>
            <TextInput
              style={styles.textArea}
              placeholder="Briefly describe your business, the problems you solve and your target market."
              placeholderTextColor="#9CA3AF"
              value={businessDescription}
              onChangeText={setBusinessDescription}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
        </View>

        {/* Upload Section */}
        <View style={styles.fieldSection}>
          <Text style={styles.fieldLabel}>Updated Business Plan(optional)</Text>
          <TouchableOpacity style={styles.uploadBox}>
            <Ionicons name="cloud-upload-outline" size={24} color="#3B82F6" />
            <Text style={styles.uploadText}>Click to upload</Text>
            <Text style={styles.uploadHint}>PDF, DOCX(max 5MB)</Text>
          </TouchableOpacity>
        </View>

        {/* Submit Button */}
        <View style={styles.buttonContainer}>
          <PrimaryButton
            title="Submit Application"
            onPress={() => router.push('/success?type=grant')}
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
    paddingHorizontal: 20,
  },
  scrollContent: {
    paddingTop: 20,
    paddingBottom: 20,
  },
  pageTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
  },
  pageSubtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    lineHeight: 20,
    marginBottom: 24,
  },
  fieldSection: {
    marginBottom: 24,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 10,
  },
  textInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: '#1F2937',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  textAreaContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 16,
    minHeight: 120,
  },
  textArea: {
    fontSize: 14,
    color: '#1F2937',
    lineHeight: 20,
  },
  uploadBox: {
    borderWidth: 2,
    borderColor: '#DBEAFE',
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 30,
    alignItems: 'center',
    backgroundColor: '#FAFBFF',
  },
  uploadText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#3B82F6',
    marginTop: 10,
    marginBottom: 4,
  },
  uploadHint: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  buttonContainer: {
    marginTop: 16,
  },
  bottomAccent: {
    height: 6,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
});

