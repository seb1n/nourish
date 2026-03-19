import { create } from 'zustand';
import { supabase, cache } from './supabase';
import { getLevelFromXp, getXpProgress } from './constants';
import type {
  User,
  SkillPath,
  Lesson,
  UserLessonProgress,
  PantryItem,
  LeaderboardEntry,
  Friendship,
  ScannedIngredient,
  CookingLevel,
  DietaryPreference,
  WellnessGoal,
} from './types';

// ---------- Auth Store ----------
interface AuthState {
  session: any;
  initialized: boolean;
  loading: boolean;
  setSession: (session: any) => void;
  initialize: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  initialized: false,
  loading: false,
  setSession: (session) => set({ session }),
  initialize: async () => {
    const { data } = await supabase.auth.getSession();
    set({ session: data.session, initialized: true });
    supabase.auth.onAuthStateChange((_event, session) => {
      set({ session });
    });
  },
  signInWithEmail: async (email, password) => {
    set({ loading: true });
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    set({ loading: false });
    if (error) throw error;
  },
  signUpWithEmail: async (email, password) => {
    set({ loading: true });
    const { error } = await supabase.auth.signUp({ email, password });
    set({ loading: false });
    if (error) throw error;
  },
  signOut: async () => {
    await supabase.auth.signOut();
    set({ session: null });
  },
}));

// ---------- User Store ----------
interface UserState {
  user: User | null;
  loading: boolean;
  fetchUser: () => Promise<void>;
  createUser: (data: Partial<User>) => Promise<void>;
  updateUser: (data: Partial<User>) => Promise<void>;
  awardXp: (amount: number) => Promise<{ leveledUp: boolean; newLevel: number }>;
  updateStreak: () => Promise<void>;
  useStreakFreeze: () => Promise<boolean>;
}

export const useUserStore = create<UserState>((set, get) => ({
  user: null,
  loading: false,
  fetchUser: async () => {
    set({ loading: true });
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) { set({ loading: false }); return; }

    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', session.user.id)
      .single();

    if (data) set({ user: data as User });
    set({ loading: false });
  },

  createUser: async (userData) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return;

    const newUser = {
      id: session.user.id,
      email: session.user.email,
      display_name: userData.display_name || session.user.email?.split('@')[0] || 'Chef',
      cooking_level: userData.cooking_level || 'beginner',
      dietary_preferences: userData.dietary_preferences || [],
      wellness_goals: userData.wellness_goals || [],
      current_xp: 0,
      current_level: 1,
      gems: 50,
      streak_count: 0,
      longest_streak: 0,
      streak_freeze_count: 1,
    };

    const { data, error } = await supabase.from('users').upsert(newUser).select().single();
    if (data) set({ user: data as User });
    if (error) throw error;
  },

  updateUser: async (userData) => {
    const user = get().user;
    if (!user) return;

    const { data, error } = await supabase
      .from('users')
      .update(userData)
      .eq('id', user.id)
      .select()
      .single();

    if (data) set({ user: data as User });
    if (error) throw error;
  },

  awardXp: async (amount) => {
    const user = get().user;
    if (!user) return { leveledUp: false, newLevel: 1 };

    const newXp = user.current_xp + amount;
    const newLevel = getLevelFromXp(newXp);
    const leveledUp = newLevel > user.current_level;

    await get().updateUser({
      current_xp: newXp,
      current_level: newLevel,
    });

    return { leveledUp, newLevel };
  },

  updateStreak: async () => {
    const user = get().user;
    if (!user) return;

    const today = new Date().toISOString().split('T')[0];

    // Upsert today's streak log
    await supabase.from('streak_log').upsert({
      user_id: user.id,
      activity_date: today,
      xp_earned: 0,
    }, { onConflict: 'user_id,activity_date' });

    // Calculate streak
    const { data: logs } = await supabase
      .from('streak_log')
      .select('activity_date')
      .eq('user_id', user.id)
      .order('activity_date', { ascending: false })
      .limit(365);

    if (!logs || logs.length === 0) return;

    let streak = 1;
    const dates = logs.map(l => l.activity_date);
    for (let i = 0; i < dates.length - 1; i++) {
      const current = new Date(dates[i]);
      const prev = new Date(dates[i + 1]);
      const diff = (current.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24);
      if (diff === 1) streak++;
      else break;
    }

    const longestStreak = Math.max(streak, user.longest_streak);

    await get().updateUser({
      streak_count: streak,
      longest_streak: longestStreak,
      last_activity_date: today,
    });
  },

  useStreakFreeze: async () => {
    const user = get().user;
    if (!user || user.streak_freeze_count <= 0) return false;

    await get().updateUser({
      streak_freeze_count: user.streak_freeze_count - 1,
    });
    return true;
  },
}));

// ---------- Lessons Store ----------
interface LessonsState {
  skillPaths: SkillPath[];
  lessons: Lesson[];
  progress: UserLessonProgress[];
  activeSkillPathId: string | null;
  loading: boolean;
  fetchSkillPaths: () => Promise<void>;
  fetchLessons: (skillPathId: string) => Promise<void>;
  fetchProgress: () => Promise<void>;
  completeLesson: (lessonId: string, stars: number, xpEarned: number) => Promise<void>;
  getNextLesson: () => Lesson | null;
  isLessonCompleted: (lessonId: string) => boolean;
  isLessonAvailable: (lesson: Lesson) => boolean;
  setActiveSkillPath: (id: string) => void;
}

export const useLessonsStore = create<LessonsState>((set, get) => ({
  skillPaths: [],
  lessons: [],
  progress: [],
  activeSkillPathId: null,
  loading: false,

  fetchSkillPaths: async () => {
    // Try cache first
    const cached = await cache.getString('skill_paths');
    if (cached) {
      const paths = JSON.parse(cached) as SkillPath[];
      set({ skillPaths: paths, activeSkillPathId: paths[0]?.id ?? null });
    }

    const { data } = await supabase
      .from('skill_paths')
      .select('*')
      .order('order_index');

    if (data) {
      const paths = data as SkillPath[];
      set({ skillPaths: paths, activeSkillPathId: get().activeSkillPathId ?? paths[0]?.id ?? null });
      cache.set('skill_paths', JSON.stringify(paths));
    }
  },

  fetchLessons: async (skillPathId) => {
    set({ loading: true });
    const cacheKey = `lessons_${skillPathId}`;
    const cached = await cache.getString(cacheKey);
    if (cached) {
      set({ lessons: JSON.parse(cached), loading: false });
    }

    const { data } = await supabase
      .from('lessons')
      .select('*')
      .eq('skill_path_id', skillPathId)
      .order('unit_number')
      .order('order_in_unit');

    if (data) {
      set({ lessons: data as Lesson[], loading: false });
      cache.set(cacheKey, JSON.stringify(data));
    } else {
      set({ loading: false });
    }
  },

  fetchProgress: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return;

    const { data } = await supabase
      .from('user_lesson_progress')
      .select('*')
      .eq('user_id', session.user.id);

    if (data) set({ progress: data as UserLessonProgress[] });
  },

  completeLesson: async (lessonId, stars, xpEarned) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return;

    await supabase.from('user_lesson_progress').upsert({
      user_id: session.user.id,
      lesson_id: lessonId,
      completed: true,
      stars,
      xp_earned: xpEarned,
      completed_at: new Date().toISOString(),
    }, { onConflict: 'user_id,lesson_id' });

    // Update weekly leaderboard
    const today = new Date();
    const dayOfWeek = today.getDay();
    const monday = new Date(today);
    monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
    const weekStart = monday.toISOString().split('T')[0];

    const { data: existing } = await supabase
      .from('leaderboard_entries')
      .select('*')
      .eq('user_id', session.user.id)
      .eq('week_start', weekStart)
      .single();

    if (existing) {
      await supabase.from('leaderboard_entries')
        .update({ weekly_xp: existing.weekly_xp + xpEarned })
        .eq('id', existing.id);
    } else {
      await supabase.from('leaderboard_entries').insert({
        user_id: session.user.id,
        week_start: weekStart,
        weekly_xp: xpEarned,
        league_tier: 'bronze',
      });
    }

    await get().fetchProgress();
  },

  getNextLesson: () => {
    const { lessons, progress } = get();
    const completedIds = new Set(progress.filter(p => p.completed).map(p => p.lesson_id));
    return lessons.find(l => !completedIds.has(l.id)) ?? null;
  },

  isLessonCompleted: (lessonId) => {
    return get().progress.some(p => p.lesson_id === lessonId && p.completed);
  },

  isLessonAvailable: (lesson) => {
    const { lessons, progress } = get();
    const idx = lessons.findIndex(l => l.id === lesson.id);
    if (idx === 0) return true;
    const prevLesson = lessons[idx - 1];
    if (!prevLesson) return true;
    return get().isLessonCompleted(prevLesson.id);
  },

  setActiveSkillPath: (id) => set({ activeSkillPathId: id }),
}));

// ---------- Pantry Store ----------
interface PantryState {
  items: PantryItem[];
  scannedIngredients: ScannedIngredient[];
  scanning: boolean;
  loading: boolean;
  fetchPantry: () => Promise<void>;
  setScannedIngredients: (items: ScannedIngredient[]) => void;
  saveToPantry: (ingredients: ScannedIngredient[], imageUrl?: string) => Promise<void>;
  scanImage: (base64Image: string) => Promise<ScannedIngredient[]>;
  setScanning: (val: boolean) => void;
}

export const usePantryStore = create<PantryState>((set, get) => ({
  items: [],
  scannedIngredients: [],
  scanning: false,
  loading: false,

  fetchPantry: async () => {
    set({ loading: true });
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) { set({ loading: false }); return; }

    const { data } = await supabase
      .from('pantry_items')
      .select('*')
      .eq('user_id', session.user.id)
      .order('scanned_at', { ascending: false });

    if (data) set({ items: data as PantryItem[] });
    set({ loading: false });
  },

  setScannedIngredients: (items) => set({ scannedIngredients: items }),

  saveToPantry: async (ingredients, imageUrl) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return;

    const items = ingredients.map(i => ({
      user_id: session.user.id,
      name: i.name,
      calories_per_100g: i.estimated_calories_per_100g,
      protein_g: i.protein_g,
      carbs_g: i.carbs_g,
      fat_g: i.fat_g,
      image_url: imageUrl ?? null,
    }));

    await supabase.from('pantry_items').insert(items);
    await get().fetchPantry();
  },

  scanImage: async (base64Image) => {
    set({ scanning: true });
    try {
      const { data, error } = await supabase.functions.invoke('image-scan', {
        body: { image: base64Image },
      });
      if (error) throw error;
      const ingredients = data as ScannedIngredient[];
      set({ scannedIngredients: ingredients, scanning: false });
      return ingredients;
    } catch (e) {
      set({ scanning: false });
      throw e;
    }
  },

  setScanning: (val) => set({ scanning: val }),
}));

// ---------- Social Store ----------
interface SocialState {
  leaderboard: LeaderboardEntry[];
  friends: Friendship[];
  loading: boolean;
  fetchLeaderboard: () => Promise<void>;
  fetchFriends: () => Promise<void>;
  addFriend: (friendName: string) => Promise<void>;
  acceptFriend: (friendshipId: string) => Promise<void>;
}

export const useSocialStore = create<SocialState>((set, get) => ({
  leaderboard: [],
  friends: [],
  loading: false,

  fetchLeaderboard: async () => {
    set({ loading: true });
    const today = new Date();
    const dayOfWeek = today.getDay();
    const monday = new Date(today);
    monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
    const weekStart = monday.toISOString().split('T')[0];

    const { data } = await supabase
      .from('leaderboard_entries')
      .select('*, user:users(display_name, avatar_url, current_level)')
      .eq('week_start', weekStart)
      .order('weekly_xp', { ascending: false })
      .limit(50);

    if (data) set({ leaderboard: data as LeaderboardEntry[] });
    set({ loading: false });
  },

  fetchFriends: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return;

    const { data } = await supabase
      .from('friendships')
      .select('*, friend:users!friendships_friend_id_fkey(display_name, avatar_url, current_level, streak_count)')
      .eq('user_id', session.user.id)
      .eq('status', 'accepted');

    if (data) set({ friends: data as Friendship[] });
  },

  addFriend: async (friendName) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return;

    const { data: friendUser } = await supabase
      .from('users')
      .select('id')
      .ilike('display_name', friendName)
      .single();

    if (!friendUser) throw new Error('User not found');

    await supabase.from('friendships').insert({
      user_id: session.user.id,
      friend_id: friendUser.id,
      status: 'pending',
    });
  },

  acceptFriend: async (friendshipId) => {
    await supabase
      .from('friendships')
      .update({ status: 'accepted' })
      .eq('id', friendshipId);
    await get().fetchFriends();
  },
}));
