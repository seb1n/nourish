import React, { useEffect, useCallback, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/lib/constants';
import { useUserStore } from '@/lib/store';
import { useLessonsStore } from '@/lib/store';
import StreakBadge from '@/components/gamification/StreakBadge';
import GemsBadge from '@/components/gamification/GemsBadge';
import XPBar from '@/components/gamification/XPBar';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import SkeletonLoader from '@/components/ui/SkeletonLoader';
import wellnessTips from '@/assets/data/wellness-tips.json';

function getDayOfYear(): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

function hasActivityToday(lastActivityDate: string | null): boolean {
  if (!lastActivityDate) return false;
  const today = new Date().toISOString().split('T')[0];
  return lastActivityDate === today;
}

export default function HomeScreen() {
  const router = useRouter();
  const { user, loading: userLoading, fetchUser } = useUserStore();
  const {
    skillPaths,
    loading: lessonsLoading,
    fetchSkillPaths,
    fetchProgress,
    getNextLesson,
  } = useLessonsStore();
  const [refreshing, setRefreshing] = useState(false);

  const loading = userLoading || lessonsLoading;

  useEffect(() => {
    fetchUser();
    fetchSkillPaths();
    fetchProgress();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([fetchUser(), fetchSkillPaths(), fetchProgress()]);
    setRefreshing(false);
  }, []);

  const nextLesson = getNextLesson();
  const todayTip = wellnessTips[getDayOfYear() % wellnessTips.length];
  const activeToday = hasActivityToday(user?.last_activity_date ?? null);

  const pathName = nextLesson
    ? skillPaths.find((p) => p.id === nextLesson.skill_path_id)?.name
    : null;

  if (loading && !user) {
    return (
      <View style={styles.container}>
        <View style={styles.skeletonWrap}>
          <SkeletonLoader width="100%" height={48} borderRadius={12} />
          <SkeletonLoader width="100%" height={60} borderRadius={12} style={{ marginTop: 16 }} />
          <SkeletonLoader width="100%" height={140} borderRadius={16} style={{ marginTop: 20 }} />
          <SkeletonLoader width="100%" height={120} borderRadius={16} style={{ marginTop: 16 }} />
          <SkeletonLoader width="100%" height={100} borderRadius={16} style={{ marginTop: 16 }} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        }
      >
        {/* Top bar */}
        <View style={styles.topBar}>
          <StreakBadge count={user?.streak_count ?? 0} size="sm" />
          <Text style={styles.appTitle}>NourishQuest</Text>
          <View style={styles.topBarRight}>
            <GemsBadge count={user?.gems ?? 0} />
            <TouchableOpacity
              onPress={() => router.push('/(tabs)/profile')}
              style={styles.avatarWrap}
            >
              {user?.avatar_url ? (
                <Image source={{ uri: user.avatar_url }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarFallback}>
                  <Text style={styles.avatarLetter}>
                    {user?.display_name?.charAt(0).toUpperCase() ?? 'N'}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* XP Bar */}
        <View style={styles.section}>
          <XPBar currentXp={user?.current_xp ?? 0} level={user?.current_level ?? 1} />
        </View>

        {/* Streak Reminder */}
        {!activeToday && (
          <View style={styles.reminderBanner}>
            <Ionicons name="flame-outline" size={20} color={Colors.warning} />
            <Text style={styles.reminderText}>
              Don't break your streak! Complete a lesson today.
            </Text>
          </View>
        )}

        {/* Today's Lesson */}
        {nextLesson && (
          <Card
            style={styles.lessonCard}
            onPress={() => router.push(`/lesson/${nextLesson.id}`)}
          >
            <Text style={styles.sectionLabel}>Today's Lesson</Text>
            <Text style={styles.lessonTitle}>{nextLesson.title}</Text>
            {pathName && <Text style={styles.lessonPath}>{pathName}</Text>}
            <View style={styles.lessonMeta}>
              <View style={styles.metaChip}>
                <Ionicons name="time-outline" size={14} color={Colors.textLight} />
                <Text style={styles.metaText}>{nextLesson.duration_minutes} min</Text>
              </View>
              <View style={styles.metaChip}>
                <Ionicons name="star-outline" size={14} color={Colors.secondary} />
                <Text style={[styles.metaText, { color: Colors.secondary }]}>
                  +{nextLesson.xp_reward} XP
                </Text>
              </View>
            </View>
            <View style={styles.lessonCta}>
              <Text style={styles.lessonCtaText}>Continue Learning</Text>
              <Ionicons name="arrow-forward" size={16} color={Colors.primary} />
            </View>
          </Card>
        )}

        {/* Daily Wellness Tip */}
        <Card style={styles.tipCard}>
          <View style={styles.tipHeader}>
            <View style={styles.tipIconWrap}>
              <Ionicons name="leaf" size={18} color={Colors.primary} />
            </View>
            <Text style={styles.sectionLabel}>Daily Wellness Tip</Text>
          </View>
          <Text style={styles.tipCategory}>{todayTip.category.toUpperCase()}</Text>
          <Text style={styles.tipText}>{todayTip.tip}</Text>
        </Card>

        {/* Scan Shortcut */}
        <Button
          title="Scan Ingredients"
          onPress={() => router.push('/(tabs)/scan')}
          variant="outline"
          icon={<Ionicons name="camera-outline" size={20} color={Colors.primary} />}
          style={styles.scanButton}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.lightBg,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 30,
  },
  skeletonWrap: {
    paddingHorizontal: 20,
    paddingTop: 60,
  },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  appTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.dark,
    letterSpacing: -0.3,
  },
  topBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatarWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    overflow: 'hidden',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  avatarFallback: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  section: {
    marginTop: 20,
  },

  reminderBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.secondaryLight,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 16,
    gap: 10,
  },
  reminderText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: '#8B6914',
  },

  lessonCard: {
    marginTop: 20,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  lessonTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.dark,
    marginTop: 6,
  },
  lessonPath: {
    fontSize: 13,
    color: Colors.textLight,
    marginTop: 2,
  },
  lessonMeta: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 12,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textLight,
  },
  lessonCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  lessonCtaText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primary,
  },

  tipCard: {
    marginTop: 16,
    backgroundColor: Colors.lightBg,
    borderWidth: 1,
    borderColor: '#C8E6D0',
  },
  tipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  tipIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#DCEEE3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipCategory: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.primaryDark,
    letterSpacing: 1,
    marginBottom: 4,
  },
  tipText: {
    fontSize: 14,
    lineHeight: 21,
    color: Colors.text,
  },

  scanButton: {
    marginTop: 20,
  },
});
