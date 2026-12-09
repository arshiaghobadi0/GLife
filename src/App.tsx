import { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  CheckSquare,
  Coins,
  Compass,
  Plus,
  ShoppingBag,
  Sun,
  UserCircle2,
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

export default function App() {
  const [state, setState] = useState<AppState>(() => loadLocalState());
  const [activeTab, setActiveTab] = useState<NavTab>('today');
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

  const navItems: { id: NavTab; label: string; mobileLabel: string; icon: typeof Sun }[] = [
    { id: 'today', label: t.nav.today, mobileLabel: t.nav.today, icon: Compass },
    {
      id: 'quests',
      label: t.nav.quests,
      mobileLabel: lang === 'fa' ? 'مأموریت‌ها' : 'Quests',
      icon: CheckSquare,
    },
    {
      id: 'store',
      label: t.nav.store,
      mobileLabel: lang === 'fa' ? 'فروشگاه' : 'Store',
      icon: ShoppingBag,
    },
    {
      id: 'stats',
      label: t.nav.stats,
      mobileLabel: lang === 'fa' ? 'آمار' : 'Stats',
      icon: BarChart3,
    },
    {
      id: 'profile',
      label: t.nav.profile,
      mobileLabel: lang === 'fa' ? 'پروفایل' : 'Profile',
      icon: UserCircle2,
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

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-e gl-divider gl-nav-surface">
        <div className="px-6 py-5 flex items-center justify-between border-b gl-divider">
          <span className="font-display text-xl font-bold tracking-tight text-[var(--gl-text)] whitespace-nowrap">
            {t.appName}
          </span>
          <span className="text-xs font-data text-[var(--gl-text-muted)]">
            {formatShortDate(todayIso, lang)}
          </span>
        </div>

        {/* Compact Player Identity Summary */}
        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          aria-label={`${player.name} — ${t.nav.profile}`}
          className="mx-3 mt-4 p-3 rounded-2xl text-start gl-row-hover transition-colors flex items-center gap-3 cursor-pointer"
        >
          <AvatarImg
            avatarId={player.avatarId}
            customAvatarSrc={player.customAvatarDataUrl}
            playerName={player.name}
            lang={lang}
            size="md"
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[var(--gl-text)] truncate">
              {player.name}
            </p>
            <p className="text-xs font-data text-[var(--gl-text-muted)]">
              {t.vitals.level} {formatNumber(player.level, lang)} ·{' '}
              {formatNumber(player.coins, lang)} {t.vitals.coins}
            </p>
            <div className="mt-1.5 h-1.5 rounded-full bg-[var(--gl-surface-muted)] overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${xpPct}%`,
                  backgroundColor: 'var(--gl-accent)',
                }}
              />
            </div>
          </div>
        </button>

        {/* Primary Navigation Links */}
        <nav aria-label="Main navigation" className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: active ? 'var(--gl-accent-soft)' : 'transparent',
                  color: active ? 'var(--gl-accent)' : 'var(--gl-text-secondary)',
                }}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Quick Language & Theme Footer Controls */}
        <div className="p-3 border-t gl-divider flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={lang === 'fa' ? 'تغییر زبان به انگلیسی' : 'Switch language to Persian'}
            className="flex-1 min-h-[40px] px-3 rounded-xl text-xs font-medium border border-[var(--gl-border)] text-[var(--gl-text-secondary)] hover:text-[var(--gl-text)] hover:bg-[var(--gl-surface-hover)] transition-colors cursor-pointer whitespace-nowrap"
          >
            {lang === 'en' ? 'فارسی (FA)' : 'English (EN)'}
          </button>
          <button
            type="button"
            onClick={cycleTheme}
            aria-label={lang === 'fa' ? 'تغییر تم نمایش' : 'Cycle visual theme'}
            title={t.themes[theme].name}
            className="min-h-[40px] px-3 rounded-xl text-xs font-medium border border-[var(--gl-border)] text-[var(--gl-text-secondary)] hover:text-[var(--gl-text)] hover:bg-[var(--gl-surface-hover)] transition-colors cursor-pointer whitespace-nowrap"
          >
            {theme === 'amoled' ? 'AMOLED' : theme === 'dark' ? 'Dark' : 'Light'}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar (Desktop contextual header & Mobile compact 52px bar) */}
        <header className="sticky top-0 z-30 h-[52px] lg:h-16 px-4 sm:px-6 lg:px-8 border-b gl-divider gl-nav-surface flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="lg:hidden font-display text-lg font-bold tracking-tight text-[var(--gl-text)] whitespace-nowrap shrink-0">
              {t.appName}
            </span>
            <span className="hidden lg:inline text-sm font-medium text-[var(--gl-text-secondary)] truncate">
              {navItems.find((n) => n.id === activeTab)?.label}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('store')}
              aria-label={`${t.vitals.coins}: ${player.coins}`}
              className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-data font-semibold text-[var(--gl-coin)] bg-[var(--gl-coin-soft)] whitespace-nowrap"
            >
              <Coins className="w-3.5 h-3.5" aria-hidden="true" />
              {formatNumber(player.coins, lang)}
            </button>

            <button
              type="button"
              onClick={handlePrimaryAction}
              className="min-h-[38px] lg:min-h-[40px] px-3.5 lg:px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: 'var(--gl-accent)',
                color: 'var(--gl-accent-ink)',
              }}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{primaryActionLabel}</span>
            </button>
          </div>
        </header>

        {/* Active Screen Viewport */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10">
          {activeTab === 'today' && (
            <TodayView
              state={state}
              todayIso={todayIso}
              onToggleHabit={handleToggleHabit}
              onSetbackHabit={handleSetbackHabit}
              onToggleSubtask={handleToggleSubtask}
              onCompleteQuest={handleCompleteQuest}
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
              onToggleHabit={handleToggleHabit}
              onToggleSubtask={handleToggleSubtask}
              onCompleteQuest={handleCompleteQuest}
              onOpenNewHabit={() => setModalTarget({ kind: 'habit' })}
              onEditHabit={(habit) => setModalTarget({ kind: 'habit', editing: habit })}
              onEditQuest={(quest) => setModalTarget({ kind: 'quest', editing: quest })}
              onDeleteHabit={(habit) => setPendingConfirm({ kind: 'deleteHabit', habit })}
              onDeleteQuest={(quest) => setPendingConfirm({ kind: 'deleteQuest', quest })}
            />
          )}

          {activeTab === 'store' && (
            <RewardsView
              state={state}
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
                color: active ? 'var(--gl-accent)' : 'var(--gl-text-muted)',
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
