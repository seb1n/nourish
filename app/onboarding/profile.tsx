import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Colors, DIETARY_OPTIONS, WELLNESS_GOALS } from '@/lib/constants';
import { useUserStore } from '@/lib/store';
import type { CookingLevel, DietaryPreference, WellnessGoal } from '@/lib/types';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';

const { width } = Dimensions.get('window');

const LEVELS: {
  value: CookingLevel;
  emoji: string;
  title: string;
  description: string;
}[] = [
  {
    value: 'beginner',
    emoji: '🌱',
    title: 'Beginner',
    description: 'I can boil water (barely)',
  },
  {
    value: 'intermediate',
    emoji: '🍳',
    title: 'Intermediate',
    description: 'I know my way around a kitchen',
  },
  {
    value: 'advanced',
    emoji: '👨‍🍳',
    title: 'Advanced',
    description: 'I can cook most things from scratch',
  },
];

export default function ProfileScreen() {
  const router = useRouter();
  const { createUser } = useUserStore();
  const scrollRef = useRef<ScrollView>(null);

  const [page, setPage] = useState(0);
  const [cookingLevel, setCookingLevel] = useState<CookingLevel | null>(null);
  const [dietary, setDietary] = useState<DietaryPreference[]>([]);
  const [goals, setGoals] = useState<WellnessGoal[]>([]);
  const [saving, setSaving] = useState(false);

  const progressAnim = useRef(new Animated.Value(0.5)).current;

  const goToPage = (p: number) => {
    setPage(p);
    scrollRef.current?.scrollTo({ x: p * width, animated: true });
    Animated.timing(progressAnim, {
      toValue: p === 0 ? 0.5 : 1,
      duration: 300,
      useNativeDriver: false,
    }).start();
  };

  const toggleDietary = (val: DietaryPreference) => {
    setDietary((prev) =>
      prev.includes(val) ? prev.filter((d) => d !== val) : [...prev, val],
    );
  };

  const toggleGoal = (val: WellnessGoal) => {
    setGoals((prev) =>
      prev.includes(val) ? prev.filter((g) => g !== val) : [...prev, val],
    );
  };

  const handleNext = () => {
    if (!cookingLevel) {
      Alert.alert('Pick a level', 'Please select your cooking level to continue.');
      return;
    }
    goToPage(1);
  };

  const handleFinish = async () => {
    setSaving(true);
    try {
      await createUser({
        cooking_level: cookingLevel!,
        dietary_preferences: dietary,
        wellness_goals: goals,
      });
      router.replace('/onboarding/path-reveal');
    } catch (err: any) {
      Alert.alert('Error', err?.message ?? 'Could not save profile.');
    } finally {
      setSaving(false);
    }
  };

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* Progress indicator */}
      <View style={styles.header}>
        <View style={styles.progressTrack}>
          <Animated.View
            style={[styles.progressFill, { width: progressWidth }]}
          />
        </View>
        <Text style={styles.pageIndicator}>{page + 1} of 2</Text>
      </View>

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        style={styles.pager}
      >
        {/* Page 1 — Cooking Level */}
        <View style={styles.page}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.pageContent}
          >
            <Text style={styles.pageTitle}>What's your cooking level?</Text>
            <Text style={styles.pageSubtitle}>
              We'll personalize your learning path
            </Text>

            <View style={styles.levelCards}>
              {LEVELS.map((level) => {
                const selected = cookingLevel === level.value;
                return (
                  <TouchableOpacity
                    key={level.value}
                    style={[styles.levelCard, selected && styles.levelCardSelected]}
                    onPress={() => setCookingLevel(level.value)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.levelEmoji}>{level.emoji}</Text>
                    <View style={styles.levelTextBlock}>
                      <Text
                        style={[
                          styles.levelTitle,
                          selected && styles.levelTitleSelected,
                        ]}
                      >
                        {level.title}
                      </Text>
                      <Text style={styles.levelDesc}>{level.description}</Text>
                    </View>
                    {selected && (
                      <View style={styles.checkCircle}>
                        <Text style={styles.checkMark}>✓</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            <Button
              title="Continue"
              onPress={handleNext}
              disabled={!cookingLevel}
              style={styles.continueButton}
            />
          </ScrollView>
        </View>

        {/* Page 2 — Dietary & Goals */}
        <View style={styles.page}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.pageContent}
          >
            <Text style={styles.pageTitle}>Any dietary preferences?</Text>
            <Text style={styles.pageSubtitle}>Select all that apply (or skip)</Text>

            <View style={styles.chipGrid}>
              {DIETARY_OPTIONS.map((opt) => (
                <Chip
                  key={opt.value}
                  label={opt.label}
                  selected={dietary.includes(opt.value)}
                  onPress={() => toggleDietary(opt.value)}
                />
              ))}
            </View>

            <Text style={[styles.pageTitle, { marginTop: 32 }]}>
              What are your goals?
            </Text>
            <Text style={styles.pageSubtitle}>Pick as many as you like</Text>

            <View style={styles.chipGrid}>
              {WELLNESS_GOALS.map((g) => (
                <Chip
                  key={g.value}
                  label={`${g.emoji} ${g.label}`}
                  selected={goals.includes(g.value)}
                  onPress={() => toggleGoal(g.value)}
                />
              ))}
            </View>

            <View style={styles.page2Buttons}>
              <Button
                title="Back"
                variant="ghost"
                onPress={() => goToPage(0)}
                style={styles.backButton}
              />
              <Button
                title="Continue"
                onPress={handleFinish}
                loading={saving}
                style={styles.finishButton}
              />
            </View>
          </ScrollView>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 8,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.border,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 3,
  },
  pageIndicator: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: '500',
    color: Colors.textLight,
    textAlign: 'right',
  },
  pager: {
    flex: 1,
  },
  page: {
    width,
  },
  pageContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 40,
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.dark,
    marginBottom: 6,
  },
  pageSubtitle: {
    fontSize: 15,
    color: Colors.textLight,
    marginBottom: 24,
  },
  levelCards: {
    gap: 14,
  },
  levelCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: Colors.border,
    backgroundColor: Colors.cardBg,
  },
  levelCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.lightBg,
  },
  levelEmoji: {
    fontSize: 36,
    marginRight: 16,
  },
  levelTextBlock: {
    flex: 1,
  },
  levelTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.dark,
    marginBottom: 2,
  },
  levelTitleSelected: {
    color: Colors.primaryDark,
  },
  levelDesc: {
    fontSize: 14,
    color: Colors.textLight,
  },
  checkCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  continueButton: {
    marginTop: 32,
    width: '100%',
  },
  page2Buttons: {
    flexDirection: 'row',
    marginTop: 32,
    gap: 12,
  },
  backButton: {
    flex: 0.4,
  },
  finishButton: {
    flex: 0.6,
  },
});
