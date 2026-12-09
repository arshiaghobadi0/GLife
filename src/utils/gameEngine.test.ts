import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState } from '../data/seedData';
import {
  addCustomHabit,
  addCustomQuest,
  addCustomReward,
  applyNewDayRollover,
  applyXpDelta,
  completeQuest,
  computeStats,
  getWeekStartIso,
  getXpForNextLevel,
  isValidAppState,
  logHabitSetback,
  performRest,
  redeemReward,
  toggleHabitToday,
  toggleQuestSubtask,
} from './gameEngine';
import { normalizeLaunchOnStartup } from './storage';

const TODAY = '2026-12-08';

test('getXpForNextLevel scales monotonically with level', () => {
  assert.equal(getXpForNextLevel(1), 100);
  assert.equal(getXpForNextLevel(2), 160);
  assert.equal(getXpForNextLevel(3), 220);
  assert.ok(getXpForNextLevel(5) > getXpForNextLevel(4));
});

test('applyXpDelta handles multi-level-up, bonus coins, and full HP/Energy refill', () => {
  const state = createInitialState(TODAY);
  const weakPlayer = {
    ...state.player,
    level: 1,
    xp: 90,
    totalXp: 90,
    hp: 40,
    energy: 20,
    coins: 10,
    totalCoinsEarned: 10,
  };

  // Level 1 needs 100, Level 2 needs 160 => +200 XP from 90 = 290 => lvl 1->2 (190), lvl 2->3 (30 remaining)
  const result = applyXpDelta(weakPlayer, 200);
  assert.equal(result.player.level, 3);
  assert.equal(result.player.xp, 30);
  assert.equal(result.player.totalXp, 290);
  assert.equal(result.leveledUpTo, 3);
  assert.equal(result.player.hp, 100);
  assert.equal(result.player.energy, 100);
  assert.ok(result.levelBonusCoins > 0);
  assert.equal(result.player.coins, 10 + result.levelBonusCoins);
});

test('toggleHabitToday completes and cleanly undoes a habit with XP, Coins, Energy, and Streak', () => {
  const initial = createInitialState(TODAY);
  const targetHabit = initial.habits.find((h) => h.id === 'habit-deep-work')!;
  assert.equal(targetHabit.completedDates.includes(TODAY), false);

  const afterComplete = toggleHabitToday(initial, 'habit-deep-work', TODAY);
  const updatedHabit = afterComplete.state.habits.find((h) => h.id === 'habit-deep-work')!;
  assert.equal(updatedHabit.completedDates.includes(TODAY), true);
  assert.equal(updatedHabit.streak, targetHabit.streak + 1);
  assert.equal(afterComplete.state.player.xp, initial.player.xp + targetHabit.xpReward);
  assert.equal(afterComplete.state.player.coins, initial.player.coins + targetHabit.coinReward);
  assert.equal(afterComplete.state.player.energy, initial.player.energy + targetHabit.energyDelta);

  // Undo completion
  const afterUndo = toggleHabitToday(afterComplete.state, 'habit-deep-work', TODAY);
  const undoneHabit = afterUndo.state.habits.find((h) => h.id === 'habit-deep-work')!;
  assert.equal(undoneHabit.completedDates.includes(TODAY), false);
  assert.equal(afterUndo.state.player.xp, initial.player.xp);
  assert.equal(afterUndo.state.player.coins, initial.player.coins);
  assert.equal(afterUndo.state.player.energy, initial.player.energy);
});

test('completeQuest awards XP/Coins, triggers level up when crossing threshold, and marks subtasks done', () => {
  const initial = createInitialState(TODAY);
  // Initial player is level 2 with 65/160 XP (needs 95 XP for level 3).
  // quest-skill-sprint gives 140 XP -> should trigger Level 3 AND unlock level_3 badge!
  const toggled = toggleQuestSubtask(initial, 'quest-skill-sprint', 'st-5');
  assert.equal(
    toggled.quests.find((q) => q.id === 'quest-skill-sprint')!.subtasks.find((s) => s.id === 'st-5')!.done,
    true
  );

  const res = completeQuest(toggled, 'quest-skill-sprint', TODAY);
  const doneQuest = res.state.quests.find((q) => q.id === 'quest-skill-sprint')!;
  assert.equal(doneQuest.completed, true);
  assert.equal(doneQuest.subtasks.every((s) => s.done), true);
  assert.equal(res.leveledUpTo, 3);
  assert.ok(res.newlyUnlockedBadges.includes('level_3'));
  assert.equal(res.state.player.totalQuestsCompleted, initial.player.totalQuestsCompleted + 1);
});

test('redeemReward prevents overspending and applies HP/Energy restoration on valid purchase', () => {
  const initial = createInitialState(TODAY);
  // Expensive book costs 150, player has 120 -> blocked
  const failed = redeemReward(initial, 'reward-book', TODAY);
  assert.equal(failed.state.player.coins, 120);
  assert.equal(failed.feedback?.kind, 'warning');

  // Restorative tonic costs 30, restores +15 HP, +30 Energy
  const lowVitals = {
    ...initial,
    player: { ...initial.player, hp: 70, energy: 50 },
  };
  const bought = redeemReward(lowVitals, 'reward-tonic', TODAY);
  // 120 - 30 (cost) + 20 (treat_yourself badge bonusCoins) = 110
  assert.equal(bought.state.player.coins, 110);
  assert.equal(bought.state.player.hp, 85);
  assert.equal(bought.state.player.energy, 80);
  assert.equal(bought.state.player.totalRewardsRedeemed, 1);
  assert.ok(bought.newlyUnlockedBadges.includes('treat_yourself'));
});

test('logHabitSetback reduces HP and performRest recovers Energy and HP', () => {
  const initial = createInitialState(TODAY);
  const hurt = logHabitSetback(initial, 'habit-deep-work', TODAY, 15);
  assert.equal(hurt.state.player.hp, initial.player.hp - 15);

  const rested = performRest(hurt.state, TODAY);
  assert.equal(rested.state.player.hp, hurt.state.player.hp + 10);
  assert.equal(rested.state.player.energy, Math.min(100, hurt.state.player.energy + 25));
});

test('creating custom habits, quests, and rewards unlocks World Builder badge at 2 items', () => {
  const initial = createInitialState(TODAY);
  const r1 = addCustomHabit(
    initial,
    {
      title: 'Sketch 10 minutes',
      category: 'craft',
      difficulty: 'easy',
      xpReward: 15,
      coinReward: 10,
      energyDelta: -5,
      hpGain: 0,
    },
    TODAY
  );
  assert.equal(r1.state.habits.length, initial.habits.length + 1);

  const r2 = addCustomQuest(
    r1.state,
    {
      title: 'Launch Side Project',
      category: 'craft',
      difficulty: 'hard',
      xpReward: 100,
      coinReward: 50,
      energyCost: 20,
      subtasks: [],
    },
    TODAY
  );
  assert.equal(r2.state.quests.length, initial.quests.length + 1);
  assert.ok(r2.newlyUnlockedBadges.includes('custom_maker'));

  const r3 = addCustomReward(
    r2.state,
    {
      title: 'Ice Cream Walk',
      category: 'treat',
      cost: 25,
    },
    TODAY
  );
  assert.equal(r3.state.rewards.length, initial.rewards.length + 1);
});

test('applyNewDayRollover refills energy on new calendar day and computeStats builds 7d/14d series', () => {
  const initial = createInitialState(TODAY);
  const tired = { ...initial, player: { ...initial.player, energy: 20 } };
  const rolled = applyNewDayRollover(tired, '2026-12-09');
  assert.equal(rolled.player.energy, 100);
  assert.equal(rolled.player.lastActiveDate, '2026-12-09');

  const stats = computeStats(initial, TODAY);
  assert.equal(stats.last7Days.length, 7);
  assert.equal(stats.last14Days.length, 14);
  assert.equal(stats.categoryTotals.length, 5);
  assert.equal(isValidAppState(initial), true);
  assert.equal(isValidAppState({ broken: true }), false);
});

test('computeStats orders 7-day XP chart Mon-Sun in EN and Sat-Fri in FA', () => {
  // 2026-12-08 is a Tuesday
  assert.equal(getWeekStartIso('2026-12-08', 'en'), '2026-12-07'); // Monday
  assert.equal(getWeekStartIso('2026-12-08', 'fa'), '2026-12-05'); // Saturday

  const enState = { ...createInitialState('2026-12-08'), language: 'en' as const };
  const enStats = computeStats(enState, '2026-12-08');
  assert.deepEqual(
    enStats.last7Days.map((d) => d.date),
    [
      '2026-12-07', // Mon
      '2026-12-08', // Tue
      '2026-12-09', // Wed
      '2026-12-10', // Thu
      '2026-12-11', // Fri
      '2026-12-12', // Sat
      '2026-12-13', // Sun
    ]
  );

  const faState = { ...createInitialState('2026-12-08'), language: 'fa' as const };
  const faStats = computeStats(faState, '2026-12-08');
  assert.deepEqual(
    faStats.last7Days.map((d) => d.date),
    [
      '2026-12-05', // Sat (شنبه)
      '2026-12-06', // Sun (یک‌شنبه)
      '2026-12-07', // Mon (دوشنبه)
      '2026-12-08', // Tue (سه‌شنبه)
      '2026-12-09', // Wed (چهارشنبه)
      '2026-12-10', // Thu (پنج‌شنبه)
      '2026-12-11', // Fri (جمعه)
    ]
  );
});

test('launchOnStartup defaults to true and normalizes legacy saved states', () => {
  const initial = createInitialState(TODAY);
  assert.equal(initial.launchOnStartup, true);
  assert.equal(normalizeLaunchOnStartup(true), true);
  assert.equal(normalizeLaunchOnStartup(false), false);
  assert.equal(normalizeLaunchOnStartup(undefined), true);
  assert.equal(normalizeLaunchOnStartup('invalid'), true);
});


