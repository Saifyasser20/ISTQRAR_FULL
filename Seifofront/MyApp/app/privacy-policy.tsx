import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import PrimaryButton from '@/components/primary-button';

export default function PrivacyPolicyScreen() {
  const router = useRouter();
  const [accepted, setAccepted] = useState(false);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color="#5F7AF0" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Privacy Policy</Text>
      </View>

      {/* Content Card */}
      <View style={styles.card}>
        <ScrollView 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Section 1 */}
          <Text style={styles.sectionTitle}>1. User Agreement Clause</Text>
          <Text style={styles.paragraph}>
            By accessing or using this application, you agree to the terms outlined in our Privacy
            Policy and User Agreement. All content, including designs, layouts, and interactions, is
            protected under intellectual property rights and may not be reproduced without
            permission.
          </Text>

          {/* Section 2 */}
          <Text style={styles.sectionTitle}>2. Feature Disclaimer Clause</Text>
          <Text style={styles.quotedParagraph}>
            "This demo version showcases limited features of the design interface. Final layouts and
            functionalities may differ in the full release version based on user feedback and
            iterative design improvements.
          </Text>
          <Text style={styles.paragraph}>
            This demo version showcases limited features of the design interface. Final layouts and
            functionalities may differ in the full release version based on user feedback and
            iterative design improvements.
          </Text>
        </ScrollView>

        {/* Checkbox */}
        <TouchableOpacity 
          style={styles.checkboxRow} 
          onPress={() => setAccepted(!accepted)}
          activeOpacity={0.7}
        >
          <View style={[styles.checkbox, accepted && styles.checkboxChecked]}>
            {accepted && <Ionicons name="checkmark" size={14} color="white" />}
          </View>
          <Text style={styles.checkboxLabel}>
            I have read and agree to the <Text style={styles.linkText}>Terms and Conditions</Text>
            {'\n'}and <Text style={styles.linkText}>Privacy Policy</Text>
          </Text>
        </TouchableOpacity>

        {/* Done Button */}
        <PrimaryButton
          title="Done"
          onPress={() => router.back()}
          disabled={!accepted}
        />
      </View>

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
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -10,
  },
  headerTitle: {
    flex: 1,
    fontSize: 22,
    fontWeight: '700',
    color: '#5F7AF0',
    textAlign: 'center',
    marginRight: 30, // Offset for back button to center title
  },
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 12,
    marginTop: 16,
    color: '#1F2937',
  },
  paragraph: {
    fontSize: 13,
    lineHeight: 20,
    color: '#6B7280',
    marginBottom: 12,
  },
  quotedParagraph: {
    fontSize: 13,
    lineHeight: 20,
    color: '#6B7280',
    marginBottom: 12,
    fontStyle: 'italic',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 16,
    marginBottom: 24,
    paddingRight: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: '#5F7AF0',
    borderColor: '#5F7AF0',
  },
  checkboxLabel: {
    flex: 1,
    color: '#374151',
    fontSize: 13,
    lineHeight: 18,
  },
  linkText: {
    color: '#5F7AF0',
    fontWeight: '600',
  },
  bottomAccent: {
    height: 6,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
});
