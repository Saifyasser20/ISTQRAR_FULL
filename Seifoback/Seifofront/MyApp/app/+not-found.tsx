import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import PrimaryButton from '@/components/primary-button';

export default function NotFoundScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      {/* Blue Header */}
      <LinearGradient
        colors={['#5AA7FF', '#5E8BF3', '#6A65F0']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      />

      {/* White Card */}
      <View style={styles.card}>
        {/* 404 Illustration */}
        <View style={styles.illustrationContainer}>
          {/* Decorative squiggles */}
          <View style={[styles.squiggle, styles.squiggle1]} />
          <View style={[styles.squiggle, styles.squiggle2]} />
          <View style={[styles.squiggle, styles.squiggle3]} />
          
          {/* Speech bubble */}
          <View style={styles.speechBubble}>
            <Text style={styles.speechText}>404...</Text>
            <View style={styles.speechTail} />
          </View>
          
          {/* Robot body */}
          <View style={styles.robotContainer}>
            {/* Robot head */}
            <View style={styles.robotHead}>
              <View style={styles.robotEye} />
              <View style={styles.robotEye} />
              <View style={styles.robotAntenna} />
            </View>
            {/* Robot body */}
            <View style={styles.robotBody}>
              <Ionicons name="hardware-chip" size={24} color="#FFFFFF" />
            </View>
          </View>
          
          {/* Plants decoration */}
          <View style={styles.plantsLeft}>
            <View style={styles.leaf1} />
            <View style={styles.leaf2} />
            <View style={styles.leaf3} />
          </View>
        </View>

        {/* Text Content */}
        <Text style={styles.title}>Page Not Found</Text>
        <Text style={styles.subtitle}>
          This page doesn't exist or was removed!{'\n'}
          We suggest you go back to home.
        </Text>

        {/* Button */}
        <View style={styles.buttonContainer}>
          <PrimaryButton
            title="GO BACK HOME"
            onPress={() => router.replace('/(tabs)')}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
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
    paddingTop: 20,
    alignItems: 'center',
  },
  illustrationContainer: {
    width: 240,
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginBottom: 20,
  },
  squiggle: {
    position: 'absolute',
    width: 30,
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
  },
  squiggle1: {
    top: 20,
    left: 20,
    transform: [{ rotate: '-15deg' }],
  },
  squiggle2: {
    top: 40,
    right: 10,
    width: 20,
    transform: [{ rotate: '20deg' }],
  },
  squiggle3: {
    bottom: 60,
    right: 30,
    width: 25,
    transform: [{ rotate: '-10deg' }],
  },
  speechBubble: {
    position: 'absolute',
    top: 30,
    left: 30,
    backgroundColor: '#60A5FA',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  speechText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  speechTail: {
    position: 'absolute',
    bottom: -8,
    right: 20,
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#60A5FA',
  },
  robotContainer: {
    alignItems: 'center',
    marginTop: 30,
  },
  robotHead: {
    width: 60,
    height: 50,
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    position: 'relative',
  },
  robotEye: {
    width: 12,
    height: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
  },
  robotAntenna: {
    position: 'absolute',
    top: -12,
    width: 4,
    height: 12,
    backgroundColor: '#3B82F6',
    borderRadius: 2,
  },
  robotBody: {
    width: 50,
    height: 45,
    backgroundColor: '#3B82F6',
    borderRadius: 8,
    marginTop: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plantsLeft: {
    position: 'absolute',
    bottom: 20,
    left: 30,
    width: 40,
    height: 50,
  },
  leaf1: {
    position: 'absolute',
    width: 20,
    height: 30,
    backgroundColor: '#3B82F6',
    borderRadius: 10,
    transform: [{ rotate: '-30deg' }],
  },
  leaf2: {
    position: 'absolute',
    left: 15,
    width: 18,
    height: 28,
    backgroundColor: '#60A5FA',
    borderRadius: 9,
    transform: [{ rotate: '15deg' }],
  },
  leaf3: {
    position: 'absolute',
    left: 8,
    top: 10,
    width: 16,
    height: 25,
    backgroundColor: '#93C5FD',
    borderRadius: 8,
    transform: [{ rotate: '-10deg' }],
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 40,
  },
  buttonContainer: {
    width: '100%',
    marginTop: 'auto',
    paddingBottom: 40,
  },
});

