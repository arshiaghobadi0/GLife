import { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Calendar,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Coins,
  Compass,
  Contrast,
  Download,
  Flame,
  HeartPulse,
  ListPlus,
  Moon,
  Plus,
  Search,
  ShoppingBag,
  Sprout,
  Sun,
  UserCircle2,
  X,
} from 'lucide-react';
import { AvatarImg } from './components/AvatarImg';
import { ConfirmModal } from './components/ConfirmModal';
import { FeedbackToast } from './components/FeedbackToast';
import { ItemFormModal, ModalTarget } from './components/ItemFormModal';
import { OrientationGuard } from './components/OrientationGuard';
import { ProfileSettingsView } from './components/ProfileSettingsView';
import { QuestsHabitsView } from './components/QuestsHabitsView';
import { RewardsView } from './components/RewardsView';
import { StatsBadgesView } from './components/StatsBadgesView';
import { TodayView } from './components/TodayView';
import { formatNumber, formatShortDate, TRANSLATIONS } from './data/i18n';
import { createInitialState, getLocalIsoDate } from './data/seedData';
import {
  ActionFeedback,
  AppState,
  Category,
  Habit,
  Language,
  NavTab,
  Quest,
  RewardItem,
  ThemeMode,
} from './types/glife';
import {
  addCustomHabit,
  addCustomQuest,
  addCustomReward,
  completeQuest,
  getXpForNextLevel,
  isValidAppState,
  logHabitSetback,
  performRest,
  redeemReward,
  startFreshDayManual,
  toggleHabitToday,
  toggleQuestSubtask,
} from './utils/gameEngine';
import {
  loadLocalState,
  normalizeLaunchOnStartup,
  normalizeTheme,
  saveLocalState,
} from './utils/storage';
import {
  isTauriRuntime,
  saveNativeBackup,
  setNativeAutostartEnabled,
} from './utils/tauriBridge';

type PendingConfirm =
  | { kind: 'reset' }
  | { kind: 'deleteHabit'; habit: Habit }
  | { kind: 'deleteQuest'; quest: Quest }
  | { kind: 'deleteReward'; reward: RewardItem };

const THEME_CYCLE: ThemeMode[] = ['light', 'dark', 'amoled'];
const CATEGORIES: Category[] = ['focus', 'health', 'learning', 'mindfulness', 'craft'];

export default function App() {
  const [state, setState] = useState<AppState>(() => loadLocalState());
  const [activeTab, setActiveTab] = useState<NavTab>('today');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [tagsExpanded, setTagsExpanded] = useState(true);
  const [modalTarget, setModalTarget] = useState<ModalTarget | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm | null>(null);
  const [feedback, setFeedback] = useState<ActionFeedback | null>(null);

  const todayIso = getLocalIsoDate();
  const { language: lang, theme, player } = state;
  const t = TRANSLATIONS[lang];

  // Persist to localStorage on every state update
  useEffect(() => {
    saveLocalState(state);
  }, [state]);

  // Sync HTML dir, lang, theme attribute, and .dark class
  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'fa' ? 'rtl' : 'ltr';
    root.setAttribute('data-theme', theme);
    if (theme === 'light') {
      root.classList.remove('dark');
    } else {
      root.classList.add('dark');
    }
  }, [lang, theme]);

  // Sync OS launch-on-startup setting when running inside Tauri desktop shell
  useEffect(() => {
    if (!isTauriRuntime()) return;
    let cancelled = false;
    setNativeAutostartEnabled(state.launchOnStartup)
      .then((actual) => {
        if (!cancelled && typeof actual === 'boolean' && actual !== state.launchOnStartup) {
          setState((prev) => ({ ...prev, launchOnStartup: actual }));
        }
      })
      .catch(() => {
        // Ignore startup sync errors on platforms where autostart is unsupported
      });
    return () => {
      cancelled = true;
    };
    // Sync once on desktop launch using initial stored preference
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-dismiss feedback toast after 3.8s
  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 3800);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const showBadgeOrFeedback = useCallback(
    (baseFeedback: ActionFeedback | undefined, newlyUnlockedBadges: string[]) => {
      if (newlyUnlockedBadges.length > 0 && baseFeedback?.kind !== 'levelup') {
        const firstId = newlyUnlockedBadges[0];
        setFeedback({
          kind: 'badge',
          messageEn: `Badge Unlocked: ${TRANSLATIONS.en.badges[firstId]?.title ?? firstId}`,
          messageFa: `نشان جدید باز شد: ${TRANSLATIONS.fa.badges[firstId]?.title ?? firstId}`,
          detailEn: baseFeedback?.messageEn,
          detailFa: baseFeedback?.messageFa,
        });
      } else if (baseFeedback) {
        setFeedback(baseFeedback);
      }
    },
    []
  );

  const handleToggleHabit = useCallback(
    (habitId: string) => {
      setState((prev) => {
        const res = toggleHabitToday(prev, habitId, todayIso);
        showBadgeOrFeedback(res.feedback, res.newlyUnlockedBadges);
        return res.state;
      });
    },
    [todayIso, showBadgeOrFeedback]
  );

  const handleSetbackHabit = useCallback(
    (habitId: string) => {
      setState((prev) => {
        const res = logHabitSetback(prev, habitId, todayIso, 10);
        showBadgeOrFeedback(res.feedback, res.newlyUnlockedBadges);
        return res.state;
      });
    },
    [todayIso, showBadgeOrFeedback]
  );

  const handleToggleSubtask = useCallback((questId: string, subtaskId: string) => {
    setState((prev) => toggleQuestSubtask(prev, questId, subtaskId));
  }, []);

  const handleCompleteQuest = useCallback(
    (questId: string) => {
      setState((prev) => {
        const res = completeQuest(prev, questId, todayIso);
        showBadgeOrFeedback(res.feedback, res.newlyUnlockedBadges);
        return res.state;
      });
    },
    [todayIso, showBadgeOrFeedback]
  );

  const handleRedeemReward = useCallback(
    (rewardId: string) => {
      setState((prev) => {
        const res = redeemReward(prev, rewardId, todayIso);
        showBadgeOrFeedback(res.feedback, res.newlyUnlockedBadges);
        return res.state;
      });
    },
    [todayIso, showBadgeOrFeedback]
  );

  const handleRest = useCallback(() => {
    setState((prev) => {
      const res = performRest(prev, todayIso);
      showBadgeOrFeedback(res.feedback, res.newlyUnlockedBadges);
      return res.state;
    });
  }, [todayIso, showBadgeOrFeedback]);

  const handleStartFreshDay = useCallback(() => {
    setState((prev) => {
      const res = startFreshDayManual(prev, todayIso);
      showBadgeOrFeedback(res.feedback, res.newlyUnlockedBadges);
      return res.state;
    });
  }, [todayIso, showBadgeOrFeedback]);

  const handleSaveHabit = useCallback(
    (
      data: Omit<Habit, 'id' | 'streak' | 'bestStreak' | 'completedDates' | 'createdAt'>,
      editingId?: string
    ) => {
      if (editingId) {
        setState((prev) => ({
          ...prev,
          habits: prev.habits.map((h) =>
            h.id === editingId ? { ...h, ...data, seedKey: undefined } : h
          ),
        }));
        setFeedback({
          kind: 'success',
          messageEn: 'Habit updated.',
          messageFa: 'عادت به‌روزرسانی شد.',
        });
      } else {
        setState((prev) => {
          const res = addCustomHabit(prev, data, todayIso);
          showBadgeOrFeedback(res.feedback, res.newlyUnlockedBadges);
          return res.state;
        });
      }
    },
    [todayIso, showBadgeOrFeedback]
  );

  const handleSaveQuest = useCallback(
    (
      data: Omit<Quest, 'id' | 'completed' | 'completedAt' | 'createdAt'>,
      editingId?: string
    ) => {
      if (editingId) {
        setState((prev) => ({
          ...prev,
          quests: prev.quests.map((q) =>
            q.id === editingId ? { ...q, ...data, seedKey: undefined } : q
          ),
        }));
        setFeedback({
          kind: 'success',
          messageEn: 'Quest updated.',
          messageFa: 'مأموریت به‌روزرسانی شد.',
        });
      } else {
        setState((prev) => {
          const res = addCustomQuest(prev, data, todayIso);
          showBadgeOrFeedback(res.feedback, res.newlyUnlockedBadges);
          return res.state;
        });
      }
    },
    [todayIso, showBadgeOrFeedback]
  );

  const handleQuickAddHabit = useCallback(
    (title: string) => {
      const clean = title.trim();
      if (!clean) return;
      handleSaveHabit({
        title: clean,
        category: selectedCategory === 'all' ? 'focus' : selectedCategory,
        difficulty: 'medium',
        xpReward: 25,
        coinReward: 15,
        energyDelta: -10,
        hpGain: 0,
      });
    },
    [handleSaveHabit, selectedCategory]
  );

  const handleQuickAddQuest = useCallback(
    (title: string) => {
      const clean = title.trim();
      if (!clean) return;
      handleSaveQuest({
        title: clean,
        category: selectedCategory === 'all' ? 'focus' : selectedCategory,
        difficulty: 'medium',
        xpReward: 60,
        coinReward: 35,
        energyCost: 15,
        subtasks: [],
      });
    },
    [handleSaveQuest, selectedCategory]
  );

  const handleSaveReward = useCallback(
    (data: Omit<RewardItem, 'id' | 'redeemedCount' | 'createdAt'>, editingId?: string) => {
      if (editingId) {
        setState((prev) => ({
          ...prev,
          rewards: prev.rewards.map((r) =>
            r.id === editingId ? { ...r, ...data, seedKey: undefined } : r
          ),
        }));
        setFeedback({
          kind: 'success',
          messageEn: 'Reward updated.',
          messageFa: 'جایزه به‌روزرسانی شد.',
        });
      } else {
        setState((prev) => {
          const res = addCustomReward(prev, data, todayIso);
          showBadgeOrFeedback(res.feedback, res.newlyUnlockedBadges);
          return res.state;
        });
      }
    },
    [todayIso, showBadgeOrFeedback]
  );

  const handleConfirmAction = useCallback(() => {
    if (!pendingConfirm) return;
    if (pendingConfirm.kind === 'reset') {
      const fresh = createInitialState(todayIso);
      setState({
        ...fresh,
        language: state.language,
        theme: state.theme,
        launchOnStartup: state.launchOnStartup,
      });
      setFeedback({
        kind: 'info',
        messageEn: 'Progress reset to starter journey.',
        messageFa: 'پیشرفت به حالت اولیه بازنشانی شد.',
      });
    } else if (pendingConfirm.kind === 'deleteHabit') {
      setState((prev) => ({
        ...prev,
        habits: prev.habits.filter((h) => h.id !== pendingConfirm.habit.id),
      }));
    } else if (pendingConfirm.kind === 'deleteQuest') {
      setState((prev) => ({
        ...prev,
        quests: prev.quests.filter((q) => q.id !== pendingConfirm.quest.id),
      }));
    } else if (pendingConfirm.kind === 'deleteReward') {
      setState((prev) => ({
        ...prev,
        rewards: prev.rewards.filter((r) => r.id !== pendingConfirm.reward.id),
      }));
    }
    setPendingConfirm(null);
  }, [pendingConfirm, todayIso, state.language, state.theme, state.launchOnStartup]);

  const handleExportBackup = useCallback(async () => {
    const filename = `glife-backup-${todayIso}.json`;
    const payload = JSON.stringify(state, null, 2);

    if (isTauriRuntime()) {
      try {
        await saveNativeBackup(filename, payload);
        setFeedback({
          kind: 'success',
          messageEn: 'Backup saved to app data folder.',
          messageFa: 'فایل پشتیبان در پوشه داده‌های برنامه ذخیره شد.',
        });
        return;
      } catch {
        // Fall through to standard browser download if native save fails
      }
    }

    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback({
      kind: 'success',
      messageEn: 'Backup file downloaded.',
      messageFa: 'فایل پشتیبان دانلود شد.',
    });
  }, [state, todayIso]);

  const handleImportBackup = useCallback((jsonText: string) => {
    try {
      const parsed: unknown = JSON.parse(jsonText);
      if (!isValidAppState(parsed)) {
        setFeedback({
          kind: 'warning',
          messageEn: TRANSLATIONS.en.profile.importError,
          messageFa: TRANSLATIONS.fa.profile.importError,
        });
        return;
      }
      const nextLaunchOnStartup = normalizeLaunchOnStartup(parsed.launchOnStartup);
      setState({
        ...parsed,
        theme: normalizeTheme(parsed.theme),
        launchOnStartup: nextLaunchOnStartup,
      });
      if (isTauriRuntime()) {
        setNativeAutostartEnabled(nextLaunchOnStartup).catch(() => {
          // Ignore OS autostart sync error during backup import
        });
      }
      setFeedback({
        kind: 'success',
        messageEn: TRANSLATIONS.en.profile.importSuccess,
        messageFa: TRANSLATIONS.fa.profile.importSuccess,
      });
    } catch {
      setFeedback({
        kind: 'warning',
        messageEn: TRANSLATIONS.en.profile.importError,
        messageFa: TRANSLATIONS.fa.profile.importError,
      });
    }
  }, []);

  const handleToggleLaunchOnStartup = useCallback(async (nextEnabled: boolean) => {
    setState((prev) => ({ ...prev, launchOnStartup: nextEnabled }));
    if (isTauriRuntime()) {
      try {
        const applied = await setNativeAutostartEnabled(nextEnabled);
        if (typeof applied === 'boolean' && applied !== nextEnabled) {
          setState((prev) => ({ ...prev, launchOnStartup: applied }));
        }
      } catch {
        setState((prev) => ({ ...prev, launchOnStartup: !nextEnabled }));
        setFeedback({
          kind: 'warning',
          messageEn: TRANSLATIONS.en.profile.startupErrorToast,
          messageFa: TRANSLATIONS.fa.profile.startupErrorToast,
        });
        return;
      }
    }
    setFeedback({
      kind: 'success',
      messageEn: nextEnabled
        ? TRANSLATIONS.en.profile.startupEnabledToast
        : TRANSLATIONS.en.profile.startupDisabledToast,
      messageFa: nextEnabled
        ? TRANSLATIONS.fa.profile.startupEnabledToast
        : TRANSLATIONS.fa.profile.startupDisabledToast,
    });
  }, []);

  const remainingHabitsCount = state.habits.filter(
    (h) => !h.completedDates.includes(todayIso)
  ).length;
  const activeQuestsCount = state.quests.filter((q) => !q.completed).length;
  const totalGrowthItems = state.habits.length + state.quests.length;

  const navItems: {
    id: NavTab;
    label: string;
    mobileLabel: string;
    icon: typeof Sun;
    dotColor: string;
    count: string;
  }[] = [
    {
      id: 'today',
      label: t.nav.today,
      mobileLabel: t.nav.today,
      icon: Compass,
      dotColor: 'var(--gl-smart-blue)',
      count: formatNumber(remainingHabitsCount + activeQuestsCount, lang),
    },
    {
      id: 'quests',
      label: t.nav.quests,
      mobileLabel: lang === 'fa' ? 'مأموریت‌ها' : 'Quests',
      icon: CheckSquare,
      dotColor: 'var(--gl-smart-green)',
      count: formatNumber(totalGrowthItems, lang),
    },
    {
      id: 'store',
      label: t.nav.store,
      mobileLabel: lang === 'fa' ? 'فروشگاه' : 'Store',
      icon: ShoppingBag,
      dotColor: 'var(--gl-smart-amber)',
      count: formatNumber(state.rewards.length, lang),
    },
    {
      id: 'stats',
      label: t.nav.stats,
      mobileLabel: lang === 'fa' ? 'آمار' : 'Stats',
      icon: BarChart3,
      dotColor: 'var(--gl-smart-coral)',
      count: formatNumber(state.unlockedBadgeIds.length, lang),
    },
    {
      id: 'profile',
      label: t.nav.profile,
      mobileLabel: lang === 'fa' ? 'پروفایل' : 'Profile',
      icon: UserCircle2,
      dotColor: 'var(--gl-text-muted)',
      count: `${lang === 'fa' ? 'س' : 'Lv'}${formatNumber(player.level, lang)}`,
    },
  ];

  const primaryActionLabel =
    activeTab === 'store' ? t.actions.newReward : t.actions.newQuest;
  const handlePrimaryAction = () => {
    if (activeTab === 'store') {
      setModalTarget({ kind: 'reward' });
    } else {
      setModalTarget({ kind: 'quest' });
    }
  };

  const handleSelectTag = (cat: Category | 'all') => {
    setSelectedCategory(cat);
    if (activeTab !== 'today' && activeTab !== 'quests') {
      setActiveTab('today');
    }
  };

  const nextLevelXp = getXpForNextLevel(player.level);
  const xpPct = Math.min(100, Math.round((player.xp / nextLevelXp) * 100));

  const cycleTheme = () => {
    setState((prev) => {
      const idx = THEME_CYCLE.indexOf(prev.theme);
      const next = THEME_CYCLE[(idx + 1) % THEME_CYCLE.length];
      return { ...prev, theme: next };
    });
  };

  const toggleLanguage = () => {
    setState((prev) => ({ ...prev, language: prev.language === 'en' ? 'fa' : 'en' }));
  };

  const ThemeIcon = theme === 'light' ? Sun : theme === 'dark' ? Moon : Contrast;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[var(--gl-canvas)]">
      {/* Desktop Floating Rounded Sidebar Card (Apple Reminders / Kanban Aesthetic) */}
      <aside className="hidden lg:block lg:w-[312px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen p-3.5">
        <div className="h-full rounded-[26px] gl-sidebar-card flex flex-col overflow-hidden">
          {/* Sidebar Top Utility Row */}
          <div className="px-4 pt-3.5 pb-2.5 flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-2 min-w-0">
              <span className="font-display text-lg font-extrabold tracking-tight text-[var(--gl-text)] whitespace-nowrap">
                {t.appName}
              </span>
              <span className="text-[11px] font-data text-[var(--gl-text-muted)] truncate">
                {formatShortDate(todayIso, lang)}
              </span>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setModalTarget({ kind: 'habit' })}
                title={t.actions.newHabit}
                aria-label={t.actions.newHabit}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--gl-text-secondary)] hover:text-[var(--gl-text)] hover:bg-[var(--gl-tile-bg)] transition-colors cursor-pointer"
              >
                <ListPlus className="w-[17px] h-[17px]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={cycleTheme}
                title={t.themes[theme].name}
                aria-label={lang === 'fa' ? 'تغییر تم نمایش' : 'Cycle visual theme'}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--gl-text-secondary)] hover:text-[var(--gl-text)] hover:bg-[var(--gl-tile-bg)] transition-colors cursor-pointer"
              >
                <ThemeIcon className="w-[17px] h-[17px]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={toggleLanguage}
                aria-label={
                  lang === 'fa' ? 'تغییر زبان به انگلیسی' : 'Switch language to Persian'
                }
                className="h-8 px-2 rounded-full text-[11px] font-bold tracking-wide text-[var(--gl-text-secondary)] hover:text-[var(--gl-text)] hover:bg-[var(--gl-tile-bg)] transition-colors cursor-pointer"
              >
                {lang === 'en' ? 'FA' : 'EN'}
              </button>
            </div>
          </div>

          {/* Scrollable Sidebar Body */}
          <div className="flex-1 overflow-y-auto px-3.5 pb-3 space-y-5">
            {/* 2x2 Vibrant Smart-List Metric Tiles */}
            <div className="grid grid-cols-2 gap-2.5 pt-0.5">
              {/* Sky Blue — Today */}
              <button
                type="button"
                onClick={() => setActiveTab('today')}
                aria-current={activeTab === 'today' ? 'page' : undefined}
                className={`rounded-[16px] p-3 text-white text-start flex flex-col justify-between min-h-[78px] transition-all cursor-pointer ${
                  activeTab === 'today'
                    ? 'ring-2 ring-offset-2 ring-offset-[var(--gl-sidebar-bg)] ring-[#57a4e8]'
                    : 'hover:brightness-[0.97]'
                }`}
                style={{ backgroundColor: 'var(--gl-smart-blue)' }}
              >
                <div className="w-full flex items-start justify-between gap-2">
                  <span className="w-7 h-7 rounded-lg bg-white/22 flex items-center justify-center shrink-0">
                    <Calendar className="w-4 h-4 text-white" aria-hidden="true" />
                  </span>
                  <span className="text-xl font-bold font-data leading-none tracking-tight">
                    {formatNumber(remainingHabitsCount + activeQuestsCount, lang)}
                  </span>
                </div>
                <span className="mt-2 text-xs font-semibold tracking-tight text-white/95 truncate w-full">
                  {t.sidebar.smartToday}
                </span>
              </button>

              {/* Mint Green — Growth */}
              <button
                type="button"
                onClick={() => setActiveTab('quests')}
                aria-current={activeTab === 'quests' ? 'page' : undefined}
                className={`rounded-[16px] p-3 text-white text-start flex flex-col justify-between min-h-[78px] transition-all cursor-pointer ${
                  activeTab === 'quests'
                    ? 'ring-2 ring-offset-2 ring-offset-[var(--gl-sidebar-bg)] ring-[#63c785]'
                    : 'hover:brightness-[0.97]'
                }`}
                style={{ backgroundColor: 'var(--gl-smart-green)' }}
              >
                <div className="w-full flex items-start justify-between gap-2">
                  <span className="w-7 h-7 rounded-lg bg-white/22 flex items-center justify-center shrink-0">
                    <Sprout className="w-4 h-4 text-white" aria-hidden="true" />
                  </span>
                  <span className="text-xl font-bold font-data leading-none tracking-tight">
                    {formatNumber(totalGrowthItems, lang)}
                  </span>
                </div>
                <span className="mt-2 text-xs font-semibold tracking-tight text-white/95 truncate w-full">
                  {t.sidebar.smartGrowth}
                </span>
              </button>

              {/* Coral Red — Your Day / Streak */}
              <button
                type="button"
                onClick={() => setActiveTab('stats')}
                aria-current={activeTab === 'stats' ? 'page' : undefined}
                className={`rounded-[16px] p-3 text-white text-start flex flex-col justify-between min-h-[78px] transition-all cursor-pointer ${
                  activeTab === 'stats'
                    ? 'ring-2 ring-offset-2 ring-offset-[var(--gl-sidebar-bg)] ring-[#e76d66]'
                    : 'hover:brightness-[0.97]'
                }`}
                style={{ backgroundColor: 'var(--gl-smart-coral)' }}
              >
                <div className="w-full flex items-start justify-between gap-2">
                  <span className="w-7 h-7 rounded-lg bg-white/22 flex items-center justify-center shrink-0">
                    <Flame className="w-4 h-4 text-white" aria-hidden="true" />
                  </span>
                  <span className="text-xl font-bold font-data leading-none tracking-tight">
                    {formatNumber(player.currentStreak, lang)}
                  </span>
                </div>
                <span className="mt-2 text-xs font-semibold tracking-tight text-white/95 truncate w-full">
                  {t.sidebar.smartYourDay}
                </span>
              </button>

              {/* Warm Amber — Rewards / Coins */}
              <button
                type="button"
                onClick={() => setActiveTab('store')}
                aria-current={activeTab === 'store' ? 'page' : undefined}
                className={`rounded-[16px] p-3 text-white text-start flex flex-col justify-between min-h-[78px] transition-all cursor-pointer ${
                  activeTab === 'store'
                    ? 'ring-2 ring-offset-2 ring-offset-[var(--gl-sidebar-bg)] ring-[#f2b35d]'
                    : 'hover:brightness-[0.97]'
                }`}
                style={{ backgroundColor: 'var(--gl-smart-amber)' }}
              >
                <div className="w-full flex items-start justify-between gap-2">
                  <span className="w-7 h-7 rounded-lg bg-white/22 flex items-center justify-center shrink-0">
                    <Coins className="w-4 h-4 text-white" aria-hidden="true" />
                  </span>
                  <span className="text-xl font-bold font-data leading-none tracking-tight">
                    {formatNumber(player.coins, lang)}
                  </span>
                </div>
                <span className="mt-2 text-xs font-semibold tracking-tight text-white/95 truncate w-full">
                  {t.sidebar.smartRewards}
                </span>
              </button>
            </div>

            {/* My Lists Navigation Section */}
            <nav aria-label={t.sidebar.myLists} className="space-y-1">
              <p className="px-2 pb-1 text-xs font-semibold text-[var(--gl-text-muted)]">
                {t.sidebar.myLists}
              </p>
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`w-full min-h-[40px] px-2 py-1.5 rounded-xl flex items-center gap-2.5 text-[13.5px] transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--gl-tile-bg)] font-bold text-[var(--gl-text)]'
                        : 'font-medium text-[var(--gl-text-secondary)] hover:bg-[var(--gl-tile-bg)] hover:text-[var(--gl-text)]'
                    }`}
                  >
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-white"
                      style={{ backgroundColor: item.dotColor }}
                    >
                      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <span className="flex-1 text-start truncate">{item.label}</span>
                    <span className="text-xs font-data text-[var(--gl-text-muted)] shrink-0">
                      {item.count}
                    </span>
                    <ChevronRight
                      className="w-3.5 h-3.5 text-[var(--gl-text-muted)]/70 rtl:rotate-180 shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </nav>

            {/* Collapsible Interactive Tags Section */}
            <div className="pt-2 border-t gl-divider">
              <button
                type="button"
                onClick={() => setTagsExpanded((v) => !v)}
                aria-expanded={tagsExpanded}
                className="w-full px-2 py-1.5 flex items-center justify-between text-xs font-semibold text-[var(--gl-text-muted)] hover:text-[var(--gl-text)] transition-colors cursor-pointer"
              >
                <span>{t.sidebar.tags}</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    tagsExpanded ? 'rotate-0' : '-rotate-90 rtl:rotate-90'
                  }`}
                  aria-hidden="true"
                />
              </button>

              {tagsExpanded && (
                <div
                  role="group"
                  aria-label={t.sidebar.tags}
                  className="mt-1.5 px-1 flex flex-wrap gap-1.5"
                >
                  <button
                    type="button"
                    onClick={() => handleSelectTag('all')}
                    aria-pressed={selectedCategory === 'all'}
                    className={`min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      selectedCategory === 'all'
                        ? 'bg-[var(--gl-coral)] text-white'
                        : 'bg-[var(--gl-tile-bg)] text-[var(--gl-text-secondary)] hover:bg-[var(--gl-tile-hover)] hover:text-[var(--gl-text)]'
                    }`}
                  >
                    {t.sidebar.allTags}
                  </button>
                  {CATEGORIES.map((cat) => {
                    const active = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => handleSelectTag(cat)}
                        aria-pressed={active}
                        className={`min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--gl-coral)] text-white'
                            : 'bg-[var(--gl-tile-bg)] text-[var(--gl-text-secondary)] hover:bg-[var(--gl-tile-hover)] hover:text-[var(--gl-text)]'
                        }`}
                      >
                        #{t.categories[cat]}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Compact Player Mini-Footer */}
          <div className="px-3.5 py-3 border-t gl-divider">
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              aria-label={`${player.name} — ${t.nav.profile}`}
              className="w-full p-2 rounded-2xl text-start hover:bg-[var(--gl-tile-bg)] transition-colors flex items-center gap-2.5 cursor-pointer"
            >
              <AvatarImg
                avatarId={player.avatarId}
                customAvatarSrc={player.customAvatarDataUrl}
                playerName={player.name}
                lang={lang}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[var(--gl-text)] truncate">
                    {player.name}
                  </p>
                  <span className="text-[11px] font-data text-[var(--gl-text-muted)] shrink-0">
                    {t.vitals.level} {formatNumber(player.level, lang)}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 rounded-full bg-[var(--gl-tile-bg)] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${xpPct}%`,
                      backgroundColor: 'var(--gl-coral)',
                    }}
                  />
                </div>
              </div>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Workspace Canvas */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean Minimal Top Toolbar */}
        <header className="sticky top-0 z-30 h-[52px] lg:h-16 px-4 sm:px-6 lg:px-8 gl-nav-surface border-b lg:border-b-0 gl-divider flex items-center justify-between gap-3">
          {/* Left/Start: Mobile Brand + Desktop Contextual Actions */}
          <div className="flex items-center gap-2 min-w-0">
            <span className="lg:hidden font-display text-lg font-extrabold tracking-tight text-[var(--gl-text)] whitespace-nowrap shrink-0">
              {t.appName}
            </span>

            <div className="hidden lg:flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleRest}
                title={t.actions.rest}
                aria-label={t.actions.rest}
                className="min-h-[36px] px-3 rounded-xl text-xs font-medium text-[var(--gl-text-secondary)] hover:text-[var(--gl-text)] hover:bg-[var(--gl-tile-bg)] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <HeartPulse className="w-4 h-4 text-[var(--gl-energy)]" aria-hidden="true" />
                <span>{lang === 'fa' ? 'استراحت' : 'Rest'}</span>
              </button>

              <button
                type="button"
                onClick={handleExportBackup}
                title={t.actions.exportData}
                aria-label={t.actions.exportData}
                className="w-9 h-9 rounded-xl flex items-center justify-center text-[var(--gl-text-secondary)] hover:text-[var(--gl-text)] hover:bg-[var(--gl-tile-bg)] transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
              </button>

              {selectedCategory !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  className="min-h-[32px] px-2.5 rounded-lg text-xs font-medium bg-[var(--gl-coral-soft)] text-[var(--gl-coral)] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <span>#{t.categories[selectedCategory]}</span>
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Right/End: Live Search Input (matching reference's rounded search field) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('store')}
              aria-label={`${t.vitals.coins}: ${player.coins}`}
              className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-data font-semibold text-[var(--gl-coin)] bg-[var(--gl-coin-soft)] whitespace-nowrap"
            >
              <Coins className="w-3.5 h-3.5" aria-hidden="true" />
              {formatNumber(player.coins, lang)}
            </button>

            <div className="relative w-36 sm:w-56 lg:w-64">
              <Search
                className="w-4 h-4 text-[var(--gl-text-muted)] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.sidebar.searchPlaceholder}
                aria-label={t.questsPage.searchPlaceholder}
                className="w-full h-9 ps-9 pe-7 rounded-xl text-xs sm:text-sm gl-search-input transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={t.sidebar.clearFilters}
                  className="absolute top-1/2 -translate-y-1/2 end-2 w-5 h-5 rounded-full flex items-center justify-center text-[var(--gl-text-muted)] hover:text-[var(--gl-text)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Active Screen Viewport */}
        <main className="flex-1 w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 lg:pt-2 pb-28 lg:pb-16">
          {activeTab === 'today' && (
            <TodayView
              state={state}
              todayIso={todayIso}
              selectedCategory={selectedCategory}
              searchQuery={searchQuery}
              onClearCategory={() => setSelectedCategory('all')}
              onToggleHabit={handleToggleHabit}
              onSetbackHabit={handleSetbackHabit}
              onToggleSubtask={handleToggleSubtask}
              onCompleteQuest={handleCompleteQuest}
              onQuickAddHabit={handleQuickAddHabit}
              onQuickAddQuest={handleQuickAddQuest}
              onRest={handleRest}
              onOpenNewHabit={() => setModalTarget({ kind: 'habit' })}
              onOpenNewQuest={() => setModalTarget({ kind: 'quest' })}
              onNavigateStore={() => setActiveTab('store')}
              onNavigateStats={() => setActiveTab('stats')}
            />
          )}

          {activeTab === 'quests' && (
            <QuestsHabitsView
              state={state}
              todayIso={todayIso}
              selectedCategory={selectedCategory}
              searchQuery={searchQuery}
              onSelectCategory={setSelectedCategory}
              onToggleHabit={handleToggleHabit}
              onToggleSubtask={handleToggleSubtask}
              onCompleteQuest={handleCompleteQuest}
              onQuickAddHabit={handleQuickAddHabit}
              onQuickAddQuest={handleQuickAddQuest}
              onOpenNewHabit={() => setModalTarget({ kind: 'habit' })}
              onOpenNewQuest={() => setModalTarget({ kind: 'quest' })}
              onEditHabit={(habit) => setModalTarget({ kind: 'habit', editing: habit })}
              onEditQuest={(quest) => setModalTarget({ kind: 'quest', editing: quest })}
              onDeleteHabit={(habit) => setPendingConfirm({ kind: 'deleteHabit', habit })}
              onDeleteQuest={(quest) => setPendingConfirm({ kind: 'deleteQuest', quest })}
            />
          )}

          {activeTab === 'store' && (
            <RewardsView
              state={state}
              searchQuery={searchQuery}
              onRedeem={handleRedeemReward}
              onEditReward={(reward) => setModalTarget({ kind: 'reward', editing: reward })}
              onDeleteReward={(reward) => setPendingConfirm({ kind: 'deleteReward', reward })}
            />
          )}

          {activeTab === 'stats' && <StatsBadgesView state={state} todayIso={todayIso} />}

          {activeTab === 'profile' && (
            <ProfileSettingsView
              state={state}
              onUpdateProfile={(patch) => {
                setState((prev) => ({
                  ...prev,
                  player: { ...prev.player, ...patch },
                }));
                setFeedback({
                  kind: 'success',
                  messageEn: TRANSLATIONS.en.profile.profileSaved,
                  messageFa: TRANSLATIONS.fa.profile.profileSaved,
                });
              }}
              onUploadCustomAvatar={(dataUrl: string) => {
                setState((prev) => ({
                  ...prev,
                  player: {
                    ...prev.player,
                    avatarId: 'custom',
                    customAvatarDataUrl: dataUrl,
                  },
                }));
                setFeedback({
                  kind: 'success',
                  messageEn: TRANSLATIONS.en.profile.uploadPhotoSuccess,
                  messageFa: TRANSLATIONS.fa.profile.uploadPhotoSuccess,
                });
              }}
              onAvatarUploadError={() => {
                setFeedback({
                  kind: 'warning',
                  messageEn: TRANSLATIONS.en.profile.uploadPhotoError,
                  messageFa: TRANSLATIONS.fa.profile.uploadPhotoError,
                });
              }}
              onRemoveCustomAvatar={() => {
                setState((prev) => ({
                  ...prev,
                  player: {
                    ...prev.player,
                    avatarId: prev.player.avatarId === 'custom' ? 'explorer' : prev.player.avatarId,
                    customAvatarDataUrl: undefined,
                  },
                }));
              }}
              onSetLanguage={(language: Language) =>
                setState((prev) => ({ ...prev, language }))
              }
              onSetTheme={(nextTheme: ThemeMode) =>
                setState((prev) => ({ ...prev, theme: nextTheme }))
              }
              onToggleLaunchOnStartup={handleToggleLaunchOnStartup}
              onRest={handleRest}
              onStartFreshDay={handleStartFreshDay}
              onExportBackup={handleExportBackup}
              onImportBackup={handleImportBackup}
              onRequestReset={() => setPendingConfirm({ kind: 'reset' })}
            />
          )}
        </main>
      </div>

      {/* Signature Floating Circular Coral-Red '+' Action Button (matching reference bottom-right FAB) */}
      <button
        type="button"
        onClick={handlePrimaryAction}
        title={primaryActionLabel}
        aria-label={primaryActionLabel}
        className="fixed bottom-[76px] lg:bottom-7 end-5 lg:end-8 z-40 w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer"
        style={{
          backgroundColor: 'var(--gl-coral)',
          color: 'var(--gl-coral-ink)',
        }}
      >
        <Plus className="w-6 h-6" strokeWidth={2.5} aria-hidden="true" />
      </button>

      {/* Mobile Bottom Tab Bar (60px height — combined with 52px top bar = 112px / 844px = 13.2% < 15% cap) */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-[60px] border-t gl-divider gl-nav-surface grid grid-cols-5 items-center"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              aria-current={active ? 'page' : undefined}
              className="h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 px-1 cursor-pointer"
              style={{
                color: active ? 'var(--gl-coral)' : 'var(--gl-text-muted)',
              }}
            >
              <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span className="text-[10px] font-medium truncate max-w-full leading-tight">
                {item.mobileLabel}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Modals & Feedback */}
      <ItemFormModal
        target={modalTarget}
        lang={lang}
        onClose={() => setModalTarget(null)}
        onSaveHabit={handleSaveHabit}
        onSaveQuest={handleSaveQuest}
        onSaveReward={handleSaveReward}
      />

      <ConfirmModal
        open={pendingConfirm !== null}
        title={
          pendingConfirm?.kind === 'reset'
            ? t.profile.resetConfirmTitle
            : t.profile.deleteConfirmTitle
        }
        body={
          pendingConfirm?.kind === 'reset'
            ? t.profile.resetConfirmBody
            : t.profile.deleteConfirmBody
        }
        confirmLabel={
          pendingConfirm?.kind === 'reset' ? t.actions.resetData : t.actions.delete
        }
        cancelLabel={t.actions.cancel}
        onConfirm={handleConfirmAction}
        onCancel={() => setPendingConfirm(null)}
      />

      <FeedbackToast
        feedback={feedback}
        lang={lang}
        onDismiss={() => setFeedback(null)}
      />

      <OrientationGuard lang={lang} />
    </div>
  );
}
