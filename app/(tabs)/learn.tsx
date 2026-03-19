import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/lib/constants';
import { useLessonsStore } from '@/lib/store';
import Chip from '@/components/ui/Chip';
import Button from '@/components/ui/Button';
import SkeletonLoader from '@/components/ui/SkeletonLoader';
import type { Lesson } from '@/lib/types';

export default function LearnScreen() {
  const router = useRouter();
  const {
    skillPaths,
    lessons,
    progress,
    activeSkillPathId,
    loading,
    fetchSkillPaths,
    fetchLessons,
    fetchProgress,
    setActiveSkillPath,
    isLessonCompleted,
    isLessonAvailable,
  } = useLessonsStore();

  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);

  useEffect(() => {
    fetchSkillPaths();
    fetchProgress();
  }, []);

  useEffect(() => {
    if (activeSkillPathId) {
      fetchLessons(activeSkillPathId);
    }
  }, [activeSkillPathId]);

  const starsForLesson = useCallback(
    (lessonId: string) => {
      const p = progress.find((pr) => pr.lesson_id === lessonId && pr.completed);
      return p?.stars ?? 0;
    },
    [progress],
  );

  const unitGroups = lessons.reduce<Record<number, Lesson[]>>((acc, lesson) => {
    if (!acc[lesson.unit_number]) acc[lesson.unit_number] = [];
    acc[lesson.unit_number].push(lesson);
    return acc;
  }, {});

  const unitNumbers = Object.keys(unitGroups)
    .map(Number)
    .sort((a, b) => a - b);

  const handleNodePress = (lesson: Lesson) => {
    const completed = isLessonCompleted(lesson.id);
    const available = isLessonAvailable(lesson);
    if (completed || available) {
      setSelectedLesson(lesson);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Learning Path</Text>
        <Text style={styles.headerSub}>Master one skill at a time</Text>
      </View>

      {/* Skill Path Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        {skillPaths.map((path) => (
          <Chip
            key={path.id}
            label={path.name}
            selected={path.id === activeSkillPathId}
            onPress={() => setActiveSkillPath(path.id)}
          />
        ))}
      </ScrollView>

      {/* Lesson Tree */}
      {loading && lessons.length === 0 ? (
        <View style={styles.skeletonWrap}>
          {[1, 2, 3, 4, 5].map((i) => (
            <SkeletonLoader
              key={i}
              width={60}
              height={60}
              borderRadius={30}
              style={{ marginBottom: 24, alignSelf: i % 2 === 0 ? 'flex-end' : 'flex-start' }}
            />
          ))}
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.treeContent}
        >
          {unitNumbers.map((unitNum, unitIdx) => {
            const unitLessons = unitGroups[unitNum];
            return (
              <View key={unitNum}>
                {/* Unit divider */}
                <View style={styles.unitDivider}>
                  <View style={styles.unitLine} />
                  <View style={styles.unitBadge}>
                    <Text style={styles.unitBadgeText}>Unit {unitNum}</Text>
                  </View>
                  <View style={styles.unitLine} />
                </View>

                {/* Nodes */}
                {unitLessons.map((lesson, idx) => {
                  const completed = isLessonCompleted(lesson.id);
                  const available = isLessonAvailable(lesson);
                  const locked = !completed && !available;
                  const stars = starsForLesson(lesson.id);
                  const isLast = unitIdx === unitNumbers.length - 1 && idx === unitLessons.length - 1;

                  const zigzag = idx % 2 === 0 ? 'flex-start' : 'flex-end';

                  return (
                    <View key={lesson.id} style={styles.nodeContainer}>
                      {/* Connector line */}
                      {!(unitIdx === 0 && idx === 0) && (
                        <View style={styles.connectorWrap}>
                          <View style={styles.connectorLine} />
                        </View>
                      )}

                      {/* Node */}
                      <View style={[styles.nodeRow, { justifyContent: zigzag }]}>
                        <TouchableOpacity
                          style={[
                            styles.node,
                            completed && styles.nodeCompleted,
                            available && !completed && styles.nodeAvailable,
                            locked && styles.nodeLocked,
                          ]}
                          onPress={() => handleNodePress(lesson)}
                          disabled={locked}
                          activeOpacity={0.7}
                        >
                          {locked ? (
                            <Ionicons name="lock-closed" size={22} color={Colors.gray[400]} />
                          ) : completed ? (
                            <View style={styles.starsWrap}>
                              <Ionicons name="star" size={18} color="#FFFFFF" />
                              <Text style={styles.starsText}>{stars}</Text>
                            </View>
                          ) : (
                            <Ionicons name="play" size={22} color={Colors.primary} />
                          )}
                        </TouchableOpacity>

                        {/* Lesson label */}
                        <Text
                          style={[
                            styles.nodeLabel,
                            locked && styles.nodeLabelLocked,
                          ]}
                          numberOfLines={1}
                        >
                          {lesson.title}
                        </Text>
                      </View>

                      {/* Bottom connector */}
                      {!isLast && (
                        <View style={styles.connectorWrap}>
                          <View style={styles.connectorLine} />
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            );
          })}
        </ScrollView>
      )}

      {/* Lesson Detail Bottom Sheet */}
      <Modal
        visible={!!selectedLesson}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedLesson(null)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setSelectedLesson(null)}>
          <Pressable style={styles.bottomSheet} onPress={() => {}}>
            {selectedLesson && (
              <>
                <View style={styles.sheetHandle} />
                <Text style={styles.sheetTitle}>{selectedLesson.title}</Text>
                <Text style={styles.sheetDesc}>{selectedLesson.description}</Text>

                <View style={styles.sheetMeta}>
                  <View style={styles.sheetMetaItem}>
                    <Ionicons name="time-outline" size={18} color={Colors.textLight} />
                    <Text style={styles.sheetMetaText}>
                      {selectedLesson.duration_minutes} min
                    </Text>
                  </View>
                  <View style={styles.sheetMetaItem}>
                    <Ionicons name="star-outline" size={18} color={Colors.secondary} />
                    <Text style={[styles.sheetMetaText, { color: Colors.secondary }]}>
                      +{selectedLesson.xp_reward} XP
                    </Text>
                  </View>
                  {isLessonCompleted(selectedLesson.id) && (
                    <View style={styles.sheetMetaItem}>
                      <Ionicons name="checkmark-circle" size={18} color={Colors.success} />
                      <Text style={[styles.sheetMetaText, { color: Colors.success }]}>
                        Completed
                      </Text>
                    </View>
                  )}
                </View>

                <Button
                  title={
                    isLessonCompleted(selectedLesson.id) ? 'Review Lesson' : 'Start Lesson'
                  }
                  onPress={() => {
                    setSelectedLesson(null);
                    router.push(`/lesson/${selectedLesson.id}`);
                  }}
                  style={styles.sheetButton}
                />
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.lightBg,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 4,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.dark,
    letterSpacing: -0.5,
  },
  headerSub: {
    fontSize: 14,
    color: Colors.textLight,
    marginTop: 2,
  },

  chipsRow: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    gap: 8,
  },

  skeletonWrap: {
    paddingHorizontal: 60,
    paddingTop: 30,
  },

  treeContent: {
    paddingHorizontal: 40,
    paddingTop: 10,
    paddingBottom: 40,
  },

  unitDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
    gap: 12,
  },
  unitLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  unitBadge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 12,
  },
  unitBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },

  nodeContainer: {
    alignItems: 'center',
  },
  connectorWrap: {
    height: 20,
    alignItems: 'center',
  },
  connectorLine: {
    width: 2,
    height: 20,
    backgroundColor: Colors.border,
    borderStyle: 'dashed',
  },
  nodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    gap: 12,
    paddingHorizontal: 8,
  },

  node: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
  },
  nodeCompleted: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primaryDark,
  },
  nodeAvailable: {
    backgroundColor: '#FFFFFF',
    borderColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  nodeLocked: {
    backgroundColor: Colors.gray[100],
    borderColor: Colors.gray[300],
  },

  starsWrap: {
    alignItems: 'center',
    gap: 1,
  },
  starsText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  nodeLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
    flexShrink: 1,
  },
  nodeLabelLocked: {
    color: Colors.gray[400],
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  bottomSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.gray[300],
    alignSelf: 'center',
    marginBottom: 20,
  },
  sheetTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.dark,
  },
  sheetDesc: {
    fontSize: 14,
    lineHeight: 21,
    color: Colors.text,
    marginTop: 8,
  },
  sheetMeta: {
    flexDirection: 'row',
    gap: 20,
    marginTop: 18,
  },
  sheetMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  sheetMetaText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textLight,
  },
  sheetButton: {
    marginTop: 24,
  },
});
