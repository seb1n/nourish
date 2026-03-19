import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { Colors } from '@/lib/constants';
import { WellnessTipStep as WellnessTipStepType } from '@/lib/types';
import Button from '@/components/ui/Button';

interface Props {
  step: WellnessTipStepType;
  onComplete: () => void;
}

export default function WellnessTipStep({ step, onComplete }: Props) {
  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <View style={styles.accentBorder} />
          <View style={styles.cardInner}>
            <Text style={styles.emoji}>🌿</Text>
            <Text style={styles.label}>Wellness Tip</Text>
            <View style={styles.divider} />
            <Text style={styles.body}>{step.tip}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button title="Got it!" onPress={onComplete} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 32,
  },
  card: {
    backgroundColor: Colors.cardBg,
    borderRadius: 20,
    overflow: 'hidden',
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  accentBorder: {
    width: 5,
    backgroundColor: Colors.primary,
  },
  cardInner: {
    flex: 1,
    padding: 24,
  },
  emoji: {
    fontSize: 40,
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  divider: {
    height: 2,
    width: 40,
    backgroundColor: Colors.primary,
    borderRadius: 1,
    marginBottom: 16,
    opacity: 0.4,
  },
  body: {
    fontSize: 17,
    fontWeight: '400',
    color: Colors.text,
    lineHeight: 26,
    letterSpacing: 0.1,
  },
  footer: {
    padding: 20,
    paddingBottom: 8,
    backgroundColor: Colors.cardBg,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
});
