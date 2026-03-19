import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, getXpProgress } from '@/lib/constants';
import ProgressBar from '@/components/ui/ProgressBar';

interface XPBarProps {
  currentXp: number;
  level: number;
}

export default function XPBar({ currentXp, level }: XPBarProps) {
  const { current, needed, percentage } = getXpProgress(currentXp);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.level}>Level {level}</Text>
        <Text style={styles.xp}>
          {current}/{needed} XP
        </Text>
      </View>
      <ProgressBar progress={percentage} color={Colors.primary} height={10} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  level: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.dark,
  },
  xp: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textLight,
  },
});
