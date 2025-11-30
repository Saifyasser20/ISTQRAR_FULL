import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import PrimaryButton from '@/components/primary-button';

const CODE_LENGTH = 5;

export default function VerifyAccountScreen() {
  const router = useRouter();
  const [code, setCode] = useState<string[]>(Array(CODE_LENGTH).fill(''));
  const inputRefs = useRef<(TextInput | null)[]>([]);

  const handleInput = (index: number, value: string) => {
    const digit = value.replace(/[^0-9]/g, '').slice(-1);
    const newCode = [...code];
    newCode[index] = digit;
    setCode(newCode);

    // Auto-focus next input
    if (digit && index < CODE_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (index: number, key: string) => {
    // Handle backspace - go to previous input
    if (key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  return (
    <View style={styles.container}>
      {/* Blue Gradient Header */}
      <LinearGradient
        colors={['#5AA7FF', '#5E8BF3', '#6A65F0']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      />

      {/* White Card */}
      <View style={styles.card}>
        {/* Close Button */}
        <TouchableOpacity 
          style={styles.closeButton} 
          onPress={() => router.back()}
        >
          <Ionicons name="close" size={22} color="#374151" />
        </TouchableOpacity>

        {/* Content */}
        <View style={styles.content}>
          <Text style={styles.title}>Verify account</Text>
          <Text style={styles.subtitle}>
            Please enter the <Text style={styles.boldText}>CODE</Text> sent to your email in{'\n'}the boxes below.
          </Text>

          {/* OTP Code Input */}
          <View style={styles.codeRow}>
            {code.map((digit, index) => (
              <View 
                key={index} 
                style={[
                  styles.codeBox,
                  digit ? styles.codeBoxFilled : null,
                ]}
              >
                <TextInput
                  ref={(ref) => (inputRefs.current[index] = ref)}
                  style={styles.codeInput}
                  value={digit}
                  onChangeText={(value) => handleInput(index, value)}
                  onKeyPress={({ nativeEvent }) => handleKeyPress(index, nativeEvent.key)}
                  keyboardType="number-pad"
                  maxLength={1}
                  selectTextOnFocus
                />
              </View>
            ))}
          </View>
        </View>

        {/* Button at bottom */}
        <View style={styles.buttonContainer}>
          <PrimaryButton
            title="Verify Phone"
            onPress={() => router.push('/recover-password')}
          />
        </View>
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
  header: {
    height: 120,
  },
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    marginTop: -40,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 24,
  },
  closeButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    paddingTop: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#3B82F6',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 40,
  },
  boldText: {
    fontWeight: '700',
    color: '#374151',
  },
  codeRow: {
    flexDirection: 'row',
    gap: 12,
  },
  codeBox: {
    width: 50,
    height: 56,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  codeBoxFilled: {
    borderColor: '#3B82F6',
    backgroundColor: '#F8FAFC',
  },
  codeInput: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1F2937',
    textAlign: 'center',
    width: '100%',
    height: '100%',
  },
  buttonContainer: {
    paddingTop: 20,
  },
  bottomAccent: {
    height: 6,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
});
