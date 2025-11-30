import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import InputField from '@/components/input-field';
import PrimaryButton from '@/components/primary-button';
import { signUp } from '@/services/authApi';

export default function SignUpScreen() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    nationalId: '',
    password: '',
    repeatPassword: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSignUp = async () => {
    console.log('Sign up button clicked');
    console.log('Form data:', { ...formData, password: '***', repeatPassword: '***' });
    
    // Validation - Backend only requires email and password
    if (!formData.email || !formData.password) {
      const missingFields = [];
      if (!formData.email) missingFields.push('Email');
      if (!formData.password) missingFields.push('Password');
      
      Alert.alert('Error', `Please fill in: ${missingFields.join(', ')}`);
      console.log('Validation failed - missing fields:', missingFields);
      return;
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      Alert.alert('Error', 'Please enter a valid email address');
      console.log('Validation failed - invalid email');
      return;
    }

    if (formData.password !== formData.repeatPassword) {
      Alert.alert('Error', 'Passwords do not match');
      console.log('Validation failed - passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      Alert.alert(
        'Password Too Short', 
        `Your password is ${formData.password.length} characters. Password must be at least 6 characters long.`,
        [{ text: 'OK' }]
      );
      console.log('Validation failed - password too short:', formData.password.length, 'characters');
      return;
    }

    console.log('Starting sign up process...');
    setLoading(true);
    
    try {
      console.log('Calling signUp API...');
      const response = await signUp({
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        nationalId: formData.nationalId,
        password: formData.password,
      });

      console.log('Sign up response:', response);

      if (response.success) {
        console.log('Sign up successful, navigating to all-set');
        router.push('/all-set');
      } else {
        console.log('Sign up failed:', response.message);
        Alert.alert('Error', response.message || 'Sign up failed');
      }
    } catch (error: any) {
      console.error('Sign up error:', error);
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      
      const errorMessage = error.response?.data?.message 
        || error.message 
        || 'Sign up failed. Please try again.';
      
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
      console.log('Sign up process completed');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <LinearGradient
        colors={['#5AA7FF', '#5E8BF3', '#6A65F0']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="chevron-back" size={28} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Sign Up</Text>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        style={styles.scrollView}
      >
        <View style={styles.card}>
          {/* Full Name */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Full name as written in ID</Text>
            <InputField
              placeholder="Radwa Ahmed Ghanem Ahmed"
              value={formData.fullName}
              onChangeText={(text) => handleChange('fullName', text)}
            />
          </View>

          {/* Email */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Email</Text>
            <InputField
              placeholder="khradwal@gmail.com"
              value={formData.email}
              onChangeText={(text) => handleChange('email', text)}
              keyboardType="email-address"
            />
          </View>

          {/* Phone */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Phone number</Text>
            <InputField
              placeholder="+20 ##########"
              value={formData.phone}
              onChangeText={(text) => handleChange('phone', text)}
              keyboardType="phone-pad"
            />
          </View>

          {/* National ID */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>National ID</Text>
            <InputField
              placeholder="20393790172812"
              value={formData.nationalId}
              onChangeText={(text) => handleChange('nationalId', text)}
              keyboardType="numeric"
            />
          </View>

          {/* Password */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Password</Text>
            <InputField
              placeholder="••••••••"
              value={formData.password}
              onChangeText={(text) => handleChange('password', text)}
              secureTextEntry
            />
          </View>

          {/* Repeat Password */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Repeat password</Text>
            <InputField
              placeholder="••••••••"
              value={formData.repeatPassword}
              onChangeText={(text) => handleChange('repeatPassword', text)}
              secureTextEntry
            />
          </View>

          {/* Submit Button */}
          <View style={styles.buttonContainer}>
            <PrimaryButton
              title={loading ? "Creating Account..." : "Create Your Account"}
              onPress={() => {
                console.log('Button pressed!');
                handleSignUp();
              }}
              loading={loading}
              disabled={loading}
            />
          </View>
          
          {/* Debug Info - Remove in production */}
          {__DEV__ && (
            <View style={styles.debugContainer}>
              <Text style={styles.debugText}>
                Debug: FullName={formData.fullName ? '✓' : '✗'}, Email={formData.email ? '✓' : '✗'}, Password={formData.password ? '✓' : '✗'}
              </Text>
            </View>
          )}

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Do you already have a Istiقrar account? </Text>
            <TouchableOpacity onPress={() => router.push('/signin')}>
              <Text style={styles.footerLink}>Sign in here</Text>
            </TouchableOpacity>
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
    height: 140,
    paddingTop: 50,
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
    marginTop: -30,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 30,
    paddingHorizontal: 24,
    paddingVertical: 30,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 5,
  },
  fieldContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  buttonContainer: {
    marginTop: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
    flexWrap: 'wrap',
  },
  footerText: {
    fontSize: 14,
    color: '#6B7280',
  },
  footerLink: {
    fontSize: 14,
    color: '#5F7AF0',
    fontWeight: '700',
  },
  debugContainer: {
    marginTop: 12,
    padding: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
  },
  debugText: {
    fontSize: 11,
    color: '#6B7280',
    fontFamily: 'monospace',
  },
});
