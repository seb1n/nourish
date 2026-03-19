import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '@/lib/constants';
import Button from '@/components/ui/Button';

export default function PathRevealScreen() {
  const router = useRouter();

  const titleFade = useRef(new Animated.Value(0)).current;
  const cardSlide = useRef(new Animated.Value(60)).current;
  const cardFade = useRef(new Animated.Value(0)).current;
  const buttonFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(titleFade, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(cardSlide, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(cardFade, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(buttonFade, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <View style={styles.content}>
        <Animated.View style={{ opacity: titleFade }}>
          <Text style={styles.sparkle}>✨</Text>
          <Text style={styles.title}>Your Learning Path</Text>
          <Text style={styles.subtitle}>
            Based on your profile, we recommend starting here
          </Text>
        </Animated.View>

        <Animated.View
          style={[
            styles.pathCard,
            { opacity: cardFade, transform: [{ translateY: cardSlide }] },
          ]}
        >
          <View style={styles.iconCircle}>
            <Text style={styles.pathIcon}>🔪</Text>
          </View>
          <Text style={styles.pathName}>Kitchen Fundamentals</Text>
          <Text style={styles.pathDescription}>
            Master knife skills, learn essential techniques, and build a solid
            cooking foundation — one bite-sized lesson at a time.
          </Text>
          <View style={styles.metaRow}>
            <View style={styles.metaBadge}>
              <Text style={styles.metaText}>📚 6 lessons</Text>
            </View>
            <View style={styles.metaBadge}>
              <Text style={styles.metaText}>⏱ ~5 min each</Text>
            </View>
            <View style={styles.metaBadge}>
              <Text style={styles.metaText}>⭐ Free</Text>
            </View>
          </View>

          <View style={styles.lessonPreview}>
            {[
              '1. Knife Safety Basics',
              '2. The Essential Cuts',
              '3. Heat & Temperature',
              '4. Seasoning 101',
              '5. Mise en Place',
              '6. Your First Full Recipe',
            ].map((lesson, i) => (
              <View key={i} style={styles.lessonRow}>
                <View
                  style={[
                    styles.lessonDot,
                    i === 0 && styles.lessonDotActive,
                  ]}
                />
                <Text
                  style={[
                    styles.lessonText,
                    i === 0 && styles.lessonTextActive,
                  ]}
                >
                  {lesson}
                </Text>
              </View>
            ))}
          </View>
        </Animated.View>
      </View>

      <Animated.View style={[styles.bottom, { opacity: buttonFade }]}>
        <Button
          title="Start First Lesson"
          onPress={() => router.replace('/(tabs)')}
          style={styles.ctaButton}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 80,
  },
  sparkle: {
    fontSize: 32,
    marginBottom: 8,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: Colors.dark,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 15,
    color: Colors.textLight,
    marginBottom: 28,
    lineHeight: 22,
  },
  pathCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: 20,
    padding: 24,
    borderWidth: 2,
    borderColor: Colors.primary + '30',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 4,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.lightBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  pathIcon: {
    fontSize: 28,
  },
  pathName: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.dark,
    marginBottom: 8,
  },
  pathDescription: {
    fontSize: 14,
    lineHeight: 21,
    color: Colors.text,
    marginBottom: 16,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  metaBadge: {
    backgroundColor: Colors.lightBg,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  metaText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primaryDark,
  },
  lessonPreview: {
    gap: 10,
  },
  lessonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  lessonDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.border,
  },
  lessonDotActive: {
    backgroundColor: Colors.primary,
  },
  lessonText: {
    fontSize: 14,
    color: Colors.textLight,
    fontWeight: '500',
  },
  lessonTextActive: {
    color: Colors.dark,
    fontWeight: '600',
  },
  bottom: {
    paddingHorizontal: 24,
    paddingBottom: 48,
  },
  ctaButton: {
    width: '100%',
  },
});
