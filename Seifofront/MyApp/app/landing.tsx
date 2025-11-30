import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import { Image, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const HERO_PRIMARY = require('../assets/images/illustrate.png');
const HERO_OVERLAY = require('../assets/images/illustrate2.png');

export default function LandingScreen() {
  const router = useRouter();

  return (
    <LinearGradient
      colors={['#5BAAFF', '#6B8CF5', '#8B6CEF']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      {/* Hero Illustration */}
      <View style={styles.heroContainer}>
        <Image source={HERO_PRIMARY} style={styles.heroPrimary} resizeMode="contain" />
        <Image source={HERO_OVERLAY} style={styles.heroOverlay} resizeMode="contain" />
      </View>

      {/* Brand & Tagline */}
      <View style={styles.textBlock}>
        <Text style={styles.brand}>Istiقrar</Text>
        <Text style={styles.tagline}>Because every woman deserves financial security</Text>
      </View>

      {/* CTA Button */}
      <TouchableOpacity
        activeOpacity={0.85}
        style={styles.ctaButton}
        onPress={() => router.push('/signin')}
      >
        <Text style={styles.ctaText}>Get started now</Text>
      </TouchableOpacity>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 50,
    paddingBottom: 50,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroContainer: {
    width: '100%',
    height: '55%',
    maxHeight: 420,
    minHeight: 280,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroPrimary: {
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    position: 'absolute',
    bottom: -30,
    left: 0,
    width: '100%',
    height: '45%',
  },
  textBlock: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  brand: {
    fontSize: 42,
    fontWeight: '400',
    letterSpacing: 1,
    color: '#FFFFFF',
    marginBottom: 12,
    fontFamily: Platform.select({
      ios: 'Georgia',
      android: 'serif',
      default: 'serif',
    }),
  },
  tagline: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '400',
  },
  ctaButton: {
    backgroundColor: 'rgba(200, 190, 255, 0.35)',
    borderRadius: 28,
    paddingVertical: 16,
    paddingHorizontal: 50,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  ctaText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
});
