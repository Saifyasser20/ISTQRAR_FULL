import React from 'react';
import { View, Text, Image, StyleSheet, ImageSourcePropType } from 'react-native';

interface IllustrationProps {
  source?: ImageSourcePropType;
  emoji?: string;
  style?: any;
  useEmoji?: boolean;
}

/**
 * Illustration component that supports both images and emoji fallbacks
 * 
 * Usage:
 * <Illustration 
 *   source={require('@/assets/images/onboarding/problem.png')}
 *   emoji="👩"
 *   useEmoji={false} // Set to false when you have the image
 * />
 */
export default function Illustration({ 
  source, 
  emoji, 
  style,
  useEmoji = true 
}: IllustrationProps) {
  if (useEmoji && emoji) {
    return (
      <View style={[styles.container, style]}>
        <Text style={styles.emoji}>{emoji}</Text>
      </View>
    );
  }

  if (source) {
    return (
      <Image
        source={source}
        style={[styles.image, style]}
        resizeMode="contain"
      />
    );
  }

  // Fallback if neither provided
  return (
    <View style={[styles.container, style]}>
      <Text style={styles.emoji}>📷</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 80,
  },
  image: {
    width: '100%',
    height: '100%',
  },
});

