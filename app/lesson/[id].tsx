import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Animated,
  Dimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { Colors, getLevelFromXp } from '@/lib/constants';
import { useLessonsStore, useUserStore } from '@/lib/store';
import type { LessonStep } from '@/lib/types';
import ProgressBar from '@/components/ui/ProgressBar';
import Button from '@/components/ui/Button';
import LevelUpModal from '@/components/gamification/LevelUpModal';
import ConceptStep from '@/components/lesson/ConceptStep';
import QuizStep from '@/components/lesson/QuizStep';
import MatchingStep from '@/components/lesson/MatchingStep';
import SequenceStep from '@/components/lesson/SequenceStep';
import PracticeStep from '@/components/lesson/PracticeStep';
import WellnessTipStep from '@/components/lesson/WellnessTipStep';

const { width } = Dimensions.get('window');

function starsFromAccuracy(correct: number, total: number): number {
  if (total === 0) return 3;
  const ratio = correct / total;
  if (ratio >= 1) return 3;
  if (ratio > 0.5) return 2;
  return 1;
}

export default function LessonPlayer() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { lessons, completeLesson } = useLessonsStore();
  const { user, awardXp, updateStreak } = useUserStore();

  const lesson = lessons.find((l) => l.id === id);
  const steps = lesson?.content?.steps ?? [];
  const totalSteps = steps.length;

  const [currentStep, setCurrentStep] = useState(0);
  const [quizTotal, setQuizTotal] = useState(0);
  const [quizCorrect, setQuizCorrect] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [earnedXp, setEarnedXp] = useState(0);
  const [earnedStars, setEarnedStars] = useState(0);
  const [levelUpVisible, setLevelUpVisible] = useState(false);
  const [newLevel, setNewLevel] = useState(1);

  const xpCountAnim = useRef(new Animated.Value(0)).current;
  const completeFade = useRef(new Animated.Value(0)).current;
  const completeSlide = useRef(new Animated.Value(50)).current;
  const stepFade = useRef(new Animated.Value(1)).current;

  const animateStepTransition = useCallback(
    (next: () => void) => {
      Animated.timing(stepFade, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }).start(() => {
        next();
        Animated.timing(stepFade, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }).start();
      });
    },
    [stepFade],
  );

  const handleStepComplete = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (currentStep < totalSteps - 1) {
      animateStepTransition(() => setCurrentStep((s) => s + 1));
    } else {
      finishLesson();
    }
  }, [currentStep, totalSteps]);

  const handleQuizComplete = useCallback(
    (firstTryCorrect: boolean) => {
      setQuizTotal((t) => t + 1);
      if (firstTryCorrect) {
        setQuizCorrect((c) => c + 1);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      }

      if (currentStep < totalSteps - 1) {
        animateStepTransition(() => setCurrentStep((s) => s + 1));
      } else {
        finishLesson();
      }
    },
    [currentStep, totalSteps],
  );

  const handlePracticeComplete = useCallback(
    (_skipped: boolean) => {
      handleStepComplete();
    },
    [handleStepComplete],
  );

  const finishLesson = async () => {
    if (!lesson || !user) return;

    const stars = starsFromAccuracy(quizCorrect, quizTotal);
    const xp = lesson.xp_reward;

    setEarnedXp(xp);
    setEarnedStars(stars);
    setCompleted(true);

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    await updateStreak();
    const result = await awardXp(xp);
    await completeLesson(lesson.id, stars, xp);

    if (result.leveledUp) {
      setNewLevel(result.newLevel);
      setTimeout(() => setLevelUpVisible(true), 1200);
    }

    Animated.parallel([
      Animated.timing(completeFade, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(completeSlide, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(xpCountAnim, {
        toValue: xp,
        duration: 1200,
        useNativeDriver: false,
      }),
    ]).start();
  };

  const handleClose = () => {
    if (completed) {
      router.back();
      return;
    }
    Alert.alert('Exit Lesson?', "You'll lose your progress on this lesson.", [
      { text: 'Stay', style: 'cancel' },
      { text: 'Exit', style: 'destructive', onPress: () => router.back() },
    ]);
  };

  const renderStep = (step: LessonStep) => {
    switch (step.type) {
      case 'concept':
        return <ConceptStep step={step} onComplete={handleStepComplete} />;
      case 'quiz':
        return <QuizStep step={step} onComplete={handleQuizComplete} />;
      case 'matching':
        return <MatchingStep step={step} onComplete={handleStepComplete} />;
      case 'sequence':
        return <SequenceStep step={step} onComplete={handleStepComplete} />;
      case 'practice':
        return <PracticeStep step={step} onComplete={handlePracticeComplete} />;
      case 'wellness_tip':
        return <WellnessTipStep step={step} onComplete={handleStepComplete} />;
      default:
        return null;
    }
  };

  const [displayXp, setDisplayXp] = useState(0);
  useEffect(() => {
    const listenerId = xpCountAnim.addListener(({ value }) =>
      setDisplayXp(Math.round(value)),
    );
    return () => xpCountAnim.removeListener(listenerId);
  }, []);

  if (!lesson) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>Lesson not found</Text>
        <Button title="Go Back" onPress={() => router.back()} variant="outline" />
      </View>
    );
  }

  if (completed) {
    return (
      <View style={styles.completeContainer}>
        <StatusBar style="dark" />

        <Animated.View
          style={[
            styles.completeContent,
            {
              opacity: completeFade,
              transform: [{ translateY: completeSlide }],
            },
          ]}
        >
          <Text style={styles.completeEmoji}>🎉</Text>
          <Text style={styles.completeTitle}>Lesson Complete!</Text>

          {/* Stars */}
          <View style={styles.starsRow}>
            {[1, 2, 3].map((star) => (
              <Text
                key={star}
                style={[
                  styles.star,
                  star <= earnedStars ? styles.starEarned : styles.starEmpty,
                ]}
              >
                ★
              </Text>
            ))}
          </View>

          {/* XP counter */}
          <View style={styles.xpBadge}>
            <Text style={styles.xpNumber}>+{displayXp}</Text>
            <Text style={styles.xpLabel}>XP earned</Text>
          </View>

          {/* Stats */}
          <View style={styles.statsRow}>
            {quizTotal > 0 && (
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {quizCorrect}/{quizTotal}
                </Text>
                <Text style={styles.statLabel}>Quiz accuracy</Text>
              </View>
            )}
            <View style={styles.statItem}>
              <Text style={styles.statValue}>🔥</Text>
              <Text style={styles.statLabel}>Streak updated</Text>
            </View>
          </View>

          <Button
            title="Continue"
            onPress={() => router.replace('/(tabs)/learn')}
            style={styles.continueButton}
          />
        </Animated.View>

        <LevelUpModal
          visible={levelUpVisible}
          level={newLevel}
          onClose={() => setLevelUpVisible(false)}
        />
      </View>
    );
  }

  const step = steps[currentStep];

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* Top bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={handleClose}
          style={styles.closeButton}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Text style={styles.closeIcon}>✕</Text>
        </TouchableOpacity>

        <View style={styles.progressSection}>
          <ProgressBar
            progress={(currentStep + 1) / totalSteps}
            height={6}
            color={Colors.primary}
          />
        </View>

        <Text style={styles.stepCounter}>
          {currentStep + 1}/{totalSteps}
        </Text>
      </View>

      {/* Step content */}
      <Animated.View style={[styles.stepContainer, { opacity: stepFade }]}>
        {renderStep(step)}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 58,
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 12,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.lightBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeIcon: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textLight,
  },
  progressSection: {
    flex: 1,
  },
  stepCounter: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textLight,
    minWidth: 32,
    textAlign: 'right',
  },
  stepContainer: {
    flex: 1,
  },

  // Completion screen
  completeContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  completeContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  completeEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  completeTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: Colors.dark,
    marginBottom: 20,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 28,
  },
  star: {
    fontSize: 40,
  },
  starEarned: {
    color: Colors.secondary,
  },
  starEmpty: {
    color: Colors.border,
  },
  xpBadge: {
    backgroundColor: Colors.lightBg,
    borderRadius: 20,
    paddingHorizontal: 32,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 28,
    borderWidth: 2,
    borderColor: Colors.primary + '25',
  },
  xpNumber: {
    fontSize: 36,
    fontWeight: '800',
    color: Colors.primary,
  },
  xpLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primaryDark,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 24,
    marginBottom: 36,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.dark,
  },
  statLabel: {
    fontSize: 13,
    color: Colors.textLight,
    marginTop: 2,
  },
  continueButton: {
    width: '100%',
  },

  // Empty state
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    backgroundColor: '#FFFFFF',
    gap: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
});
