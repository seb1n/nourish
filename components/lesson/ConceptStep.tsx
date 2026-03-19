import React from 'react';
import { View, Text, Image, ScrollView, StyleSheet } from 'react-native';
import { Colors } from '@/lib/constants';
import { ConceptStep as ConceptStepType } from '@/lib/types';
import Button from '@/components/ui/Button';

interface Props {
  step: ConceptStepType;
  onComplete: () => void;
}

export default function ConceptStep({ step, onComplete }: Props) {
  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <Text style={styles.title}>{step.title}</Text>
          <View style={styles.divider} />
          <Text style={styles.body}>{step.body}</Text>

          {step.image_url && (
            <View style={styles.imageContainer}>
              <Image
                source={{ uri: step.image_url }}
                style={styles.image}
                resizeMode="cover"
              />
            </View>
          )}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button title="Continue" onPress={onComplete} />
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
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.dark,
    lineHeight: 34,
    marginBottom: 12,
  },
  divider: {
    height: 3,
    width: 48,
    backgroundColor: Colors.primary,
    borderRadius: 2,
    marginBottom: 20,
  },
  body: {
    fontSize: 17,
    fontWeight: '400',
    color: Colors.text,
    lineHeight: 26,
    letterSpacing: 0.1,
  },
  imageContainer: {
    marginTop: 24,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: Colors.lightBg,
  },
  image: {
    width: '100%',
    height: 200,
    borderRadius: 16,
  },
  footer: {
    padding: 20,
    paddingBottom: 8,
    backgroundColor: Colors.cardBg,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
});
