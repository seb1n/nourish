import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Modal,
  TextInput,
  Pressable,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/lib/constants';
import { useSocialStore, useUserStore } from '@/lib/store';
import SkeletonLoader from '@/components/ui/SkeletonLoader';
import Button from '@/components/ui/Button';
import type { LeaderboardEntry, Friendship } from '@/lib/types';

type Tab = 'leaderboard' | 'friends';

export default function SocialScreen() {
  const { user } = useUserStore();
  const {
    leaderboard,
    friends,
    loading,
    fetchLeaderboard,
    fetchFriends,
    addFriend,
    acceptFriend,
  } = useSocialStore();

  const [activeTab, setActiveTab] = useState<Tab>('leaderboard');
  const [refreshing, setRefreshing] = useState(false);
  const [friendModalVisible, setFriendModalVisible] = useState(false);
  const [searchName, setSearchName] = useState('');
  const [addingFriend, setAddingFriend] = useState(false);

  useEffect(() => {
    fetchLeaderboard();
    fetchFriends();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    if (activeTab === 'leaderboard') {
      await fetchLeaderboard();
    } else {
      await fetchFriends();
    }
    setRefreshing(false);
  }, [activeTab]);

  const handleAddFriend = async () => {
    if (!searchName.trim()) return;
    setAddingFriend(true);
    try {
      await addFriend(searchName.trim());
      Alert.alert('Request Sent', `Friend request sent to "${searchName}".`);
      setFriendModalVisible(false);
      setSearchName('');
    } catch (e: any) {
      Alert.alert('Error', e.message || 'User not found.');
    } finally {
      setAddingFriend(false);
    }
  };

  const renderLeaderboardItem = ({
    item,
    index,
  }: {
    item: LeaderboardEntry;
    index: number;
  }) => {
    const isCurrentUser = item.user_id === user?.id;
    const rank = index + 1;
    const displayName = item.user?.display_name ?? 'Unknown';
    const level = item.user?.current_level ?? 1;
    const isTop = rank <= 10;
    const isBottom = rank > leaderboard.length - 5 && leaderboard.length > 10;

    return (
      <View
        style={[
          styles.lbRow,
          isCurrentUser && styles.lbRowCurrent,
          isTop && styles.lbRowTop,
          isBottom && styles.lbRowBottom,
        ]}
      >
        <Text style={[styles.lbRank, rank <= 3 && styles.lbRankTop]}>
          {rank <= 3 ? ['🥇', '🥈', '🥉'][rank - 1] : `#${rank}`}
        </Text>

        <View style={[styles.lbAvatar, isCurrentUser && styles.lbAvatarCurrent]}>
          <Text style={styles.lbAvatarText}>
            {displayName.charAt(0).toUpperCase()}
          </Text>
        </View>

        <View style={styles.lbInfo}>
          <Text style={[styles.lbName, isCurrentUser && styles.lbNameCurrent]} numberOfLines={1}>
            {displayName}
            {isCurrentUser ? ' (You)' : ''}
          </Text>
          <Text style={styles.lbXp}>{item.weekly_xp.toLocaleString()} XP this week</Text>
        </View>

        <View style={styles.lbLevelBadge}>
          <Text style={styles.lbLevelText}>Lv.{level}</Text>
        </View>
      </View>
    );
  };

  const renderFriendItem = ({ item }: { item: Friendship }) => {
    const friend = item.friend;
    if (!friend) return null;

    return (
      <View style={styles.friendRow}>
        <View style={styles.friendAvatar}>
          <Text style={styles.friendAvatarText}>
            {friend.display_name.charAt(0).toUpperCase()}
          </Text>
        </View>

        <View style={styles.friendInfo}>
          <Text style={styles.friendName} numberOfLines={1}>
            {friend.display_name}
          </Text>
          <View style={styles.friendMeta}>
            <Text style={styles.friendMetaText}>🔥 {friend.streak_count}</Text>
            <Text style={styles.friendMetaText}>Lv.{friend.current_level}</Text>
          </View>
        </View>

        {item.status === 'pending' ? (
          <TouchableOpacity
            style={styles.acceptBtn}
            onPress={() => acceptFriend(item.id)}
          >
            <Text style={styles.acceptBtnText}>Accept</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.friendStatusBadge}>
            <Ionicons name="checkmark-circle" size={16} color={Colors.success} />
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Community</Text>
      </View>

      {/* Tab Toggle */}
      <View style={styles.tabToggle}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'leaderboard' && styles.tabActive]}
          onPress={() => setActiveTab('leaderboard')}
        >
          <Ionicons
            name="trophy"
            size={16}
            color={activeTab === 'leaderboard' ? '#FFFFFF' : Colors.textLight}
          />
          <Text
            style={[styles.tabText, activeTab === 'leaderboard' && styles.tabTextActive]}
          >
            Leaderboard
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'friends' && styles.tabActive]}
          onPress={() => setActiveTab('friends')}
        >
          <Ionicons
            name="people"
            size={16}
            color={activeTab === 'friends' ? '#FFFFFF' : Colors.textLight}
          />
          <Text style={[styles.tabText, activeTab === 'friends' && styles.tabTextActive]}>
            Friends
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {activeTab === 'leaderboard' ? (
        loading && leaderboard.length === 0 ? (
          <View style={styles.skeletonWrap}>
            {[1, 2, 3, 4, 5].map((i) => (
              <SkeletonLoader
                key={i}
                width="100%"
                height={64}
                borderRadius={12}
                style={{ marginBottom: 10 }}
              />
            ))}
          </View>
        ) : (
          <FlatList
            data={leaderboard}
            keyExtractor={(item) => item.id}
            renderItem={renderLeaderboardItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={Colors.primary}
                colors={[Colors.primary]}
              />
            }
            ListEmptyComponent={
              <View style={styles.emptyWrap}>
                <Ionicons name="trophy-outline" size={48} color={Colors.gray[300]} />
                <Text style={styles.emptyText}>No leaderboard data yet this week.</Text>
              </View>
            }
          />
        )
      ) : (
        <>
          <TouchableOpacity
            style={styles.addFriendBtn}
            onPress={() => setFriendModalVisible(true)}
          >
            <Ionicons name="person-add" size={18} color={Colors.primary} />
            <Text style={styles.addFriendText}>Add Friend</Text>
          </TouchableOpacity>

          {loading && friends.length === 0 ? (
            <View style={styles.skeletonWrap}>
              {[1, 2, 3].map((i) => (
                <SkeletonLoader
                  key={i}
                  width="100%"
                  height={64}
                  borderRadius={12}
                  style={{ marginBottom: 10 }}
                />
              ))}
            </View>
          ) : (
            <FlatList
              data={friends}
              keyExtractor={(item) => item.id}
              renderItem={renderFriendItem}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  tintColor={Colors.primary}
                  colors={[Colors.primary]}
                />
              }
              ListEmptyComponent={
                <View style={styles.emptyWrap}>
                  <Ionicons name="people-outline" size={48} color={Colors.gray[300]} />
                  <Text style={styles.emptyText}>No friends yet. Add someone to get started!</Text>
                </View>
              }
            />
          )}
        </>
      )}

      {/* Add Friend Modal */}
      <Modal
        visible={friendModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setFriendModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setFriendModalVisible(false)}
        >
          <Pressable style={styles.modalContent} onPress={() => {}}>
            <Text style={styles.modalTitle}>Add Friend</Text>
            <Text style={styles.modalDesc}>Search by display name</Text>

            <TextInput
              style={styles.modalInput}
              placeholder="Enter display name..."
              placeholderTextColor={Colors.gray[400]}
              value={searchName}
              onChangeText={setSearchName}
              autoCapitalize="none"
              autoCorrect={false}
            />

            <View style={styles.modalActions}>
              <Button
                title="Cancel"
                onPress={() => {
                  setFriendModalVisible(false);
                  setSearchName('');
                }}
                variant="ghost"
                style={{ flex: 1 }}
              />
              <Button
                title="Send Request"
                onPress={handleAddFriend}
                loading={addingFriend}
                disabled={!searchName.trim()}
                style={{ flex: 1 }}
              />
            </View>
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

  tabToggle: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 12,
    backgroundColor: Colors.gray[100],
    borderRadius: 14,
    padding: 4,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 11,
    gap: 6,
  },
  tabActive: {
    backgroundColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textLight,
  },
  tabTextActive: {
    color: '#FFFFFF',
  },

  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },

  skeletonWrap: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },

  lbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.cardBg,
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  lbRowCurrent: {
    backgroundColor: Colors.lightBg,
    borderLeftColor: Colors.primary,
    borderWidth: 1,
    borderColor: Colors.primary + '30',
  },
  lbRowTop: {
    borderLeftColor: Colors.primary + '60',
  },
  lbRowBottom: {
    borderLeftColor: Colors.error + '40',
  },

  lbRank: {
    width: 36,
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textLight,
    textAlign: 'center',
  },
  lbRankTop: {
    fontSize: 18,
  },

  lbAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.gray[200],
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
  lbAvatarCurrent: {
    backgroundColor: Colors.primaryLight,
  },
  lbAvatarText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },

  lbInfo: {
    flex: 1,
    marginLeft: 12,
  },
  lbName: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.dark,
  },
  lbNameCurrent: {
    color: Colors.primary,
    fontWeight: '700',
  },
  lbXp: {
    fontSize: 12,
    color: Colors.textLight,
    marginTop: 1,
  },

  lbLevelBadge: {
    backgroundColor: Colors.lightBg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  lbLevelText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
  },

  addFriendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: 20,
    marginBottom: 12,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
  },
  addFriendText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primary,
  },

  friendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.cardBg,
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  friendAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  friendAvatarText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  friendInfo: {
    flex: 1,
    marginLeft: 12,
  },
  friendName: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.dark,
  },
  friendMeta: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 2,
  },
  friendMetaText: {
    fontSize: 12,
    color: Colors.textLight,
    fontWeight: '500',
  },
  acceptBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
  },
  acceptBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  friendStatusBadge: {
    paddingHorizontal: 6,
  },

  emptyWrap: {
    alignItems: 'center',
    paddingTop: 60,
    gap: 12,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.textLight,
    textAlign: 'center',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    width: '100%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.dark,
  },
  modalDesc: {
    fontSize: 13,
    color: Colors.textLight,
    marginTop: 4,
    marginBottom: 16,
  },
  modalInput: {
    backgroundColor: Colors.gray[50],
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: Colors.dark,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },
});
