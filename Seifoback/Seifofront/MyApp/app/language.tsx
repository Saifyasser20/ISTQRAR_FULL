import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { AppColors } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';

// TODO: Replace with your actual Figma asset
// Export from Figma as PNG at 2x resolution
// Place file in: assets/images/auth/phone.png
// 
// After adding image, update path and set USE_EMOJI to false:
// const PHONE_ILLUSTRATION = require('@/assets/images/auth/phone.png');
// const USE_EMOJI = false;

// Temporary: Using emoji until image is added
const USE_EMOJI = true; // Set to false after adding your image
const PHONE_ILLUSTRATION: any = null; // Will be set when image is added

export default function LanguageScreen() {
  const router = useRouter();

  const handleLanguageSelect = (language: 'en' | 'ar') => {
    // Save language preference
    router.push('/signin');
  };

  return (
    <View style={styles.container}>
      <View style={styles.whiteCard}>
        <View style={styles.illustrationContainer}>
          {USE_EMOJI || !PHONE_ILLUSTRATION ? (
            <>
              <Text style={styles.illustration}>📱</Text>
              <View style={styles.speechBubbles}>
                <Text style={styles.bubble}>Bonjour</Text>
                <Text style={styles.bubble}>Hey</Text>
                <Text style={styles.bubble}>Hola</Text>
                <Text style={styles.bubble}>مرحبا</Text>
              </View>
            </>
          ) : (
            <Image
              source={PHONE_ILLUSTRATION}
              style={styles.illustrationImage}
              resizeMode="contain"
            />
          )}
        </View>

        <View style={styles.header}>
          <Text style={styles.welcome}>Welcome</Text>
          <View style={styles.icons}>
            <Ionicons name="globe-outline" size={20} color={AppColors.primary} />
            <Ionicons name="language-outline" size={20} color={AppColors.primary} />
          </View>
        </View>

        <Text style={styles.select}>Please Select Your Language</Text>
        <Text style={styles.arabic}>مرحباً</Text>
        <Text style={styles.arabicSub}>يرجى اختيار لغتك</Text>

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.langButton}
            onPress={() => handleLanguageSelect('en')}
          >
            <Text style={styles.langText}>English</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.langButton, styles.langButtonActive]}
            onPress={() => handleLanguageSelect('ar')}
          >
            <Text style={styles.langTextActive}>عربي</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.primary,
  },
  whiteCard: {
    flex: 1,
    backgroundColor: AppColors.white,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: 50,
    padding: 30,
    alignItems: 'center',
  },
  illustrationContainer: {
    width: 250,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    position: 'relative',
  },
  illustration: {
    fontSize: 60,
  },
  illustrationImage: {
    width: '100%',
    height: '100%',
  },
  speechBubbles: {
    position: 'absolute',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  bubble: {
    fontSize: 12,
    padding: 4,
    backgroundColor: AppColors.grayLight,
    borderRadius: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  welcome: {
    fontSize: 28,
    fontWeight: '700',
    color: AppColors.primary,
  },
  icons: {
    flexDirection: 'row',
    gap: 8,
  },
  select: {
    fontSize: 16,
    color: AppColors.primary,
    marginBottom: 20,
  },
  arabic: {
    fontSize: 28,
    fontWeight: '700',
    color: AppColors.primary,
    marginBottom: 8,
  },
  arabicSub: {
    fontSize: 16,
    color: AppColors.primary,
    marginBottom: 50,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: 16,
  },
  langButton: {
    flex: 1,
    backgroundColor: AppColors.white,
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: AppColors.primary,
    alignItems: 'center',
  },
  langButtonActive: {
    backgroundColor: AppColors.primary,
  },
  langText: {
    fontSize: 18,
    fontWeight: '700',
    color: AppColors.primary,
  },
  langTextActive: {
    fontSize: 18,
    fontWeight: '700',
    color: AppColors.white,
  },
});

