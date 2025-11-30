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
  Alert,
  Platform,
} from 'react-native';
import Slider from '@react-native-community/slider';
import * as DocumentPicker from 'expo-document-picker';

import PrimaryButton from '@/components/primary-button';
import { applyForLoanWithDocuments } from '@/services/loansApi';

export default function ApplyLoanScreen() {
  const router = useRouter();
  const [loanAmount, setLoanAmount] = useState(5250);
  const [purpose, setPurpose] = useState('');
  const [repaymentPeriod, setRepaymentPeriod] = useState<3 | 6 | 12>(6);
  const [loading, setLoading] = useState(false);
  const [nationalIdFile, setNationalIdFile] = useState<DocumentPicker.DocumentPickerResult | null>(null);
  const [proofOfSavingsFile, setProofOfSavingsFile] = useState<DocumentPicker.DocumentPickerResult | null>(null);

  // Handle National ID upload
  const handleNationalIdUpload = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setNationalIdFile(result);
        Alert.alert('Success', 'National ID uploaded successfully');
      }
    } catch (error) {
      console.error('Error picking document:', error);
      Alert.alert('Error', 'Failed to upload document. Please try again.');
    }
  };

  // Handle Proof of Savings upload
  const handleProofOfSavingsUpload = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setProofOfSavingsFile(result);
        Alert.alert('Success', 'Proof of Savings uploaded successfully');
      }
    } catch (error) {
      console.error('Error picking document:', error);
      Alert.alert('Error', 'Failed to upload document. Please try again.');
    }
  };

  const handleApplyLoan = async () => {
    if (!purpose.trim()) {
      Alert.alert('Error', 'Please enter the purpose of the loan');
      return;
    }

    if (loanAmount < 500) {
      Alert.alert('Error', 'Minimum loan amount is LE 500');
      return;
    }

    if (!nationalIdFile || nationalIdFile.canceled || !nationalIdFile.assets || nationalIdFile.assets.length === 0) {
      Alert.alert('Error', 'Please upload your National ID (PDF format)');
      return;
    }

    if (!proofOfSavingsFile || proofOfSavingsFile.canceled || !proofOfSavingsFile.assets || proofOfSavingsFile.assets.length === 0) {
      Alert.alert('Error', 'Please upload Proof of Savings (PDF format)');
      return;
    }

    setLoading(true);
    try {
      // Prepare file objects for upload
      const nationalIdAsset = nationalIdFile.assets[0];
      const proofOfSavingsAsset = proofOfSavingsFile.assets[0];

      // Prepare file objects for FormData
      // React Native FormData expects: { uri, type, name }
      const nationalIdFormData = {
        uri: nationalIdAsset.uri,
        type: nationalIdAsset.mimeType || 'application/pdf',
        name: nationalIdAsset.name || 'national_id.pdf',
      };

      const proofOfSavingsFormData = {
        uri: proofOfSavingsAsset.uri,
        type: proofOfSavingsAsset.mimeType || 'application/pdf',
        name: proofOfSavingsAsset.name || 'proof_of_savings.pdf',
      };

      console.log('Submitting loan application with:', {
        amount: loanAmount,
        purpose: purpose.trim(),
        repayment_period: repaymentPeriod,
        hasNationalId: !!nationalIdFormData,
        hasProofOfSavings: !!proofOfSavingsFormData,
      });

      const result = await applyForLoanWithDocuments(
        {
          amount: loanAmount,
          purpose: purpose.trim(),
          repayment_period: repaymentPeriod,
        },
        nationalIdFormData as any,
        proofOfSavingsFormData as any
      );
      
      console.log('Loan application successful:', result);
      Alert.alert('Success', 'Loan application submitted successfully!', [
        {
          text: 'OK',
          onPress: () => router.push('/success?type=loan'),
        },
      ]);
    } catch (error: any) {
      console.error('Loan application error details:', error);
      console.error('Error response:', error.response?.data);
      const errorMessage = error.message || 
                          error.response?.data?.detail ||
                          error.response?.data?.message ||
                          (Array.isArray(error.response?.data) ? error.response?.data.join(', ') : '') ||
                          'Failed to submit loan application';
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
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
        <Text style={styles.headerTitle}>Apply for Loan</Text>
      </View>

      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Loan Amount Section */}
        <View style={styles.loanAmountCard}>
          <View style={styles.loanAmountHeader}>
            <Text style={styles.loanAmountLabel}>Loan Amount</Text>
            <Text style={styles.loanAmountValue}>LE {loanAmount.toLocaleString()}</Text>
          </View>
          
          {/* Functional Slider */}
          <View style={styles.sliderContainer}>
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={30000}
              value={loanAmount}
              onValueChange={setLoanAmount}
              step={100}
              minimumTrackTintColor="#3B82F6"
              maximumTrackTintColor="#E5E7EB"
              thumbTintColor="#3B82F6"
            />
            <View style={styles.sliderLabels}>
              <Text style={styles.sliderLabel}>LE 0</Text>
              <Text style={styles.sliderLabel}>LE 30K</Text>
            </View>
          </View>
        </View>

        {/* Repayment Period */}
        <View style={styles.fieldSection}>
          <Text style={styles.fieldLabel}>Repayment Period</Text>
          <View style={styles.periodOptions}>
            {([3, 6, 12] as const).map((period) => (
              <TouchableOpacity
                key={period}
                style={[
                  styles.periodOption,
                  repaymentPeriod === period && styles.periodOptionActive,
                ]}
                onPress={() => setRepaymentPeriod(period)}
              >
                <Text
                  style={[
                    styles.periodOptionText,
                    repaymentPeriod === period && styles.periodOptionTextActive,
                  ]}
                >
                  {period} Months
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Purpose of the loan */}
        <View style={styles.fieldSection}>
          <Text style={styles.fieldLabel}>Purpose of the loan</Text>
          <View style={styles.textAreaContainer}>
            <TextInput
              style={styles.textArea}
              placeholder="eg., Starting a small business, home renovation....."
              placeholderTextColor="#9CA3AF"
              value={purpose}
              onChangeText={setPurpose}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
        </View>

        {/* Documentation Upload */}
        <View style={styles.fieldSection}>
          <Text style={styles.fieldLabel}>Documentation Upload</Text>
          
          {/* National ID */}
          <View style={styles.documentRow}>
            <View style={styles.documentIconBlue}>
              <Ionicons name="person" size={18} color="#FFFFFF" />
            </View>
            <View style={styles.documentInfo}>
              <Text style={styles.documentName}>National ID</Text>
              {nationalIdFile && !nationalIdFile.canceled && nationalIdFile.assets && nationalIdFile.assets.length > 0 && (
                <Text style={styles.documentStatus}>
                  ✓ {nationalIdFile.assets[0].name || 'Uploaded'}
                </Text>
              )}
            </View>
            <TouchableOpacity style={styles.uploadButton} onPress={handleNationalIdUpload}>
              <Ionicons name="cloud-upload-outline" size={16} color="#FFFFFF" />
              <Text style={styles.uploadText}>
                {nationalIdFile && !nationalIdFile.canceled ? 'Change' : 'Upload'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Proof of Savings */}
          <View style={styles.documentRow}>
            <View style={styles.documentIconBlue}>
              <Ionicons name="logo-usd" size={18} color="#FFFFFF" />
            </View>
            <View style={styles.documentInfo}>
              <Text style={styles.documentName}>Proof of Savings</Text>
              {proofOfSavingsFile && !proofOfSavingsFile.canceled && proofOfSavingsFile.assets && proofOfSavingsFile.assets.length > 0 && (
                <Text style={styles.documentStatus}>
                  ✓ {proofOfSavingsFile.assets[0].name || 'Uploaded'}
                </Text>
              )}
            </View>
            <TouchableOpacity style={styles.uploadButton} onPress={handleProofOfSavingsUpload}>
              <Ionicons name="cloud-upload-outline" size={16} color="#FFFFFF" />
              <Text style={styles.uploadText}>
                {proofOfSavingsFile && !proofOfSavingsFile.canceled ? 'Change' : 'Upload'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Apply Button */}
        <View style={styles.applyButtonContainer}>
          <PrimaryButton
            title={loading ? "Submitting..." : "Apply"}
            onPress={handleApplyLoan}
            disabled={loading}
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
  loanAmountCard: {
    backgroundColor: '#F0F7FF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  loanAmountHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  loanAmountLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  loanAmountValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#3B82F6',
  },
  sliderContainer: {
    marginTop: 8,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  sliderLabel: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  fieldSection: {
    marginBottom: 24,
  },
  fieldLabel: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 12,
  },
  dropdown: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  dropdownText: {
    fontSize: 15,
    color: '#1F2937',
  },
  periodOptions: {
    flexDirection: 'row',
    gap: 12,
  },
  periodOption: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  periodOptionActive: {
    borderColor: '#3B82F6',
    backgroundColor: '#EBF5FF',
  },
  periodOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  periodOptionTextActive: {
    color: '#3B82F6',
  },
  textAreaContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 16,
    minHeight: 100,
  },
  textArea: {
    fontSize: 14,
    color: '#1F2937',
    lineHeight: 20,
  },
  documentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  documentIconBlue: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  documentInfo: {
    flex: 1,
    marginLeft: 14,
  },
  documentName: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  documentStatus: {
    fontSize: 12,
    color: '#10B981',
    fontWeight: '600',
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3B82F6',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    gap: 6,
  },
  uploadText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  applyButtonContainer: {
    marginTop: 8,
  },
  bottomAccent: {
    height: 6,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
});

