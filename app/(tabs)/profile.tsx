import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Alert,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Colors, ACHIEVEMENTS } from '@/lib/constants';
import { useAuthStore, useUserStore, useLessonsStore } from '@/lib/store';
import Card from '@/components/ui/Card';
import SkeletonLoader from '@/components/ui/SkeletonLoader';
import type { UserStats } from '@/lib/types';

export default function ProfileScreen() {
  const router = useRouter();
  const { signOut } = useAuthStore();
  const { user, loading, fetchUser, updateUser } = useUserStore();
  const { progress } = useLessonsStore();
  const [notificationsOn, setNotificationsOn] = useState(true);

  useEffect(() => {
    fetchUser();
  }, []);

  const stats: UserStats = useMemo(
    () => ({
      lessonsCompleted: progress.filter((p) => p.completed).length,
      totalXp: user?.current_xp ?? 0,
    }),
    [progress, user],
  );

  const handleAvatarPick = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled && result.assets[0]) {
        await updateUser({ avatar_url: result.assets[0].uri });
      }
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to update avatar.');
    }
  };

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: () => signOut(),
      },
    ]);
  };

  if (loading && !user) {
    return (
      <View style={styles.container}>
        <View style={styles.skeletonWrap}>
          <SkeletonLoader width={100} height={100} borderRadius={50} style={{ alignSelf: 'center', marginTop: 80 }} />
          <SkeletonLoader width={160} height={22} borderRadius={8} style={{ alignSelf: 'center', marginTop: 16 }} />
          <SkeletonLoader width="100%" height={80} borderRadius={12} style={{ marginTop: 30 }} />
          <SkeletonLoader width="100%" height={200} borderRadius={16} style={{ marginTop: 20 }} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Avatar & Name */}
        <View style={styles.profileTop}>
          <TouchableOpacity onPress={handleAvatarPick} style={styles.avatarWrap}>
            {user?.avatar_url ? (
              <Image source={{ uri: user.avatar_url }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarLetter}>
                  {user?.display_name?.charAt(0).toUpperCase() ?? 'N'}
                </Text>
              </View>
            )}
            <View style={styles.editBadge}>
              <Ionicons name="camera" size={12} color="#FFFFFF" />
            </View>
          </TouchableOpacity>

          <Text style={styles.displayName}>{user?.display_name ?? 'Chef'}</Text>
          <View style={styles.levelChip}>
            <Ionicons name="star" size={12} color={Colors.secondary} />
            <Text style={styles.levelChipText}>Level {user?.current_level ?? 1}</Text>
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statEmoji}>🔥</Text>
            <Text style={styles.statValue}>{user?.streak_count ?? 0}</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statEmoji}>📚</Text>
            <Text style={styles.statValue}>{stats.lessonsCompleted}</Text>
            <Text style={styles.statLabel}>Lessons</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statEmoji}>⭐</Text>
            <Text style={styles.statValue}>
              {(user?.current_xp ?? 0).toLocaleString()}
            </Text>
            <Text style={styles.statLabel}>Total XP</Text>
          </View>
        </View>

        {/* Achievements */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Achievements</Text>
          <View style={styles.achievementsGrid}>
            {ACHIEVEMENTS.map((badge) => {
              const earned = user ? badge.requirement(user, stats) : false;
              return (
                <View
                  key={badge.id}
                  style={[styles.achievementCard, !earned && styles.achievementLocked]}
                >
                  <View style={styles.achievementIconWrap}>
                    <Text style={styles.achievementIcon}>{badge.icon}</Text>
                    {earned ? (
                      <View style={styles.checkmarkBadge}>
                        <Ionicons name="checkmark" size={10} color="#FFFFFF" />
                      </View>
                    ) : (
                      <View style={styles.lockOverlay}>
                        <Ionicons name="lock-closed" size={14} color={Colors.gray[400]} />
                      </View>
                    )}
                  </View>
                  <Text
                    style={[styles.achievementTitle, !earned && styles.achievementTitleLocked]}
                    numberOfLines={1}
                  >
                    {badge.title}
                  </Text>
                  <Text style={styles.achievementDesc} numberOfLines={2}>
                    {badge.description}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          <Card style={styles.settingsCard}>
            <TouchableOpacity style={styles.settingsRow}>
              <Ionicons name="nutrition-outline" size={20} color={Colors.text} />
              <Text style={styles.settingsRowText}>Dietary Preferences</Text>
              <Ionicons name="chevron-forward" size={18} color={Colors.gray[400]} />
            </TouchableOpacity>

            <View style={styles.settingsDivider} />

            <View style={styles.settingsRow}>
              <Ionicons name="notifications-outline" size={20} color={Colors.text} />
              <Text style={[styles.settingsRowText, { flex: 1 }]}>Notifications</Text>
              <Switch
                value={notificationsOn}
                onValueChange={setNotificationsOn}
                trackColor={{ false: Colors.gray[200], true: Colors.primaryLight }}
                thumbColor={notificationsOn ? Colors.primary : Colors.gray[100]}
              />
            </View>

            <View style={styles.settingsDivider} />

            <TouchableOpacity style={styles.settingsRow} onPress={handleSignOut}>
              <Ionicons name="log-out-outline" size={20} color={Colors.error} />
              <Text style={[styles.settingsRowText, { color: Colors.error }]}>Sign Out</Text>
              <Ionicons name="chevron-forward" size={18} color={Colors.error + '60'} />
            </TouchableOpacity>
          </Card>
        </View>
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
    paddingBottom: 40,
  },
  skeletonWrap: {
    paddingHorizontal: 20,
  },

  profileTop: {
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 20,
  },
  avatarWrap: {
    position: 'relative',
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarFallback: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: {
    fontSize: 40,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  editBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  displayName: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.dark,
    marginTop: 14,
  },
  levelChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.secondaryLight,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
    marginTop: 6,
  },
  levelChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#8B6914',
  },

  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.cardBg,
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  statEmoji: {
    fontSize: 22,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.dark,
    marginTop: 4,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textLight,
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },

  section: {
    marginTop: 28,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.dark,
    marginBottom: 14,
  },

  achievementsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  achievementCard: {
    width: '48%',
    backgroundColor: Colors.cardBg,
    borderRadius: 14,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 1,
  },
  achievementLocked: {
    opacity: 0.55,
  },
  achievementIconWrap: {
    position: 'relative',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.lightBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  achievementIcon: {
    fontSize: 22,
  },
  checkmarkBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.cardBg,
  },
  lockOverlay: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.gray[200],
    alignItems: 'center',
    justifyContent: 'center',
  },
  achievementTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.dark,
  },
  achievementTitleLocked: {
    color: Colors.gray[500],
  },
  achievementDesc: {
    fontSize: 11,
    color: Colors.textLight,
    marginTop: 2,
    lineHeight: 15,
  },

  settingsCard: {
    padding: 0,
    overflow: 'hidden',
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  settingsRowText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
  },
  settingsDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: 16,
  },
});
