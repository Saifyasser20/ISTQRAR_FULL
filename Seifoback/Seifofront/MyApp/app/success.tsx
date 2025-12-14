import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import PrimaryButton from '@/components/primary-button';

export default function SuccessScreen() {
  const router = useRouter();
  const { type } = useLocalSearchParams<{ type?: string }>();

  // Get content based on type
  const getContent = () => {
    switch (type) {
      case 'loan':
        return {
          title: 'Your request has been sent successfully!',
          subtitle: 'Wait for our response',
        };
      case 'payment':
        return {
          title: 'Payment Sent!',
          subtitle: 'Your payment has been processed successfully',
        };
      case 'grant':
        return {
          title: 'Success!',
          subtitle: 'Congratulations! You have\nsuccessfully submitted your\napplication!',
        };
      case 'help':
        return {
          title: 'Thank you for sharing\nwith us!',
          subtitle: 'We will reply shortly',
        };
      default:
        return {
          title: 'Success!',
          subtitle: 'Congratulations! You have been\nsuccessfully authenticated',
        };
    }
  };

  const content = getContent();

  return (
    <View style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity 
          style={styles.homeButton}
          onPress={() => router.push('/(tabs)')}
        >
          <Ionicons name="home-outline" size={20} color="#3B82F6" />
        </TouchableOpacity>
      </View>

      {/* Blue Header */}
      <LinearGradient
        colors={['#5AA7FF', '#5E8BF3', '#6A65F0']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      />

      {/* White Card */}
      <View style={styles.card}>
        {/* Success Illustration */}
        <View style={styles.illustrationContainer}>
          {/* Decorative elements */}
          <View style={[styles.confetti, styles.confettiBlue1]} />
          <View style={[styles.confetti, styles.confettiBlue2]} />
          <View style={[styles.confetti, styles.confettiOrange]} />
          <View style={[styles.confetti, styles.confettiPink]} />
          <View style={[styles.confetti, styles.confettiPinkSmall]} />
          <View style={[styles.squiggle, styles.squiggleOrange]} />
          <View style={[styles.squiggle, styles.squiggleBlue]} />
          <View style={[styles.squiggle, styles.squiggleYellow]} />
          
          {/* Main checkmark circle */}
          <View style={styles.checkCircleOuter}>
            <View style={styles.checkCircle}>
              <Ionicons name="checkmark" size={50} color="#FFFFFF" />
            </View>
          </View>
        </View>

        {/* Text Content */}
        <Text style={styles.title}>{content.title}</Text>
        <Text style={styles.subtitle}>{content.subtitle}</Text>

        {/* Spacer */}
        <View style={styles.spacer} />

        {/* Confirm Button */}
        <PrimaryButton
          title="Confirm"
          onPress={() => router.push('/(tabs)')}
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
  topBar: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 10,
  },
  homeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    height: 160,
  },
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    marginTop: -40,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 24,
    alignItems: 'center',
  },
  illustrationContainer: {
    width: 200,
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginBottom: 20,
  },
  checkCircleOuter: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#EBF5FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confetti: {
    position: 'absolute',
    borderRadius: 50,
  },
  confettiBlue1: {
    width: 10,
    height: 10,
    backgroundColor: '#3B82F6',
    top: 40,
    left: 30,
  },
  confettiBlue2: {
    width: 6,
    height: 6,
    backgroundColor: '#93C5FD',
    top: 60,
    right: 40,
  },
  confettiOrange: {
    width: 8,
    height: 8,
    backgroundColor: '#F97316',
    top: 30,
    right: 30,
  },
  confettiPink: {
    width: 8,
    height: 8,
    backgroundColor: '#EC4899',
    bottom: 50,
    left: 40,
  },
  confettiPinkSmall: {
    width: 6,
    height: 6,
    backgroundColor: '#FCA5A5',
    bottom: 70,
    right: 50,
  },
  squiggle: {
    position: 'absolute',
    width: 20,
    height: 6,
    borderRadius: 3,
  },
  squiggleOrange: {
    backgroundColor: '#F97316',
    top: 45,
    right: 20,
    transform: [{ rotate: '-30deg' }],
  },
  squiggleBlue: {
    backgroundColor: '#3B82F6',
    bottom: 40,
    left: 20,
    transform: [{ rotate: '45deg' }],
  },
  squiggleYellow: {
    backgroundColor: '#F59E0B',
    bottom: 60,
    right: 40,
    width: 16,
    transform: [{ rotate: '15deg' }],
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 22,
  },
  spacer: {
    flex: 1,
  },
  bottomAccent: {
    height: 6,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
});
