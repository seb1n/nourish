import { AchievementBadge, DietaryPreference, WellnessGoal } from './types';

export const Colors = {
  primary: '#2D8C4E',
  primaryLight: '#3DA963',
  primaryDark: '#1E6B38',
  secondary: '#F5A623',
  secondaryLight: '#FFD580',
  accent: '#E85D3A',
  accentLight: '#FF8A6C',
  dark: '#1A1A2E',
  text: '#4A4A5A',
  textLight: '#8A8A9A',
  lightBg: '#F0FAF4',
  cardBg: '#FFFFFF',
  border: '#E8E8EE',
  error: '#E53935',
  success: '#2D8C4E',
  warning: '#F5A623',
  gray: {
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
  },
} as const;

export const xpForLevel = (level: number): number => level * 100;

export const getLevelFromXp = (xp: number): number => {
  let level = 1;
  while (xp >= xpForLevel(level + 1)) {
    level++;
  }
  return level;
};

export const getXpProgress = (xp: number): { current: number; needed: number; percentage: number } => {
  const level = getLevelFromXp(xp);
  const currentThreshold = xpForLevel(level);
  const nextThreshold = xpForLevel(level + 1);
  const current = xp - currentThreshold;
  const needed = nextThreshold - currentThreshold;
  return { current, needed, percentage: current / needed };
};

export const DIETARY_OPTIONS: { value: DietaryPreference; label: string }[] = [
  { value: 'vegan', label: 'Vegan' },
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'pescatarian', label: 'Pescatarian' },
  { value: 'gluten-free', label: 'Gluten-Free' },
  { value: 'dairy-free', label: 'Dairy-Free' },
  { value: 'nut-free', label: 'Nut-Free' },
  { value: 'halal', label: 'Halal' },
  { value: 'kosher', label: 'Kosher' },
  { value: 'keto', label: 'Keto' },
  { value: 'paleo', label: 'Paleo' },
];

export const WELLNESS_GOALS: { value: WellnessGoal; label: string; emoji: string }[] = [
  { value: 'eat-healthier', label: 'Eat Healthier', emoji: '🥗' },
  { value: 'learn-to-cook', label: 'Learn to Cook', emoji: '👨‍🍳' },
  { value: 'meal-prep', label: 'Meal Prep', emoji: '📦' },
  { value: 'lose-weight', label: 'Lose Weight', emoji: '⚖️' },
  { value: 'gain-muscle', label: 'Gain Muscle', emoji: '💪' },
  { value: 'reduce-waste', label: 'Reduce Waste', emoji: '♻️' },
  { value: 'save-money', label: 'Save Money', emoji: '💰' },
  { value: 'cook-for-family', label: 'Cook for Family', emoji: '👨‍👩‍👧‍👦' },
];

export const ACHIEVEMENTS: AchievementBadge[] = [
  {
    id: 'first-lesson',
    title: 'First Steps',
    description: 'Complete your first lesson',
    icon: '🎯',
    requirement: (_, stats) => stats.lessonsCompleted >= 1,
  },
  {
    id: '7-day-streak',
    title: 'On Fire!',
    description: 'Maintain a 7-day streak',
    icon: '🔥',
    requirement: (user) => user.longest_streak >= 7,
  },
  {
    id: '30-day-streak',
    title: 'Unstoppable',
    description: 'Maintain a 30-day streak',
    icon: '⚡',
    requirement: (user) => user.longest_streak >= 30,
  },
  {
    id: 'first-scan',
    title: 'Ingredient Scout',
    description: 'Scan your first ingredient',
    icon: '📸',
    requirement: () => false, // checked separately via pantry count
  },
  {
    id: '10-lessons',
    title: 'Getting Serious',
    description: 'Complete 10 lessons',
    icon: '📚',
    requirement: (_, stats) => stats.lessonsCompleted >= 10,
  },
  {
    id: '50-lessons',
    title: 'Kitchen Scholar',
    description: 'Complete 50 lessons',
    icon: '🎓',
    requirement: (_, stats) => stats.lessonsCompleted >= 50,
  },
  {
    id: 'level-5',
    title: 'Rising Chef',
    description: 'Reach Level 5',
    icon: '⭐',
    requirement: (user) => user.current_level >= 5,
  },
  {
    id: 'level-10',
    title: 'Master Chef',
    description: 'Reach Level 10',
    icon: '👑',
    requirement: (user) => user.current_level >= 10,
  },
];

export const SCAN_PROMPT = `Identify all food ingredients visible in this image. For each ingredient, return a JSON array with objects containing: name, estimated_calories_per_100g, protein_g, carbs_g, fat_g, confidence (0-1). Only return the JSON array, no other text.`;
