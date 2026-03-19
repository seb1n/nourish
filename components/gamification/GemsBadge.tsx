import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface GemsBadgeProps {
  count: number;
}

export default function GemsBadge({ count }: GemsBadgeProps) {
  return (
    <View style={styles.badge}>
      <Text style={styles.icon}>💎</Text>
      <Text style={styles.count}>{count}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  icon: {
    fontSize: 16,
  },
  count: {
    fontSize: 14,
    fontWeight: '800',
    color: '#7C3AED',
  },
});
