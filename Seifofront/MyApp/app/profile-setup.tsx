import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { AppColors } from '@/constants/theme';
import { Slider } from '@react-native-community/slider';
import AppHeader from '@/components/app-header';
import PrimaryButton from '@/components/primary-button';
import BottomNav from '@/components/bottom-nav';

export default function ProfileSetupScreen() {
  const router = useRouter();
  const [step, setStep] = useState<'income' | 'occupation' | 'privacy'>('income');
  const [income, setIncome] = useState(2500);
  const [occupation, setOccupation] = useState<string | null>(null);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const occupations = [
    { id: 'housewife', label: 'House wife', icon: '👩' },
    { id: 'freelancer', label: 'Freelancer/ Gig Worker', icon: '📊' },
    { id: 'business', label: 'Small business owner', icon: '🏪' },
    { id: 'employee', label: 'Salaried Employee', icon: '💼' },
  ];

  const handleNext = () => {
    if (step === 'income') {
      setStep('occupation');
    } else if (step === 'occupation') {
      setStep('privacy');
    } else {
      router.push('/(tabs)');
    }
  };

  if (step === 'income') {
    return (
      <View style={styles.container}>
        <AppHeader showBack />
        <ScrollView style={styles.content}>
          <Text style={styles.question}>What is your approximate monthly income?</Text>
          <Text style={styles.amount}>LE {income.toLocaleString()}</Text>
          <Text style={styles.confidential}>Your data is confidential and secure.</Text>

          <View style={styles.sliderContainer}>
            <Text style={styles.sliderLabel}>0 LE</Text>
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={50000}
              value={income}
              onValueChange={setIncome}
              minimumTrackTintColor={AppColors.primary}
              maximumTrackTintColor={AppColors.grayLight}
              thumbTintColor={AppColors.primary}
            />
            <Text style={styles.sliderLabel}>—</Text>
          </View>

          <PrimaryButton title="Next" onPress={handleNext} />
        </ScrollView>
        <BottomNav />
      </View>
    );
  }

  if (step === 'occupation') {
    return (
      <View style={styles.container}>
        <AppHeader showBack />
        <ScrollView style={styles.content}>
          <Text style={styles.question}>What best describes your occupation?</Text>

          <View style={styles.occupationGrid}>
            {occupations.map((occ) => (
              <TouchableOpacity
                key={occ.id}
                style={[
                  styles.occupationCard,
                  occupation === occ.id && styles.occupationCardActive,
                ]}
                onPress={() => setOccupation(occ.id)}
              >
                <Text style={styles.occupationIcon}>{occ.icon}</Text>
                <Text
                  style={[
                    styles.occupationLabel,
                    occupation === occ.id && styles.occupationLabelActive,
                  ]}
                >
                  {occ.label}
                </Text>
                {occupation === occ.id && <View style={styles.activeDot} />}
              </TouchableOpacity>
            ))}
          </View>

          <PrimaryButton
            title="Next"
            onPress={handleNext}
            disabled={!occupation}
          />
        </ScrollView>
        <BottomNav />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <AppHeader title="Privacy Policy" showBack />
      <ScrollView style={styles.content}>
        <Text style={styles.privacyTitle}>Privacy Policy</Text>

        <View style={styles.privacySection}>
          <Text style={styles.privacyHeading}>1. User Agreement Clause</Text>
          <Text style={styles.privacyText}>
            By using the application, the user agrees to the terms outlined in the Privacy Policy
            and User Agreement. All content, including designs, layouts, and interactions, is
            protected by intellectual property rights and may not be reproduced without permission.
          </Text>
        </View>

        <View style={styles.privacySection}>
          <Text style={styles.privacyHeading}>2. Feature Disclaimer Clause</Text>
          <Text style={styles.privacyText}>
            This is a demo version showcasing limited features. Final layouts and functionalities
            may differ in the full release version based on user feedback and iterative design
            improvements.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.checkboxContainer}
          onPress={() => setAgreedToTerms(!agreedToTerms)}
        >
          <View style={[styles.checkbox, agreedToTerms && styles.checkboxChecked]}>
            {agreedToTerms && <Text style={styles.checkmark}>✓</Text>}
          </View>
          <Text style={styles.checkboxLabel}>
            I have read and agree to the Terms and Conditions and Privacy Policy
          </Text>
        </TouchableOpacity>

        <PrimaryButton
          title="Done"
          onPress={handleNext}
          disabled={!agreedToTerms}
        />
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
  question: {
    fontSize: 24,
    fontWeight: '700',
    color: AppColors.primary,
    marginBottom: 30,
    textAlign: 'center',
  },
  amount: {
    fontSize: 36,
    fontWeight: '700',
    color: AppColors.black,
    textAlign: 'center',
    marginBottom: 8,
  },
  confidential: {
    fontSize: 14,
    color: AppColors.gray,
    textAlign: 'center',
    marginBottom: 40,
  },
  sliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 40,
  },
  slider: {
    flex: 1,
    height: 40,
  },
  sliderLabel: {
    fontSize: 14,
    color: AppColors.gray,
    marginHorizontal: 10,
  },
  occupationGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 40,
  },
  occupationCard: {
    width: '47%',
    backgroundColor: AppColors.white,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: AppColors.grayLight,
    position: 'relative',
  },
  occupationCardActive: {
    borderColor: AppColors.primary,
  },
  occupationIcon: {
    fontSize: 40,
    marginBottom: 12,
  },
  occupationLabel: {
    fontSize: 14,
    color: AppColors.gray,
    textAlign: 'center',
  },
  occupationLabelActive: {
    color: AppColors.primary,
    fontWeight: '600',
  },
  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: AppColors.primary,
    marginTop: 8,
  },
  privacyTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: AppColors.primary,
    marginBottom: 20,
  },
  privacySection: {
    marginBottom: 24,
  },
  privacyHeading: {
    fontSize: 18,
    fontWeight: '700',
    color: AppColors.black,
    marginBottom: 12,
  },
  privacyText: {
    fontSize: 14,
    color: AppColors.gray,
    lineHeight: 22,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 30,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: AppColors.primary,
    borderRadius: 4,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: AppColors.primary,
  },
  checkmark: {
    color: AppColors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  checkboxLabel: {
    flex: 1,
    fontSize: 14,
    color: AppColors.grayDark,
    lineHeight: 20,
  },
});

