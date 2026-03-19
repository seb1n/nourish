export type CookingLevel = 'beginner' | 'intermediate' | 'advanced';

export type DietaryPreference =
  | 'vegan'
  | 'vegetarian'
  | 'pescatarian'
  | 'gluten-free'
  | 'dairy-free'
  | 'nut-free'
  | 'halal'
  | 'kosher'
  | 'keto'
  | 'paleo';

export type WellnessGoal =
  | 'eat-healthier'
  | 'learn-to-cook'
  | 'meal-prep'
  | 'lose-weight'
  | 'gain-muscle'
  | 'reduce-waste'
  | 'save-money'
  | 'cook-for-family';

export type LeagueTier = 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';

export type FriendshipStatus = 'pending' | 'accepted';

export interface User {
  id: string;
  email: string;
  display_name: string;
  avatar_url: string | null;
  cooking_level: CookingLevel;
  dietary_preferences: DietaryPreference[];
  wellness_goals: WellnessGoal[];
  current_xp: number;
  current_level: number;
  gems: number;
  streak_count: number;
  longest_streak: number;
  streak_freeze_count: number;
  last_activity_date: string | null;
  created_at: string;
}

export interface SkillPath {
  id: string;
  name: string;
  description: string;
  icon_name: string;
  order_index: number;
  is_free: boolean;
}

export interface Lesson {
  id: string;
  skill_path_id: string;
  title: string;
  description: string;
  unit_number: number;
  order_in_unit: number;
  xp_reward: number;
  duration_minutes: number;
  content: LessonContent;
  wellness_tip: string;
  is_free: boolean;
}

export interface LessonContent {
  steps: LessonStep[];
}

export type LessonStep =
  | ConceptStep
  | QuizStep
  | MatchingStep
  | SequenceStep
  | PracticeStep
  | WellnessTipStep;

export interface ConceptStep {
  type: 'concept';
  title: string;
  body: string;
  image_url?: string;
}

export interface QuizOption {
  id: string;
  text: string;
}

export interface QuizStep {
  type: 'quiz';
  question: string;
  options: QuizOption[];
  correct_option_id: string;
  explanation?: string;
}

export interface MatchingStep {
  type: 'matching';
  instruction?: string;
  pairs: { left: string; right: string }[];
}

export interface SequenceStep {
  type: 'sequence';
  steps: string[];
  time_limit: number;
}

export interface PracticeStep {
  type: 'practice';
  prompt: string;
  requires_photo: boolean;
}

export interface WellnessTipStep {
  type: 'wellness_tip';
  tip: string;
}

export interface UserLessonProgress {
  id: string;
  user_id: string;
  lesson_id: string;
  completed: boolean;
  stars: number;
  xp_earned: number;
  completed_at: string | null;
}

export interface StreakLogEntry {
  id: string;
  user_id: string;
  activity_date: string;
  xp_earned: number;
}

export interface PantryItem {
  id: string;
  user_id: string;
  name: string;
  calories_per_100g: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  image_url: string | null;
  scanned_at: string;
}

export interface LeaderboardEntry {
  id: string;
  user_id: string;
  week_start: string;
  weekly_xp: number;
  league_tier: LeagueTier;
  user?: Pick<User, 'display_name' | 'avatar_url' | 'current_level'>;
}

export interface Friendship {
  id: string;
  user_id: string;
  friend_id: string;
  status: FriendshipStatus;
  created_at: string;
  friend?: Pick<User, 'display_name' | 'avatar_url' | 'current_level' | 'streak_count'>;
}

export interface ScannedIngredient {
  name: string;
  estimated_calories_per_100g: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  confidence: number;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  requirement: (user: User, stats: UserStats) => boolean;
}

export interface UserStats {
  lessonsCompleted: number;
  totalXp: number;
}
