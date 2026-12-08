import { BADGE_DEFINITIONS, shiftIsoDate } from '../data/seedData';
import {
  ActivityLogEntry,
  AppState,
  BadgeDefinition,
  Category,
  DailyHistoryRecord,
  Difficulty,
  EngineResult,
  Habit,
  PlayerProfile,
  Quest,
  RewardItem,
} from '../types/glife';

export const DIFFICULTY_PRESETS: Record<
  Difficulty,
  { xp: number; coins: number; energyCost: number }
> = {
  easy: { xp: 15, coins: 10, energyCost: 5 },
  medium: { xp: 30, coins: 15, energyCost: 10 },
  hard: { xp: 45, coins: 25, energyCost: 20 },
  epic: { xp: 90, coins: 50, energyCost: 30 },
};

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function getXpForNextLevel(level: number): number {
  const safeLevel = Math.max(1, Math.floor(level));
  return Math.round(100 + (safeLevel - 1) * 60);
}

export function getRankIndex(level: number, totalRanks: number): number {
  if (totalRanks <= 1) return 0;
  return clamp(Math.floor((Math.max(1, level) - 1) / 2), 0, totalRanks - 1);
}

export function applyXpDelta(
  player: PlayerProfile,
  xpDelta: number
): { player: PlayerProfile; leveledUpTo?: number; levelBonusCoins: number } {
  let level = player.level;
  let xp = player.xp + xpDelta;
  const totalXp = Math.max(0, player.totalXp + xpDelta);
  let levelBonusCoins = 0;
  let leveledUpTo: number | undefined;
  let hp = player.hp;
  let energy = player.energy;

  if (xpDelta >= 0) {
    while (xp >= getXpForNextLevel(level)) {
      xp -= getXpForNextLevel(level);
      level += 1;
      leveledUpTo = level;
      levelBonusCoins += 30 + level * 5;
      hp = player.maxHp;
      energy = player.maxEnergy;
    }
  } else {
    while (xp < 0 && level > 1) {
      level -= 1;
      xp += getXpForNextLevel(level);
    }
    xp = Math.max(0, xp);
  }

  return {
    player: {
      ...player,
      level,
      xp,
      totalXp,
      coins: Math.max(0, player.coins + levelBonusCoins),
      totalCoinsEarned: player.totalCoinsEarned + levelBonusCoins,
      hp,
      energy,
    },
    leveledUpTo,
    levelBonusCoins,
  };
}

function emptyHistoryRecord(date: string): DailyHistoryRecord {
  return {
    date,
    xpEarned: 0,
    coinsEarned: 0,
    completions: 0,
    byCategory: { focus: 0, health: 0, learning: 0, mindfulness: 0, craft: 0 },
  };
}

function updateHistory(
  history: Record<string, DailyHistoryRecord>,
  date: string,
  xpDelta: number,
  coinDelta: number,
  completionDelta: number,
  category?: Category
): Record<string, DailyHistoryRecord> {
  const existing = history[date] ?? emptyHistoryRecord(date);
  const nextByCategory = { ...existing.byCategory };
  if (category) {
    nextByCategory[category] = Math.max(0, (nextByCategory[category] ?? 0) + completionDelta);
  }
  return {
    ...history,
    [date]: {
      date,
      xpEarned: Math.max(0, existing.xpEarned + xpDelta),
      coinsEarned: Math.max(0, existing.coinsEarned + coinDelta),
      completions: Math.max(0, existing.completions + completionDelta),
      byCategory: nextByCategory,
    },
  };
}

export function getBadgeProgress(state: AppState, badge: BadgeDefinition): number {
  const { player, history } = state;
  switch (badge.metric) {
    case 'totalCompletions':
      return player.totalHabitsCompleted + player.totalQuestsCompleted;
    case 'bestStreak':
      return Math.max(player.bestStreak, player.currentStreak);
    case 'questsCompleted':
      return player.totalQuestsCompleted;
    case 'totalCoinsEarned':
      return player.totalCoinsEarned;
    case 'rewardsRedeemed':
      return player.totalRewardsRedeemed;
    case 'level':
      return player.level;
    case 'customItems':
      return player.customItemsCreated;
    case 'focusCompletions':
      return Object.values(history).reduce((acc, rec) => acc + (rec.byCategory.focus || 0), 0);
    case 'highHp':
      return player.hp;
    case 'daysActive':
      return Object.values(history).filter((rec) => rec.completions > 0).length;
    default:
      return 0;
  }
}

export function evaluateBadges(
  state: AppState,
  todayIso: string
): { state: AppState; newlyUnlocked: string[] } {
  const unlockedSet = new Set(state.unlockedBadgeIds);
  const newlyUnlocked: string[] = [];
  let nextPlayer = { ...state.player };
  let nextLogs = [...state.activityLog];

  for (const badge of BADGE_DEFINITIONS) {
    if (unlockedSet.has(badge.id)) continue;
    const progress = getBadgeProgress(state, badge);
    if (progress >= badge.target) {
      unlockedSet.add(badge.id);
      newlyUnlocked.push(badge.id);
      const xpRes = applyXpDelta(nextPlayer, badge.bonusXp);
      nextPlayer = {
        ...xpRes.player,
        coins: xpRes.player.coins + badge.bonusCoins,
        totalCoinsEarned: xpRes.player.totalCoinsEarned + badge.bonusCoins,
      };
      const badgeLog: ActivityLogEntry = {
        id: `log-badge-${badge.id}-${Date.now()}`,
        date: todayIso,
        timestamp: new Date().toISOString(),
        type: 'badge',
        title: badge.id,
        xpDelta: badge.bonusXp,
        coinDelta: badge.bonusCoins,
      };
      nextLogs = [badgeLog, ...nextLogs].slice(0, 80);
    }
  }

  if (newlyUnlocked.length === 0) {
    return { state, newlyUnlocked: [] };
  }

  return {
    state: {
      ...state,
      player: nextPlayer,
      unlockedBadgeIds: Array.from(unlockedSet),
      activityLog: nextLogs,
    },
    newlyUnlocked,
  };
}

export function calculateHabitStreak(completedDates: string[], todayIso: string): number {
  const dateSet = new Set(completedDates);
  let cursor = dateSet.has(todayIso) ? todayIso : shiftIsoDate(todayIso, -1);
  let streak = 0;
  while (dateSet.has(cursor)) {
    streak += 1;
    cursor = shiftIsoDate(cursor, -1);
  }
  return streak;
}

export function toggleHabitToday(
  state: AppState,
  habitId: string,
  todayIso: string
): EngineResult {
  const habit = state.habits.find((h) => h.id === habitId);
  if (!habit) {
    return { state, newlyUnlockedBadges: [] };
  }

  const alreadyDone = habit.completedDates.includes(todayIso);
  const nextCompletedDates = alreadyDone
    ? habit.completedDates.filter((d) => d !== todayIso)
    : [...habit.completedDates, todayIso];

  const nextStreak = calculateHabitStreak(nextCompletedDates, todayIso);
  const nextBestStreak = Math.max(habit.bestStreak, nextStreak);

  const dir = alreadyDone ? -1 : 1;
  const xpDelta = habit.xpReward * dir;
  const coinDelta = habit.coinReward * dir;
  const energyDelta = habit.energyDelta * dir;
  const hpDelta = habit.hpGain * dir;

  const xpResult = applyXpDelta(state.player, xpDelta);
  const nextHabits = state.habits.map((h) =>
    h.id === habitId
      ? {
          ...h,
          completedDates: nextCompletedDates,
          streak: nextStreak,
          bestStreak: nextBestStreak,
        }
      : h
  );

  const anyDoneToday = nextHabits.some((h) => h.completedDates.includes(todayIso));
  const nextPlayerStreak = anyDoneToday
    ? Math.max(state.player.currentStreak, 1)
    : Math.max(0, state.player.currentStreak);

  const updatedPlayer: PlayerProfile = {
    ...xpResult.player,
    coins: Math.max(0, xpResult.player.coins + coinDelta),
    totalCoinsEarned: Math.max(0, xpResult.player.totalCoinsEarned + (coinDelta > 0 ? coinDelta : 0)),
    energy: clamp(xpResult.player.energy + energyDelta, 0, xpResult.player.maxEnergy),
    hp: clamp(xpResult.player.hp + hpDelta, 0, xpResult.player.maxHp),
    totalHabitsCompleted: Math.max(0, xpResult.player.totalHabitsCompleted + dir),
    currentStreak: nextPlayerStreak,
    bestStreak: Math.max(xpResult.player.bestStreak, nextPlayerStreak, nextBestStreak),
    lastActiveDate: todayIso,
  };

  let nextLog = state.activityLog;
  if (!alreadyDone) {
    const entry: ActivityLogEntry = {
      id: `log-habit-${habitId}-${Date.now()}`,
      date: todayIso,
      timestamp: new Date().toISOString(),
      type: 'habit',
      title: habit.title,
      seedKey: habit.seedKey ? `${habit.seedKey}.title` : undefined,
      xpDelta: habit.xpReward,
      coinDelta: habit.coinReward,
      hpDelta: habit.hpGain || undefined,
      energyDelta: habit.energyDelta,
    };
    nextLog = [entry, ...nextLog].slice(0, 80);

    if (xpResult.leveledUpTo) {
      const levelLog: ActivityLogEntry = {
        id: `log-lvl-${xpResult.leveledUpTo}-${Date.now()}`,
        date: todayIso,
        timestamp: new Date().toISOString(),
        type: 'levelup',
        title: `Level ${xpResult.leveledUpTo}`,
        coinDelta: xpResult.levelBonusCoins,
      };
      nextLog = [levelLog, ...nextLog].slice(0, 80);
    }
  }

  const nextHistory = updateHistory(
    state.history,
    todayIso,
    xpDelta,
    coinDelta,
    dir,
    habit.category
  );

  let nextState: AppState = {
    ...state,
    player: updatedPlayer,
    habits: nextHabits,
    activityLog: nextLog,
    history: nextHistory,
  };

  const badgeRes = evaluateBadges(nextState, todayIso);
  nextState = badgeRes.state;

  const feedback = alreadyDone
    ? {
        kind: 'info' as const,
        messageEn: 'Habit unchecked',
        messageFa: 'تکمیل عادت بازگردانی شد',
      }
    : xpResult.leveledUpTo
      ? {
          kind: 'levelup' as const,
          messageEn: `Level ${xpResult.leveledUpTo} Reached!`,
          messageFa: `به سطح ${xpResult.leveledUpTo} رسیدی!`,
          detailEn: `+${xpResult.levelBonusCoins} bonus Coins · HP & Energy restored`,
          detailFa: `+${xpResult.levelBonusCoins} سکه هدیه · سلامت و انرژی کامل شد`,
        }
      : {
          kind: 'success' as const,
          messageEn: `+${habit.xpReward} XP · +${habit.coinReward} Coins`,
          messageFa: `+${habit.xpReward} XP · +${habit.coinReward} سکه`,
          detailEn:
            updatedPlayer.energy <= 15
              ? 'Energy is running low — consider a short rest.'
              : undefined,
          detailFa:
            updatedPlayer.energy <= 15
              ? 'انرژی روزانه کم شده — یک استراحت کوتاه پیشنهاد می‌شود.'
              : undefined,
        };

  return {
    state: nextState,
    feedback,
    leveledUpTo: xpResult.leveledUpTo,
    newlyUnlockedBadges: badgeRes.newlyUnlocked,
  };
}

export function logHabitSetback(
  state: AppState,
  habitId: string,
  todayIso: string,
  hpPenalty = 10
): EngineResult {
  const habit = state.habits.find((h) => h.id === habitId);
  if (!habit) return { state, newlyUnlockedBadges: [] };

  const nextHp = clamp(state.player.hp - hpPenalty, 0, state.player.maxHp);
  const entry: ActivityLogEntry = {
    id: `log-setback-${habitId}-${Date.now()}`,
    date: todayIso,
    timestamp: new Date().toISOString(),
    type: 'setback',
    title: habit.title,
    seedKey: habit.seedKey ? `${habit.seedKey}.title` : undefined,
    hpDelta: -hpPenalty,
  };

  return {
    state: {
      ...state,
      player: {
        ...state.player,
        hp: nextHp,
      },
      activityLog: [entry, ...state.activityLog].slice(0, 80),
    },
    feedback: {
      kind: 'warning',
      messageEn: `Setback logged (-${hpPenalty} HP)`,
      messageFa: `لغزش ثبت شد (-${hpPenalty} HP)`,
      detailEn: 'Take a mindful reset or wellness habit to recover HP.',
      detailFa: 'با استراحت یا یک عادت سلامتی، HP خودت را بازیابی کن.',
    },
    newlyUnlockedBadges: [],
  };
}

export function toggleQuestSubtask(
  state: AppState,
  questId: string,
  subtaskId: string
): AppState {
  return {
    ...state,
    quests: state.quests.map((q) =>
      q.id === questId
        ? {
            ...q,
            subtasks: q.subtasks.map((st) =>
              st.id === subtaskId ? { ...st, done: !st.done } : st
            ),
          }
        : q
    ),
  };
}

export function completeQuest(
  state: AppState,
  questId: string,
  todayIso: string
): EngineResult {
  const quest = state.quests.find((q) => q.id === questId);
  if (!quest || quest.completed) {
    return { state, newlyUnlockedBadges: [] };
  }

  const xpResult = applyXpDelta(state.player, quest.xpReward);
  const updatedPlayer: PlayerProfile = {
    ...xpResult.player,
    coins: xpResult.player.coins + quest.coinReward,
    totalCoinsEarned: xpResult.player.totalCoinsEarned + quest.coinReward,
    energy: clamp(xpResult.player.energy - quest.energyCost, 0, xpResult.player.maxEnergy),
    totalQuestsCompleted: xpResult.player.totalQuestsCompleted + 1,
    lastActiveDate: todayIso,
  };

  const nextQuests = state.quests.map((q) =>
    q.id === questId
      ? {
          ...q,
          completed: true,
          completedAt: todayIso,
          subtasks: q.subtasks.map((st) => ({ ...st, done: true })),
        }
      : q
  );

  const questLog: ActivityLogEntry = {
    id: `log-quest-${questId}-${Date.now()}`,
    date: todayIso,
    timestamp: new Date().toISOString(),
    type: 'quest',
    title: quest.title,
    seedKey: quest.seedKey ? `${quest.seedKey}.title` : undefined,
    xpDelta: quest.xpReward,
    coinDelta: quest.coinReward,
    energyDelta: -quest.energyCost,
  };
  let nextLog: ActivityLogEntry[] = [questLog, ...state.activityLog].slice(0, 80);

  if (xpResult.leveledUpTo) {
    const levelLog: ActivityLogEntry = {
      id: `log-lvl-${xpResult.leveledUpTo}-${Date.now()}`,
      date: todayIso,
      timestamp: new Date().toISOString(),
      type: 'levelup',
      title: `Level ${xpResult.leveledUpTo}`,
      coinDelta: xpResult.levelBonusCoins,
    };
    nextLog = [levelLog, ...nextLog].slice(0, 80);
  }

  const nextHistory = updateHistory(
    state.history,
    todayIso,
    quest.xpReward,
    quest.coinReward,
    1,
    quest.category
  );

  let nextState: AppState = {
    ...state,
    player: updatedPlayer,
    quests: nextQuests,
    activityLog: nextLog,
    history: nextHistory,
  };

  const badgeRes = evaluateBadges(nextState, todayIso);
  nextState = badgeRes.state;

  const feedback = xpResult.leveledUpTo
    ? {
        kind: 'levelup' as const,
        messageEn: `Quest Complete & Level ${xpResult.leveledUpTo}!`,
        messageFa: `مأموریت کامل شد و به سطح ${xpResult.leveledUpTo} رسیدی!`,
        detailEn: `+${quest.xpReward} XP · +${quest.coinReward + xpResult.levelBonusCoins} Coins`,
        detailFa: `+${quest.xpReward} XP · +${quest.coinReward + xpResult.levelBonusCoins} سکه`,
      }
    : {
        kind: 'success' as const,
        messageEn: `Quest completed! +${quest.xpReward} XP · +${quest.coinReward} Coins`,
        messageFa: `مأموریت کامل شد! +${quest.xpReward} XP · +${quest.coinReward} سکه`,
      };

  return {
    state: nextState,
    feedback,
    leveledUpTo: xpResult.leveledUpTo,
    newlyUnlockedBadges: badgeRes.newlyUnlocked,
  };
}

export function redeemReward(
  state: AppState,
  rewardId: string,
  todayIso: string
): EngineResult {
  const reward = state.rewards.find((r) => r.id === rewardId);
  if (!reward) return { state, newlyUnlockedBadges: [] };

  if (state.player.coins < reward.cost) {
    const missing = reward.cost - state.player.coins;
    return {
      state,
      feedback: {
        kind: 'warning',
        messageEn: `Need ${missing} more Coins to redeem this reward.`,
        messageFa: `برای دریافت این جایزه به ${missing} سکه بیشتر نیاز داری.`,
      },
      newlyUnlockedBadges: [],
    };
  }

  const updatedPlayer: PlayerProfile = {
    ...state.player,
    coins: state.player.coins - reward.cost,
    totalCoinsSpent: state.player.totalCoinsSpent + reward.cost,
    hp: clamp(state.player.hp + (reward.hpRestore ?? 0), 0, state.player.maxHp),
    energy: clamp(
      state.player.energy + (reward.energyRestore ?? 0),
      0,
      state.player.maxEnergy
    ),
    totalRewardsRedeemed: state.player.totalRewardsRedeemed + 1,
    lastActiveDate: todayIso,
  };

  const nextRewards = state.rewards.map((r) =>
    r.id === rewardId ? { ...r, redeemedCount: r.redeemedCount + 1 } : r
  );

  const entry: ActivityLogEntry = {
    id: `log-reward-${rewardId}-${Date.now()}`,
    date: todayIso,
    timestamp: new Date().toISOString(),
    type: 'reward',
    title: reward.title,
    seedKey: reward.seedKey ? `${reward.seedKey}.title` : undefined,
    coinDelta: -reward.cost,
    hpDelta: reward.hpRestore,
    energyDelta: reward.energyRestore,
  };

  let nextState: AppState = {
    ...state,
    player: updatedPlayer,
    rewards: nextRewards,
    activityLog: [entry, ...state.activityLog].slice(0, 80),
  };

  const badgeRes = evaluateBadges(nextState, todayIso);
  nextState = badgeRes.state;

  return {
    state: nextState,
    feedback: {
      kind: 'success',
      messageEn: `Reward redeemed (-${reward.cost} Coins)`,
      messageFa: `جایزه دریافت شد (-${reward.cost} سکه)`,
      detailEn:
        reward.hpRestore || reward.energyRestore
          ? `${reward.hpRestore ? `+${reward.hpRestore} HP ` : ''}${reward.energyRestore ? `+${reward.energyRestore} Energy` : ''}`.trim()
          : undefined,
      detailFa:
        reward.hpRestore || reward.energyRestore
          ? `${reward.hpRestore ? `+${reward.hpRestore} HP ` : ''}${reward.energyRestore ? `+${reward.energyRestore} انرژی` : ''}`.trim()
          : undefined,
    },
    newlyUnlockedBadges: badgeRes.newlyUnlocked,
  };
}

export function performRest(state: AppState, todayIso: string): EngineResult {
  const nextEnergy = clamp(state.player.energy + 25, 0, state.player.maxEnergy);
  const nextHp = clamp(state.player.hp + 10, 0, state.player.maxHp);
  const gainedEnergy = nextEnergy - state.player.energy;
  const gainedHp = nextHp - state.player.hp;

  const entry: ActivityLogEntry = {
    id: `log-rest-${Date.now()}`,
    date: todayIso,
    timestamp: new Date().toISOString(),
    type: 'rest',
    title: 'Mindful Rest',
    hpDelta: gainedHp || undefined,
    energyDelta: gainedEnergy || undefined,
  };

  let nextState: AppState = {
    ...state,
    player: {
      ...state.player,
      hp: nextHp,
      energy: nextEnergy,
    },
    activityLog: [entry, ...state.activityLog].slice(0, 80),
  };

  const badgeRes = evaluateBadges(nextState, todayIso);
  nextState = badgeRes.state;

  return {
    state: nextState,
    feedback: {
      kind: 'info',
      messageEn: `Rested: +${gainedEnergy} Energy, +${gainedHp} HP`,
      messageFa: `استراحت ثبت شد: +${gainedEnergy} انرژی، +${gainedHp} HP`,
    },
    newlyUnlockedBadges: badgeRes.newlyUnlocked,
  };
}

export function applyNewDayRollover(state: AppState, todayIso: string): AppState {
  if (state.player.lastActiveDate === todayIso) {
    return state;
  }

  const yesterdayIso = shiftIsoDate(todayIso, -1);
  const hadActivityYesterday = (state.history[yesterdayIso]?.completions ?? 0) > 0;
  const nextStreak = hadActivityYesterday ? state.player.currentStreak : 0;

  // Mild HP decay if an entire day was skipped with zero completions
  const hpPenalty = hadActivityYesterday ? 0 : 8;

  return {
    ...state,
    player: {
      ...state.player,
      energy: state.player.maxEnergy,
      hp: clamp(state.player.hp - hpPenalty, 20, state.player.maxHp),
      currentStreak: nextStreak,
      lastActiveDate: todayIso,
    },
  };
}

export function startFreshDayManual(state: AppState, todayIso: string): EngineResult {
  const nextHabits = state.habits.map((h) => ({
    ...h,
    completedDates: h.completedDates.filter((d) => d !== todayIso),
  }));

  return {
    state: {
      ...state,
      player: {
        ...state.player,
        energy: state.player.maxEnergy,
        hp: clamp(state.player.hp + 15, 0, state.player.maxHp),
      },
      habits: nextHabits,
    },
    feedback: {
      kind: 'info',
      messageEn: 'Daily energy refilled and today’s checklist refreshed.',
      messageFa: 'انرژی روزانه کامل شد و فهرست امروز تازه شد.',
    },
    newlyUnlockedBadges: [],
  };
}

export function addCustomHabit(
  state: AppState,
  input: Omit<Habit, 'id' | 'streak' | 'bestStreak' | 'completedDates' | 'createdAt'>,
  todayIso: string
): EngineResult {
  const habit: Habit = {
    ...input,
    id: `habit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    streak: 0,
    bestStreak: 0,
    completedDates: [],
    createdAt: todayIso,
  };

  let nextState: AppState = {
    ...state,
    habits: [habit, ...state.habits],
    player: {
      ...state.player,
      customItemsCreated: state.player.customItemsCreated + 1,
    },
  };
  const badgeRes = evaluateBadges(nextState, todayIso);
  nextState = badgeRes.state;

  return {
    state: nextState,
    feedback: {
      kind: 'success',
      messageEn: 'New daily habit created.',
      messageFa: 'عادت روزانه جدید ساخته شد.',
    },
    newlyUnlockedBadges: badgeRes.newlyUnlocked,
  };
}

export function addCustomQuest(
  state: AppState,
  input: Omit<Quest, 'id' | 'completed' | 'completedAt' | 'createdAt'>,
  todayIso: string
): EngineResult {
  const quest: Quest = {
    ...input,
    id: `quest-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    completed: false,
    createdAt: todayIso,
  };

  let nextState: AppState = {
    ...state,
    quests: [quest, ...state.quests],
    player: {
      ...state.player,
      customItemsCreated: state.player.customItemsCreated + 1,
    },
  };
  const badgeRes = evaluateBadges(nextState, todayIso);
  nextState = badgeRes.state;

  return {
    state: nextState,
    feedback: {
      kind: 'success',
      messageEn: 'Personal quest added.',
      messageFa: 'مأموریت شخصی اضافه شد.',
    },
    newlyUnlockedBadges: badgeRes.newlyUnlocked,
  };
}

export function addCustomReward(
  state: AppState,
  input: Omit<RewardItem, 'id' | 'redeemedCount' | 'createdAt'>,
  todayIso: string
): EngineResult {
  const reward: RewardItem = {
    ...input,
    id: `reward-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    redeemedCount: 0,
    createdAt: todayIso,
  };

  let nextState: AppState = {
    ...state,
    rewards: [reward, ...state.rewards],
    player: {
      ...state.player,
      customItemsCreated: state.player.customItemsCreated + 1,
    },
  };
  const badgeRes = evaluateBadges(nextState, todayIso);
  nextState = badgeRes.state;

  return {
    state: nextState,
    feedback: {
      kind: 'success',
      messageEn: 'Custom reward added to store.',
      messageFa: 'جایزه جدید به فروشگاه اضافه شد.',
    },
    newlyUnlockedBadges: badgeRes.newlyUnlocked,
  };
}

export interface ComputedStats {
  last7Days: {
    date: string;
    xp: number;
    completions: number;
    coins: number;
    weekdayIndex: number;
  }[];
  last14Days: { date: string; completions: number; intensity: 0 | 1 | 2 | 3 }[];
  categoryTotals: { category: Category; count: number; pct: number }[];
  todayCompletions: number;
  todayGoalPct: number;
}

export function getWeekStartIso(todayIso: string, lang: 'en' | 'fa'): string {
  const [y, m, d] = todayIso.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  const dow = dt.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
  // EN week starts Monday (dow=1): offset = (dow + 6) % 7
  // FA week starts Saturday (dow=6): offset = (dow + 1) % 7
  const offset = lang === 'fa' ? (dow + 1) % 7 : (dow + 6) % 7;
  return shiftIsoDate(todayIso, -offset);
}

export function computeStats(state: AppState, todayIso: string): ComputedStats {
  const weekStart = getWeekStartIso(todayIso, state.language);
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = shiftIsoDate(weekStart, i);
    const rec = state.history[date];
    return {
      date,
      xp: rec?.xpEarned ?? 0,
      completions: rec?.completions ?? 0,
      coins: rec?.coinsEarned ?? 0,
      weekdayIndex: i,
    };
  });

  const last14Days = Array.from({ length: 14 }, (_, i) => {
    const date = shiftIsoDate(todayIso, i - 13);
    const completions = state.history[date]?.completions ?? 0;
    const intensity: 0 | 1 | 2 | 3 =
      completions === 0 ? 0 : completions === 1 ? 1 : completions <= 3 ? 2 : 3;
    return { date, completions, intensity };
  });

  const catMap: Record<Category, number> = {
    focus: 0,
    health: 0,
    learning: 0,
    mindfulness: 0,
    craft: 0,
  };

  for (const rec of Object.values(state.history)) {
    for (const cat of Object.keys(catMap) as Category[]) {
      catMap[cat] += rec.byCategory?.[cat] ?? 0;
    }
  }

  const totalCat = Object.values(catMap).reduce((a, b) => a + b, 0);
  const categoryTotals = (Object.keys(catMap) as Category[])
    .map((category) => ({
      category,
      count: catMap[category],
      pct: totalCat > 0 ? Math.round((catMap[category] / totalCat) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);

  const todayHabitsDone = state.habits.filter((h) => h.completedDates.includes(todayIso)).length;
  const goal = Math.max(1, state.player.dailyGoal);
  const todayGoalPct = Math.min(100, Math.round((todayHabitsDone / goal) * 100));

  return {
    last7Days,
    last14Days,
    categoryTotals,
    todayCompletions: todayHabitsDone,
    todayGoalPct,
  };
}

export function isValidAppState(raw: unknown): raw is AppState {
  if (!raw || typeof raw !== 'object') return false;
  const candidate = raw as Partial<AppState>;
  return (
    typeof candidate.version === 'number' &&
    (candidate.language === 'en' || candidate.language === 'fa') &&
    typeof candidate.theme === 'string' &&
    !!candidate.player &&
    typeof candidate.player.name === 'string' &&
    typeof candidate.player.level === 'number' &&
    Array.isArray(candidate.habits) &&
    Array.isArray(candidate.quests) &&
    Array.isArray(candidate.rewards) &&
    Array.isArray(candidate.unlockedBadgeIds) &&
    Array.isArray(candidate.activityLog) &&
    typeof candidate.history === 'object' &&
    candidate.history !== null
  );
}
