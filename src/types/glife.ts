export type Language = 'en' | 'fa';

export type ThemeMode = 'light' | 'dark' | 'amoled';

export type Category = 'focus' | 'health' | 'learning' | 'mindfulness' | 'craft';

export type Difficulty = 'easy' | 'medium' | 'hard' | 'epic';

export type NavTab = 'today' | 'quests' | 'store' | 'stats' | 'profile';

export interface AvatarOption {
  id: string;
  nameEn: string;
  nameFa: string;
  src: string;
  accent: string;
}

export interface PlayerProfile {
  name: string;
  bio: string;
  avatarId: string;
  customAvatarDataUrl?: string;
  dailyGoal: number;
  level: number;
  xp: number;
  totalXp: number;
  coins: number;
  totalCoinsEarned: number;
  totalCoinsSpent: number;
  hp: number;
  maxHp: number;
  energy: number;
  maxEnergy: number;
  currentStreak: number;
  bestStreak: number;
  totalHabitsCompleted: number;
  totalQuestsCompleted: number;
  totalRewardsRedeemed: number;
  customItemsCreated: number;
  lastActiveDate: string; // YYYY-MM-DD
}

export interface Habit {
  id: string;
  seedKey?: string;
  title: string;
  notes?: string;
  category: Category;
  difficulty: Difficulty;
  xpReward: number;
  coinReward: number;
  energyDelta: number; // negative consumes energy, positive restores energy
  hpGain: number; // optional HP recovery when completed
  streak: number;
  bestStreak: number;
  completedDates: string[]; // array of YYYY-MM-DD
  createdAt: string;
}

export interface QuestSubtask {
  id: string;
  seedKey?: string;
  title: string;
  done: boolean;
}

export interface Quest {
  id: string;
  seedKey?: string;
  title: string;
  description?: string;
  category: Category;
  difficulty: Difficulty;
  xpReward: number;
  coinReward: number;
  energyCost: number;
  dueDate?: string; // YYYY-MM-DD optional
  subtasks: QuestSubtask[];
  completed: boolean;
  completedAt?: string;
  createdAt: string;
}

export interface RewardItem {
  id: string;
  seedKey?: string;
  title: string;
  description?: string;
  category: 'treat' | 'leisure' | 'restoration' | 'milestone';
  cost: number;
  hpRestore?: number;
  energyRestore?: number;
  redeemedCount: number;
  createdAt: string;
}

export interface BadgeDefinition {
  id: string;
  icon: 'flame' | 'trophy' | 'coins' | 'compass' | 'heart' | 'star' | 'gift' | 'sparkles' | 'book' | 'shield';
  target: number;
  bonusXp: number;
  bonusCoins: number;
  metric:
    | 'totalCompletions'
    | 'bestStreak'
    | 'questsCompleted'
    | 'totalCoinsEarned'
    | 'rewardsRedeemed'
    | 'level'
    | 'customItems'
    | 'focusCompletions'
    | 'highHp'
    | 'daysActive';
}

export interface ActivityLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: string;
  type: 'habit' | 'quest' | 'reward' | 'levelup' | 'badge' | 'rest' | 'setback';
  title: string;
  seedKey?: string;
  xpDelta?: number;
  coinDelta?: number;
  hpDelta?: number;
  energyDelta?: number;
}

export interface DailyHistoryRecord {
  date: string; // YYYY-MM-DD
  xpEarned: number;
  coinsEarned: number;
  completions: number;
  byCategory: Record<Category, number>;
}

export interface AppState {
  version: number;
  language: Language;
  theme: ThemeMode;
  launchOnStartup: boolean;
  player: PlayerProfile;
  habits: Habit[];
  quests: Quest[];
  rewards: RewardItem[];
  unlockedBadgeIds: string[];
  activityLog: ActivityLogEntry[];
  history: Record<string, DailyHistoryRecord>;
}

export interface ActionFeedback {
  kind: 'success' | 'levelup' | 'badge' | 'warning' | 'info';
  messageEn: string;
  messageFa: string;
  detailEn?: string;
  detailFa?: string;
}

export interface EngineResult {
  state: AppState;
  feedback?: ActionFeedback;
  leveledUpTo?: number;
  newlyUnlockedBadges: string[];
}
