import React, { useEffect } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Platform, StyleSheet, Text, View } from 'react-native';

export default function SplashScreen() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace('/landing');
    }, 2000);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <LinearGradient
      colors={['#5BAAFF', '#6B8CF5', '#8B6CEF']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      {/* Top-left bubble */}
      <View style={styles.bubbleTopLeft} />
      
      {/* Bottom-left bubble */}
      <View style={styles.bubbleBottomLeft} />

      {/* Logo */}
      <View style={styles.logoContainer}>
        <Text style={styles.brand}>Istiقrar</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  bubbleTopLeft: {
    position: 'absolute',
    top: 60,
    left: -80,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(100, 180, 255, 0.25)',
  },
  bubbleBottomLeft: {
    position: 'absolute',
    bottom: -40,
    left: -60,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(100, 180, 255, 0.2)',
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    fontSize: 42,
    fontWeight: '400',
    letterSpacing: 1,
    color: '#FFFFFF',
    fontFamily: Platform.select({
      ios: 'Georgia',
      android: 'serif',
      default: 'serif',
    }),
  },
});
