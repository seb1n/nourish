import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  StyleSheet,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Colors } from '@/lib/constants';
import { SequenceStep as SequenceStepType } from '@/lib/types';
import Button from '@/components/ui/Button';

interface Props {
  step: SequenceStepType;
  onComplete: () => void;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function SequenceStep({ step, onComplete }: Props) {
  const shuffledItems = useMemo(
    () => shuffle(step.steps.map((text, correctOrder) => ({ text, correctOrder }))),
    [step.steps],
  );

  const [selectedOrder, setSelectedOrder] = useState<(number | null)[]>(
    () => shuffledItems.map(() => null),
  );
  const [nextNumber, setNextNumber] = useState(1);
  const [timeLeft, setTimeLeft] = useState(step.time_limit);
  const [status, setStatus] = useState<'playing' | 'correct' | 'wrong'>('playing');
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handleTapItem = useCallback((shuffledIdx: number) => {
    if (status !== 'playing' || timeLeft <= 0) return;

    const current = selectedOrder[shuffledIdx];

    if (current !== null) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const removedNumber = current;
      setSelectedOrder(prev =>
        prev.map((n, i) => {
          if (i === shuffledIdx) return null;
          if (n !== null && n > removedNumber) return n - 1;
          return n;
        }),
      );
      setNextNumber(prev => prev - 1);
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedOrder(prev => {
      const next = [...prev];
      next[shuffledIdx] = nextNumber;
      return next;
    });
    setNextNumber(prev => prev + 1);
  }, [status, timeLeft, selectedOrder, nextNumber]);

  const allSelected = selectedOrder.every(n => n !== null);

  const handleCheck = () => {
    const isCorrect = shuffledItems.every((item, shuffledIdx) => {
      const assignedOrder = selectedOrder[shuffledIdx];
      return assignedOrder === item.correctOrder + 1;
    });

    if (isCorrect) {
      setStatus('correct');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      if (timerRef.current) clearInterval(timerRef.current);
      setTimeout(onComplete, 600);
    } else {
      setStatus('wrong');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      shakeAnim.setValue(0);
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 8, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -8, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
      ]).start(() => {
        setTimeout(() => setStatus('playing'), 300);
      });
    }
  };

  const handleReset = () => {
    setSelectedOrder(shuffledItems.map(() => null));
    setNextNumber(1);
    setStatus('playing');
  };

  const timerColor =
    timeLeft <= 5 ? Colors.error : timeLeft <= 15 ? Colors.secondary : Colors.primary;
  const timerProgress = timeLeft / step.time_limit;

  return (
    <View style={styles.container}>
      <View style={styles.timerRow}>
        <View style={styles.timerBarBg}>
          <View
            style={[
              styles.timerBarFill,
              { width: `${timerProgress * 100}%`, backgroundColor: timerColor },
            ]}
          />
        </View>
        <Text style={[styles.timerText, { color: timerColor }]}>{timeLeft}s</Text>
      </View>

      <Text style={styles.instruction}>Tap items in the correct order</Text>

      <Animated.View style={[styles.list, { transform: [{ translateX: shakeAnim }] }]}>
        {shuffledItems.map((item, i) => {
          const order = selectedOrder[i];
          const isNumbered = order !== null;
          const isCorrectResult = status === 'correct';

          return (
            <TouchableOpacity
              key={i}
              style={[
                styles.listItem,
                isNumbered && styles.listItemSelected,
                isCorrectResult && styles.listItemCorrect,
                status === 'wrong' && isNumbered && styles.listItemWrong,
              ]}
              onPress={() => handleTapItem(i)}
              activeOpacity={0.7}
              disabled={status === 'correct' || timeLeft <= 0}
            >
              <View style={[
                styles.numberBadge,
                isNumbered && styles.numberBadgeActive,
                isCorrectResult && styles.numberBadgeCorrect,
                status === 'wrong' && isNumbered && styles.numberBadgeWrong,
              ]}>
                <Text style={[
                  styles.numberText,
                  isNumbered && styles.numberTextActive,
                ]}>
                  {isNumbered ? order : '?'}
                </Text>
              </View>
              <Text
                style={[
                  styles.listItemText,
                  isCorrectResult && styles.listItemTextCorrect,
                ]}
                numberOfLines={2}
              >
                {item.text}
              </Text>
            </TouchableOpacity>
          );
        })}
      </Animated.View>

      <View style={styles.footer}>
        {status === 'wrong' && (
          <TouchableOpacity onPress={handleReset} style={styles.resetBtn}>
            <Text style={styles.resetText}>Reset & Try Again</Text>
          </TouchableOpacity>
        )}
        {timeLeft <= 0 && status === 'playing' && (
          <Text style={styles.timeUp}>Time's up! Tap reset to try again.</Text>
        )}
        <Button
          title={status === 'wrong' ? 'Check Again' : 'Check Order'}
          onPress={handleCheck}
          disabled={!allSelected || status === 'correct' || timeLeft <= 0}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  timerBarBg: {
    flex: 1,
    height: 8,
    backgroundColor: Colors.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  timerBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  timerText: {
    fontSize: 16,
    fontWeight: '800',
    minWidth: 40,
    textAlign: 'right',
  },
  instruction: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.dark,
    marginBottom: 16,
  },
  list: {
    gap: 10,
    flex: 1,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.cardBg,
    borderRadius: 14,
    padding: 14,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  listItemSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.lightBg,
  },
  listItemCorrect: {
    borderColor: Colors.success,
    backgroundColor: '#E8F8EE',
  },
  listItemWrong: {
    borderColor: Colors.error,
    backgroundColor: '#FDEDEC',
  },
  numberBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  numberBadgeActive: {
    backgroundColor: Colors.primary,
  },
  numberBadgeCorrect: {
    backgroundColor: Colors.success,
  },
  numberBadgeWrong: {
    backgroundColor: Colors.error,
  },
  numberText: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.textLight,
  },
  numberTextActive: {
    color: '#FFFFFF',
  },
  listItemText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    lineHeight: 22,
  },
  listItemTextCorrect: {
    color: Colors.success,
  },
  footer: {
    gap: 12,
    paddingTop: 16,
  },
  resetBtn: {
    alignSelf: 'center',
    paddingVertical: 8,
  },
  resetText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.accent,
  },
  timeUp: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.error,
    textAlign: 'center',
  },
});
