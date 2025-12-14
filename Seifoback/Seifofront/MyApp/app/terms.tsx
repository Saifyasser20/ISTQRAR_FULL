import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function TermsScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color="#374151" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Terms & Condition</Text>
      </View>

      {/* Content */}
      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.updated}>Last updated: 11/25/2025</Text>

        <Text style={styles.sectionTitle}>1. ACCEPTANCE</Text>
        <Text style={styles.paragraph}>
          By using Istiقrar, you agree to these terms.
        </Text>

        <Text style={styles.sectionTitle}>2. YOUR ACCOUNT</Text>
        <Text style={styles.paragraph}>
          You must provide accurate information and keep your account secure.
          You are responsible for all activities under your account.
        </Text>

        <Text style={styles.sectionTitle}>3. PRIVACY</Text>
        <Text style={styles.paragraph}>
          We respect your privacy. See our Privacy Policy for how we handle your
          data.
        </Text>

        <Text style={styles.sectionTitle}>4. SAFETY DISCLAIMER</Text>
        <Text style={styles.paragraph}>
          Istiقrar provides information and resources. In case of immediate danger,
          contact local emergency services immediately.
        </Text>

        <Text style={styles.sectionTitle}>5. FINANCIAL INFORMATION</Text>
        <Text style={styles.paragraph}>
          Information provided is for educational purposes only and does not
          constitute financial advice.
        </Text>

        <Text style={styles.sectionTitle}>6. PROHIBITED USE</Text>
        <Text style={styles.paragraph}>
          You may not use the app for illegal activities, harassment, or fraud.
        </Text>

        <Text style={styles.sectionTitle}>7. CHANGES</Text>
        <Text style={styles.paragraph}>
          We may update these terms. Continued use means you accept the
          changes.
        </Text>

        <Text style={styles.sectionTitle}>8. CONTACT</Text>
        <Text style={styles.paragraph}>
          Questions? Email us at support@istiqrar.com
        </Text>

        <Text style={styles.footerLink}>
          For full terms, visit: istiqrar.com
        </Text>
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
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    textAlign: 'center',
    marginRight: 30, // Offset for back button to center title
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  updated: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 6,
    color: '#1F2937',
    textAlign: 'center',
  },
  paragraph: {
    fontSize: 12,
    lineHeight: 18,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 4,
  },
  footerLink: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 24,
  },
  bottomAccent: {
    height: 6,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
});
