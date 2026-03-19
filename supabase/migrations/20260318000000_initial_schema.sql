-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id uuid PRIMARY KEY DEFAULT auth.uid(),
  email text,
  display_name text,
  avatar_url text,
  cooking_level text CHECK (cooking_level IN ('beginner', 'intermediate', 'advanced')),
  dietary_preferences text[] DEFAULT '{}',
  wellness_goals text[] DEFAULT '{}',
  current_xp integer DEFAULT 0,
  current_level integer DEFAULT 1,
  gems integer DEFAULT 50,
  streak_count integer DEFAULT 0,
  longest_streak integer DEFAULT 0,
  streak_freeze_count integer DEFAULT 1,
  last_activity_date date,
  created_at timestamptz DEFAULT now()
);

-- Skill Paths
CREATE TABLE IF NOT EXISTS public.skill_paths (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  icon_name text,
  order_index integer NOT NULL DEFAULT 0,
  is_free boolean DEFAULT true
);

-- Lessons
CREATE TABLE IF NOT EXISTS public.lessons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  skill_path_id uuid REFERENCES public.skill_paths(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  unit_number integer NOT NULL DEFAULT 1,
  order_in_unit integer NOT NULL DEFAULT 1,
  xp_reward integer DEFAULT 15,
  duration_minutes integer DEFAULT 4,
  content jsonb NOT NULL DEFAULT '{"steps": []}',
  wellness_tip text,
  is_free boolean DEFAULT true
);

-- User Lesson Progress
CREATE TABLE IF NOT EXISTS public.user_lesson_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.users(id) ON DELETE CASCADE,
  lesson_id uuid REFERENCES public.lessons(id) ON DELETE CASCADE,
  completed boolean DEFAULT false,
  stars integer DEFAULT 0 CHECK (stars >= 0 AND stars <= 3),
  xp_earned integer DEFAULT 0,
  completed_at timestamptz,
  UNIQUE(user_id, lesson_id)
);

-- Streak Log
CREATE TABLE IF NOT EXISTS public.streak_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.users(id) ON DELETE CASCADE,
  activity_date date NOT NULL,
  xp_earned integer DEFAULT 0,
  UNIQUE(user_id, activity_date)
);

-- Pantry Items
CREATE TABLE IF NOT EXISTS public.pantry_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  calories_per_100g integer,
  protein_g numeric,
  carbs_g numeric,
  fat_g numeric,
  image_url text,
  scanned_at timestamptz DEFAULT now()
);

-- Leaderboard Entries
CREATE TABLE IF NOT EXISTS public.leaderboard_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.users(id) ON DELETE CASCADE,
  week_start date NOT NULL,
  weekly_xp integer DEFAULT 0,
  league_tier text DEFAULT 'bronze',
  UNIQUE(user_id, week_start)
);

-- Friendships
CREATE TABLE IF NOT EXISTS public.friendships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.users(id) ON DELETE CASCADE,
  friend_id uuid REFERENCES public.users(id) ON DELETE CASCADE,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'accepted')),
  created_at timestamptz DEFAULT now()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_lessons_skill_path ON public.lessons(skill_path_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_user ON public.user_lesson_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_lesson ON public.user_lesson_progress(lesson_id);
CREATE INDEX IF NOT EXISTS idx_streak_log_user ON public.streak_log(user_id);
CREATE INDEX IF NOT EXISTS idx_pantry_user ON public.pantry_items(user_id);
CREATE INDEX IF NOT EXISTS idx_leaderboard_week ON public.leaderboard_entries(week_start);
CREATE INDEX IF NOT EXISTS idx_friendships_user ON public.friendships(user_id);
CREATE INDEX IF NOT EXISTS idx_friendships_friend ON public.friendships(friend_id);

-- Row Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.streak_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pantry_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leaderboard_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.friendships ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can read own profile" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.users FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can read own progress" ON public.user_lesson_progress FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own progress" ON public.user_lesson_progress FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own progress" ON public.user_lesson_progress FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can read own streaks" ON public.streak_log FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own streaks" ON public.streak_log FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can manage own pantry" ON public.pantry_items FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Anyone can read leaderboard" ON public.leaderboard_entries FOR SELECT USING (true);
CREATE POLICY "Users can upsert own leaderboard" ON public.leaderboard_entries FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own leaderboard" ON public.leaderboard_entries FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can read own friendships" ON public.friendships FOR SELECT USING (auth.uid() = user_id OR auth.uid() = friend_id);
CREATE POLICY "Users can create friendships" ON public.friendships FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update friendships" ON public.friendships FOR UPDATE USING (auth.uid() = friend_id);

-- Skill paths and lessons are publicly readable
ALTER TABLE public.skill_paths ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read skill paths" ON public.skill_paths FOR SELECT USING (true);
CREATE POLICY "Anyone can read lessons" ON public.lessons FOR SELECT USING (true);

-- Leaderboard needs to join user info
CREATE POLICY "Anyone can read user display info for leaderboard" ON public.users
  FOR SELECT USING (true);
