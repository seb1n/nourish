import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  StyleSheet,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Colors } from '@/lib/constants';
import { QuizStep as QuizStepType } from '@/lib/types';

interface Props {
  step: QuizStepType;
  onComplete: (firstTryCorrect: boolean) => void;
}

type OptionState = 'idle' | 'correct' | 'wrong';

export default function QuizStep({ step, onComplete }: Props) {
  const [selected, setSelected] = useState<number | null>(null);
  const [optionStates, setOptionStates] = useState<OptionState[]>(
    () => step.options.map(() => 'idle'),
  );
  const [attempts, setAttempts] = useState(0);
  const [locked, setLocked] = useState(false);
  const shakeAnims = useRef(step.options.map(() => new Animated.Value(0))).current;

  const shakeOption = useCallback((index: number) => {
    const anim = shakeAnims[index];
    anim.setValue(0);
    Animated.sequence([
      Animated.timing(anim, { toValue: 12, duration: 50, useNativeDriver: true }),
      Animated.timing(anim, { toValue: -12, duration: 50, useNativeDriver: true }),
      Animated.timing(anim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(anim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(anim, { toValue: 4, duration: 40, useNativeDriver: true }),
      Animated.timing(anim, { toValue: 0, duration: 40, useNativeDriver: true }),
    ]).start();
  }, [shakeAnims]);

  const correctIndex = step.options.findIndex(o => o.id === step.correct_option_id);

  const handleSelect = useCallback((index: number) => {
    if (locked) return;

    const isCorrect = index === correctIndex;
    const newAttempts = attempts + 1;
    setAttempts(newAttempts);
    setSelected(index);

    const newStates = step.options.map((_, i) => {
      if (i === index) return isCorrect ? 'correct' : 'wrong';
      if (i === correctIndex && !isCorrect) return 'idle';
      return optionStates[i] === 'correct' ? 'correct' : 'idle';
    }) as OptionState[];
    setOptionStates(newStates);

    if (isCorrect) {
      setLocked(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setTimeout(() => onComplete(newAttempts === 1), 800);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      shakeOption(index);
      setTimeout(() => {
        setOptionStates(prev =>
          prev.map((s, i) => (i === index ? 'idle' : s)),
        );
        setSelected(null);
      }, 600);
    }
  }, [locked, attempts, step, optionStates, onComplete, shakeOption]);

  const getOptionStyle = (state: OptionState, index: number) => {
    const isSelected = selected === index;
    switch (state) {
      case 'correct':
        return styles.optionCorrect;
      case 'wrong':
        return styles.optionWrong;
      default:
        return isSelected ? styles.optionSelected : styles.optionIdle;
    }
  };

  const getOptionTextStyle = (state: OptionState) => {
    switch (state) {
      case 'correct':
        return styles.optionTextCorrect;
      case 'wrong':
        return styles.optionTextWrong;
      default:
        return styles.optionTextIdle;
    }
  };

  const getLetter = (i: number) => String.fromCharCode(65 + i);

  return (
    <View style={styles.container}>
      <View style={styles.questionCard}>
        <Text style={styles.questionLabel}>Question</Text>
        <Text style={styles.questionText}>{step.question}</Text>
      </View>

      <View style={styles.options}>
        {step.options.map((option, i) => (
          <Animated.View
            key={i}
            style={{ transform: [{ translateX: shakeAnims[i] }] }}
          >
            <TouchableOpacity
              style={[styles.option, getOptionStyle(optionStates[i], i)]}
              onPress={() => handleSelect(i)}
              activeOpacity={0.75}
              disabled={locked || optionStates[i] === 'correct'}
            >
              <View style={[
                styles.letterBadge,
                optionStates[i] === 'correct' && styles.letterBadgeCorrect,
                optionStates[i] === 'wrong' && styles.letterBadgeWrong,
              ]}>
                <Text style={[
                  styles.letterText,
                  optionStates[i] !== 'idle' && styles.letterTextActive,
                ]}>
                  {getLetter(i)}
                </Text>
              </View>
              <Text
                style={[styles.optionText, getOptionTextStyle(optionStates[i])]}
                numberOfLines={3}
              >
                {option.text}
              </Text>
              {optionStates[i] === 'correct' && (
                <Text style={styles.checkmark}>✓</Text>
              )}
              {optionStates[i] === 'wrong' && (
                <Text style={styles.crossmark}>✗</Text>
              )}
            </TouchableOpacity>
          </Animated.View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  questionCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  questionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  questionText: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.dark,
    lineHeight: 30,
  },
  options: {
    gap: 12,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 16,
    paddingRight: 20,
    borderWidth: 2,
  },
  optionIdle: {
    backgroundColor: Colors.cardBg,
    borderColor: Colors.border,
  },
  optionSelected: {
    backgroundColor: Colors.cardBg,
    borderColor: Colors.primary,
  },
  optionCorrect: {
    backgroundColor: '#E8F8EE',
    borderColor: Colors.success,
  },
  optionWrong: {
    backgroundColor: '#FDEDEC',
    borderColor: Colors.error,
  },
  letterBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.lightBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  letterBadgeCorrect: {
    backgroundColor: Colors.success,
  },
  letterBadgeWrong: {
    backgroundColor: Colors.error,
  },
  letterText: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.primary,
  },
  letterTextActive: {
    color: '#FFFFFF',
  },
  optionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
  },
  optionTextIdle: {
    color: Colors.text,
  },
  optionTextCorrect: {
    color: Colors.success,
  },
  optionTextWrong: {
    color: Colors.error,
  },
  checkmark: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.success,
    marginLeft: 8,
  },
  crossmark: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.error,
    marginLeft: 8,
  },
});
