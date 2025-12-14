import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import PrimaryButton from '@/components/primary-button';

export default function CardsScreen() {
  const router = useRouter();
  const [view, setView] = useState<'list' | 'add'>('list');
  const [cardData] = useState({
    cardholderName: 'Tanya Myroniuk',
    expiryDate: '09/06/2024',
    cvv: '698',
    cardNumber: '4562 1122 4595 7852',
  });

  // Add Card View
  if (view === 'add') {
    return (
      <View style={styles.container}>
        {/* Top Navigation Bar */}
        <View style={styles.topBar}>
          <TouchableOpacity 
            style={styles.homeButtonOutline}
            onPress={() => router.push('/(tabs)')}
          >
            <Ionicons name="home-outline" size={20} color="#3B82F6" />
          </TouchableOpacity>

          <View style={styles.topBarRight}>
            <TouchableOpacity style={styles.avatarButton}>
              <Ionicons name="person" size={18} color="#6B7280" />
            </TouchableOpacity>
            <TouchableOpacity>
              <Ionicons name="settings-outline" size={22} color="#6B7280" />
            </TouchableOpacity>
            <TouchableOpacity>
              <Ionicons name="notifications-outline" size={22} color="#6B7280" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Header Card */}
        <View style={styles.headerCard}>
          <TouchableOpacity onPress={() => setView('list')} style={styles.backButton}>
            <Ionicons name="chevron-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add New Card</Text>
          <View style={styles.headerPlaceholder} />
        </View>

        <ScrollView 
          style={styles.content} 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Credit Card Preview */}
          <View style={styles.cardPreview}>
            <LinearGradient
              colors={['#3B5998', '#2C4580', '#1E3A6E']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.creditCard}
            >
              <View style={styles.cardCircle1} />
              <View style={styles.cardCircle2} />
              <Text style={styles.cardNumber}>4562  1122  4595  7852</Text>
              <Text style={styles.cardholderOnCard}>AR Jonson</Text>
              <View style={styles.cardBottomRow}>
                <View>
                  <Text style={styles.cardSmallLabel}>Expiry Date</Text>
                  <Text style={styles.cardSmallValue}>24/2000</Text>
                </View>
                <View>
                  <Text style={styles.cardSmallLabel}>CVV</Text>
                  <Text style={styles.cardSmallValue}>698</Text>
                </View>
                <View style={styles.mastercardLogo}>
                  <View style={styles.mcCircleRed} />
                  <View style={styles.mcCircleOrange} />
                  <Text style={styles.mcText}>Mastercard</Text>
                </View>
              </View>
            </LinearGradient>
          </View>

          {/* Form Fields */}
          <View style={styles.formSection}>
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Cardholder Name</Text>
              <View style={styles.fieldRow}>
                <Ionicons name="person-outline" size={20} color="#9CA3AF" />
                <Text style={styles.fieldValue}>{cardData.cardholderName}</Text>
              </View>
              <View style={styles.fieldDivider} />
            </View>

            <View style={styles.rowFields}>
              <View style={styles.halfField}>
                <Text style={styles.fieldLabel}>Expiry Date</Text>
                <Text style={styles.fieldValue}>{cardData.expiryDate}</Text>
                <View style={styles.fieldDivider} />
              </View>
              <View style={styles.halfField}>
                <Text style={styles.fieldLabel}>3-digit CVV</Text>
                <Text style={styles.fieldValue}>{cardData.cvv}</Text>
                <View style={styles.fieldDivider} />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Card Number</Text>
              <View style={styles.fieldRowWithIcon}>
                <View style={styles.fieldRowLeft}>
                  <Ionicons name="card-outline" size={20} color="#9CA3AF" />
                  <Text style={styles.fieldValue}>{cardData.cardNumber}</Text>
                </View>
                <View style={styles.mastercardSmall}>
                  <View style={styles.mcSmallRed} />
                  <View style={styles.mcSmallOrange} />
                </View>
              </View>
              <View style={styles.fieldDivider} />
            </View>
          </View>

          <View style={styles.buttonContainer}>
            <PrimaryButton title="Add Card" onPress={() => setView('list')} />
          </View>
        </ScrollView>

        <LinearGradient
          colors={['#5AA7FF', '#6A65F0']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.bottomAccent}
        />
      </View>
    );
  }

  // List View (Default)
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
          <TouchableOpacity>
            <Ionicons name="settings-outline" size={22} color="#6B7280" />
          </TouchableOpacity>
          <TouchableOpacity>
            <Ionicons name="notifications-outline" size={22} color="#6B7280" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Header Card */}
      <View style={styles.headerCard}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="#374151" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>All Cards</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Card 1 - Mastercard */}
        <View style={styles.cardItem}>
          <LinearGradient
            colors={['#4A7EC7', '#3B5998', '#2C4580']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.creditCard}
          >
            <View style={styles.cardCircle1} />
            <View style={styles.cardCircle2} />
            <Text style={styles.cardNumber}>4562  1122  4595  7852</Text>
            <Text style={styles.cardholderOnCard}>AR Jonson</Text>
            <View style={styles.cardBottomRow}>
              <View>
                <Text style={styles.cardSmallLabel}>Expiry Date</Text>
                <Text style={styles.cardSmallValue}>24/2026</Text>
              </View>
              <View>
                <Text style={styles.cardSmallLabel}>CVV</Text>
                <Text style={styles.cardSmallValue}>698</Text>
              </View>
              <View style={styles.mastercardLogo}>
                <View style={styles.mcCircleRed} />
                <View style={styles.mcCircleOrange} />
                <Text style={styles.mcText}>Mastercard</Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* Card 2 - Visa */}
        <View style={styles.cardItem}>
          <LinearGradient
            colors={['#1E2A4A', '#1A2440', '#151D35']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.creditCard}
          >
            <View style={[styles.cardCircle1, styles.cardCircleDark]} />
            <Text style={styles.cardNumberLarge}>4562 1122 4595 7852</Text>
            <Text style={styles.cardholderOnCard}>Smith Jonson</Text>
            <View style={styles.cardBottomRowVisa}>
              <View>
                <Text style={styles.cardSmallLabel}>Expiry Date</Text>
                <Text style={styles.cardSmallValue}>24/2027</Text>
              </View>
              <Text style={styles.visaLogo}>VISA</Text>
            </View>
          </LinearGradient>
        </View>
      </ScrollView>

      {/* Add Card Button */}
      <View style={styles.addButtonContainer}>
        <PrimaryButton
          title="Add Card  +"
          onPress={() => setView('add')}
        />
      </View>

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
  homeButtonOutline: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EBF5FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatarButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarButtonActive: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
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
    paddingBottom: 20,
    paddingTop: 16,
  },
  cardItem: {
    marginBottom: 16,
  },
  cardPreview: {
    marginTop: 4,
    marginBottom: 24,
  },
  creditCard: {
    borderRadius: 16,
    padding: 20,
    height: 180,
    position: 'relative',
    overflow: 'hidden',
  },
  cardCircle1: {
    position: 'absolute',
    top: -30,
    right: -30,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  cardCircleDark: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  cardCircle2: {
    position: 'absolute',
    bottom: -40,
    right: 40,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  cardNumber: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 2,
    marginTop: 20,
    marginBottom: 16,
  },
  cardNumberLarge: {
    fontSize: 22,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 3,
    marginTop: 30,
    marginBottom: 20,
  },
  cardholderOnCard: {
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 12,
  },
  cardBottomRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  cardBottomRowVisa: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  cardSmallLabel: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  cardSmallValue: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  mastercardLogo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mcCircleRed: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#EB001B',
  },
  mcCircleOrange: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F79E1B',
    marginLeft: -10,
  },
  mcText: {
    fontSize: 10,
    color: '#FFFFFF',
    marginLeft: 6,
  },
  visaLogo: {
    fontSize: 20,
    fontWeight: '700',
    fontStyle: 'italic',
    color: '#FFFFFF',
  },
  formSection: {
    marginTop: 8,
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
  fieldRowWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
  },
  fieldRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  fieldValue: {
    fontSize: 15,
    color: '#374151',
  },
  fieldDivider: {
    height: 1,
    backgroundColor: '#F3F4F6',
  },
  rowFields: {
    flexDirection: 'row',
    gap: 24,
    marginBottom: 20,
  },
  halfField: {
    flex: 1,
  },
  mastercardSmall: {
    flexDirection: 'row',
  },
  mcSmallRed: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#EB001B',
  },
  mcSmallOrange: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#F79E1B',
    marginLeft: -8,
  },
  buttonContainer: {
    marginTop: 24,
  },
  addButtonContainer: {
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  bottomAccent: {
    height: 6,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
});
