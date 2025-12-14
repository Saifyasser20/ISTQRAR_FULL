import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { AppColors } from '@/constants/theme';
import PrimaryButton from './primary-button';

interface StatusCardProps {
  title: string;
  amount: string;
  subtitle?: string;
  progress?: {
    current: number;
    total: number;
    label?: string;
  };
  actionButton?: {
    title: string;
    onPress: () => void;
  };
  nextPayment?: string;
}

export default function StatusCard({
  title,
  amount,
  subtitle,
  progress,
  actionButton,
  nextPayment,
}: StatusCardProps) {
  const progressPercentage = progress ? (progress.current / progress.total) * 100 : 0;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.amount}>{amount}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      
      {progress && (
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progressPercentage}%` }]} />
          </View>
          <Text style={styles.progressText}>
            {progress.current}/{progress.total} {progress.label || 'Months'}
          </Text>
        </View>
      )}

      {nextPayment && (
        <Text style={styles.nextPayment}>{nextPayment}</Text>
      )}

      {actionButton && (
        <TouchableOpacity
          style={styles.actionButton}
          onPress={actionButton.onPress}
        >
          <Text style={styles.actionButtonText}>{actionButton.title}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: AppColors.white,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: AppColors.grayDark,
    marginBottom: 8,
  },
  amount: {
    fontSize: 24,
    fontWeight: '700',
    color: AppColors.black,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: AppColors.gray,
    marginBottom: 12,
  },
  progressContainer: {
    marginTop: 12,
    marginBottom: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: AppColors.grayLight,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: AppColors.primary,
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: AppColors.gray,
  },
  nextPayment: {
    fontSize: 14,
    color: AppColors.gray,
    marginTop: 8,
  },
  actionButton: {
    marginTop: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: AppColors.primary,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  actionButtonText: {
    color: AppColors.white,
    fontSize: 14,
    fontWeight: '600',
  },
});

