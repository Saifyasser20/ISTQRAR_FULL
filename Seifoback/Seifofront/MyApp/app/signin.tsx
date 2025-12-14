import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, useFocusEffect } from 'expo-router';
import React, { useState, useCallback } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  BackHandler,
} from 'react-native';

import InputField from '@/components/input-field';
import PrimaryButton from '@/components/primary-button';
import { AppColors } from '@/constants/theme';
import { signIn, isAuthenticated } from '@/services/authApi';

export default function SignInScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Prevent back navigation to protected routes after sign out
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        // If user is not authenticated, prevent back navigation to protected routes
        // Allow going to landing page instead
        router.replace('/landing');
        return true; // Prevent default back behavior
      };

      const backHandler = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => backHandler.remove();
    }, [router])
  );

  const handleSignIn = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email/phone and password');
      return;
    }

    setLoading(true);
    try {
      const response = await signIn({
        email: email.includes('@') ? email : undefined,
        phone: !email.includes('@') ? email : undefined,
        password,
      });

      if (response.success) {
        // Check if user is an admin
        const userRole = response.data?.user?.role;
        if (userRole === 'ADMIN') {
          // Redirect admin users to admin panel
          router.replace('/admin');
        } else {
          // Redirect regular users to dashboard
          router.replace('/(tabs)');
        }
      } else {
        Alert.alert('Error', response.message || 'Sign in failed');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Sign in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header Background */}
      <LinearGradient
        colors={['#5AA7FF', '#5E8BF3', '#6A65F0']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity 
            onPress={() => router.replace('/landing')} 
            style={styles.backButton}
          >
            <Ionicons name="chevron-back" size={28} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Sign in</Text>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        style={styles.scrollView}
      >
        <View style={styles.card}>
          {/* Illustration Simulation */}
          <View style={styles.illustrationContainer}>
            {/* Decorative dots */}
            <View style={[styles.dot, styles.dotPurple, { top: 10, right: 40 }]} />
            <View style={[styles.dot, styles.dotBlue, { bottom: 20, right: 20 }]} />
            <View style={[styles.dot, styles.dotGreen, { bottom: 50, left: 10 }]} />
            <View style={[styles.dot, styles.dotYellow, { bottom: 10, left: 30 }]} />
            <View style={[styles.dot, styles.dotNavy, { top: 0, left: 60 }]} />

            <View style={styles.iconCircle}>
              <Ionicons name="lock-closed" size={40} color="#FFFFFF" />
            </View>
          </View>

          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Hello there, sign in to continue</Text>

          <View style={styles.form}>
            <InputField
              placeholder="Email/Phone"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              icon="person-outline"
            />
            <InputField
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              icon="lock-closed-outline"
            />

            <TouchableOpacity
              onPress={() => router.push('/forgot-password')}
              style={styles.forgotLink}
            >
              <Text style={styles.forgotText}>Forgot your password ?</Text>
            </TouchableOpacity>

            <PrimaryButton
              title="Sign in"
              onPress={handleSignIn}
              loading={loading}
            />

            <View style={styles.bottomRow}>
              <Text style={styles.bottomText}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => router.push('/signup')}>
                <Text style={styles.bottomLink}>Sign Up</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FE',
  },
  header: {
    height: 200,
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: 'white',
  },
  scrollView: {
    flex: 1,
    marginTop: -60,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 30,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 5,
  },
  illustrationContainer: {
    width: 160,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    position: 'relative',
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E0E7FF', // Light purple/lavender
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#F0F4FF',
  },
  dot: {
    position: 'absolute',
    borderRadius: 50,
  },
  dotPurple: { width: 18, height: 18, backgroundColor: '#FF6B6B' }, // Red/Pink
  dotBlue: { width: 10, height: 10, backgroundColor: '#4CC9F0' }, // Cyan
  dotGreen: { width: 8, height: 8, backgroundColor: '#4ADE80' }, // Green
  dotYellow: { width: 14, height: 14, backgroundColor: '#FCA5A5' }, // Light Red/Orange
  dotNavy: { width: 12, height: 12, backgroundColor: '#4338CA' }, // Dark Blue
  
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#1F2937', // Dark grey/black
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#9CA3AF', // Grey
    marginBottom: 30,
  },
  form: {
    width: '100%',
    gap: 16,
  },
  forgotLink: {
    alignSelf: 'flex-end',
    marginTop: -4,
    marginBottom: 12,
  },
  forgotText: {
    color: '#9CA3AF', // Grey
    fontSize: 13,
    fontWeight: '500',
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  bottomText: {
    color: '#6B7280',
    fontSize: 14,
  },
  bottomLink: {
    color: '#5F7AF0',
    fontWeight: '700',
    fontSize: 14,
  },
});
