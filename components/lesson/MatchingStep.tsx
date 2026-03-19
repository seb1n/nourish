import React, { useState, useRef, useMemo, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  StyleSheet,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Colors } from '@/lib/constants';
import { MatchingStep as MatchingStepType } from '@/lib/types';

interface Props {
  step: MatchingStepType;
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

export default function MatchingStep({ step, onComplete }: Props) {
  const shuffledRight = useMemo(
    () => shuffle(step.pairs.map((p, i) => ({ text: p.right, pairIndex: i }))),
    [step.pairs],
  );

  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
  const [selectedRight, setSelectedRight] = useState<number | null>(null);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [flashWrong, setFlashWrong] = useState<{ left: number; right: number } | null>(null);
  const [locked, setLocked] = useState(false);

  const fadeAnims = useRef(step.pairs.map(() => new Animated.Value(1))).current;
  const fadeRightAnims = useRef(shuffledRight.map(() => new Animated.Value(1))).current;

  const tryMatch = useCallback(
    (leftIdx: number, rightShuffledIdx: number) => {
      if (locked) return;
      setLocked(true);

      const rightPairIndex = shuffledRight[rightShuffledIdx].pairIndex;
      const isMatch = leftIdx === rightPairIndex;

      if (isMatch) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        const newMatched = new Set(matched);
        newMatched.add(leftIdx);
        setMatched(newMatched);

        Animated.parallel([
          Animated.timing(fadeAnims[leftIdx], {
            toValue: 0,
            duration: 400,
            delay: 200,
            useNativeDriver: true,
          }),
          Animated.timing(fadeRightAnims[rightShuffledIdx], {
            toValue: 0,
            duration: 400,
            delay: 200,
            useNativeDriver: true,
          }),
        ]).start(() => {
          setSelectedLeft(null);
          setSelectedRight(null);
          setLocked(false);
          if (newMatched.size === step.pairs.length) {
            setTimeout(onComplete, 500);
          }
        });
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        setFlashWrong({ left: leftIdx, right: rightShuffledIdx });
        setTimeout(() => {
          setFlashWrong(null);
          setSelectedLeft(null);
          setSelectedRight(null);
          setLocked(false);
        }, 500);
      }
    },
    [locked, matched, shuffledRight, step.pairs.length, fadeAnims, fadeRightAnims, onComplete],
  );

  useEffect(() => {
    if (selectedLeft !== null && selectedRight !== null) {
      tryMatch(selectedLeft, selectedRight);
    }
  }, [selectedLeft, selectedRight, tryMatch]);

  const handleLeftPress = (index: number) => {
    if (locked || matched.has(index)) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedLeft(index);
    if (selectedRight !== null) {
      tryMatch(index, selectedRight);
    }
  };

  const handleRightPress = (shuffledIdx: number) => {
    if (locked || matched.has(shuffledRight[shuffledIdx].pairIndex)) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedRight(shuffledIdx);
    if (selectedLeft !== null) {
      tryMatch(selectedLeft, shuffledIdx);
    }
  };

  const isLeftWrong = (i: number) => flashWrong?.left === i;
  const isRightWrong = (i: number) => flashWrong?.right === i;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.instruction}>Tap to match each pair</Text>
        <Text style={styles.progress}>
          {matched.size} / {step.pairs.length}
        </Text>
      </View>

      <View style={styles.columns}>
        <View style={styles.column}>
          {step.pairs.map((pair, i) => (
            <Animated.View
              key={`left-${i}`}
              style={[styles.itemWrapper, { opacity: fadeAnims[i] }]}
            >
              <TouchableOpacity
                style={[
                  styles.item,
                  styles.itemLeft,
                  selectedLeft === i && !matched.has(i) && styles.itemSelected,
                  matched.has(i) && styles.itemMatched,
                  isLeftWrong(i) && styles.itemWrong,
                ]}
                onPress={() => handleLeftPress(i)}
                disabled={matched.has(i) || locked}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.itemText,
                    selectedLeft === i && !matched.has(i) && styles.itemTextSelected,
                    matched.has(i) && styles.itemTextMatched,
                    isLeftWrong(i) && styles.itemTextWrong,
                  ]}
                  numberOfLines={2}
                >
                  {pair.left}
                </Text>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>

        <View style={styles.column}>
          {shuffledRight.map((item, i) => (
            <Animated.View
              key={`right-${i}`}
              style={[styles.itemWrapper, { opacity: fadeRightAnims[i] }]}
            >
              <TouchableOpacity
                style={[
                  styles.item,
                  styles.itemRight,
                  selectedRight === i && !matched.has(item.pairIndex) && styles.itemSelected,
                  matched.has(item.pairIndex) && styles.itemMatched,
                  isRightWrong(i) && styles.itemWrong,
                ]}
                onPress={() => handleRightPress(i)}
                disabled={matched.has(item.pairIndex) || locked}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.itemText,
                    selectedRight === i && !matched.has(item.pairIndex) && styles.itemTextSelected,
                    matched.has(item.pairIndex) && styles.itemTextMatched,
                    isRightWrong(i) && styles.itemTextWrong,
                  ]}
                  numberOfLines={2}
                >
                  {item.text}
                </Text>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  instruction: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.dark,
  },
  progress: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primary,
    backgroundColor: Colors.lightBg,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    overflow: 'hidden',
  },
  columns: {
    flexDirection: 'row',
    gap: 12,
    flex: 1,
  },
  column: {
    flex: 1,
    gap: 10,
  },
  itemWrapper: {},
  item: {
    borderRadius: 14,
    padding: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
  },
  itemLeft: {
    backgroundColor: Colors.cardBg,
    borderColor: Colors.border,
  },
  itemRight: {
    backgroundColor: Colors.cardBg,
    borderColor: Colors.border,
  },
  itemSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.lightBg,
  },
  itemMatched: {
    backgroundColor: '#E8F8EE',
    borderColor: Colors.success,
  },
  itemWrong: {
    backgroundColor: '#FDEDEC',
    borderColor: Colors.error,
  },
  itemText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
    textAlign: 'center',
  },
  itemTextSelected: {
    color: Colors.primary,
  },
  itemTextMatched: {
    color: Colors.success,
  },
  itemTextWrong: {
    color: Colors.error,
  },
});
