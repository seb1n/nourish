import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '@/lib/constants';

type BadgeSize = 'sm' | 'lg';

interface StreakBadgeProps {
  count: number;
  size?: BadgeSize;
}

const sizeConfig: Record<BadgeSize, { icon: number; text: number; padding: number }> = {
  sm: { icon: 16, text: 13, padding: 6 },
  lg: { icon: 24, text: 18, padding: 10 },
};

export default function StreakBadge({ count, size = 'sm' }: StreakBadgeProps) {
  const cfg = sizeConfig[size];

  return (
    <View style={[styles.badge, { paddingHorizontal: cfg.padding + 4, paddingVertical: cfg.padding }]}>
      <Text style={{ fontSize: cfg.icon }}>🔥</Text>
      <Text style={[styles.count, { fontSize: cfg.text }]}>{count}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.secondaryLight,
    borderRadius: 20,
    gap: 4,
  },
  count: {
    fontWeight: '800',
    color: Colors.secondary,
  },
});
