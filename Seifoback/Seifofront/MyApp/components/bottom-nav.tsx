import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';
import { AppColors } from '@/constants/theme';

export default function BottomNav() {
  const router = useRouter();
  const pathname = usePathname();

  const navItems = [
    { name: 'home', icon: 'home', route: '/(tabs)' as any },
    { name: 'profile', icon: 'person', route: '/profile' as any },
    { name: 'settings', icon: 'settings', route: '/settings' as any },
    { name: 'notifications', icon: 'notifications', route: '/notifications' as any },
  ];

  return (
    <LinearGradient
      colors={[AppColors.primary, AppColors.primaryDark, AppColors.primaryDarker]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={styles.container}
    >
      {navItems.map((item) => {
        const isActive = pathname?.includes(item.route);
        return (
          <TouchableOpacity
            key={item.name}
            onPress={() => router.push(item.route as any)}
            style={styles.navItem}
          >
            <Ionicons
              name={item.icon as any}
              size={24}
              color={isActive ? AppColors.white : AppColors.white + '80'}
            />
          </TouchableOpacity>
        );
      })}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  navItem: {
    padding: 8,
  },
});

