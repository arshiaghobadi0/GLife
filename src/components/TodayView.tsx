import {
  Check,
  ChevronRight,
  Coins,
  Flame,
  HeartCrack,
  Plus,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  formatDays,
  formatNumber,
  formatShortDate,
  localizeSeedText,
  TRANSLATIONS,
} from '../data/i18n';
import { AppState, Habit, Quest } from '../types/glife';
import { computeStats } from '../utils/gameEngine';
import { VitalsStrip } from './VitalsStrip';

interface TodayViewProps {
  state: AppState;
  todayIso: string;
  onToggleHabit: (habitId: string) => void;
  onSetbackHabit: (habitId: string) => void;
  onToggleSubtask: (questId: string, subtaskId: string) => void;
  onCompleteQuest: (questId: string) => void;
  onRest: () => void;
  onOpenNewHabit: () => void;
  onOpenNewQuest: () => void;
  onNavigateStore: () => void;
  onNavigateStats: () => void;
}

export function TodayView({
  state,
  todayIso,
  onToggleHabit,
  onSetbackHabit,
  onToggleSubtask,
  onCompleteQuest,
  onRest,
  onOpenNewHabit,
  onOpenNewQuest,
  onNavigateStore,
  onNavigateStats,
}: TodayViewProps) {
  const { language: lang, player, habits, quests, activityLog } = state;
  const t = TRANSLATIONS[lang];
  const stats = computeStats(state, todayIso);
  const activeQuests = quests.filter((q) => !q.completed);
  const goalReached = stats.todayCompletions >= player.dailyGoal;

  const renderHabitRow = (habit: Habit) => {
    const done = habit.completedDates.includes(todayIso);
    const title = localizeSeedText(
      lang,
      habit.title,
      habit.seedKey ? `${habit.seedKey}.title` : undefined
    );
    const notes = habit.notes
      ? localizeSeedText(
          lang,
          habit.notes,
          habit.seedKey ? `${habit.seedKey}.notes` : undefined
        )
      : undefined;

    return (
      <div
        key={habit.id}
        className="flex items-start sm:items-center gap-3.5 px-5 py-4 transition-colors gl-row-hover"
      >
        <button
          type="button"
          onClick={() => onToggleHabit(habit.id)}
          aria-pressed={done}
          aria-label={`${done ? t.today.undoAria : t.today.completeAria} "${title}"`}
          className="mt-0.5 sm:mt-0 w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border transition-colors cursor-pointer"
          style={{
            backgroundColor: done ? 'var(--gl-accent)' : 'var(--gl-surface-muted)',
            borderColor: done ? 'var(--gl-accent)' : 'var(--gl-border-strong)',
            color: done ? 'var(--gl-accent-ink)' : 'transparent',
          }}
        >
          <Check className="w-5 h-5" strokeWidth={2.5} />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <p
              className={`text-[15px] font-semibold leading-snug ${
                done
                  ? 'line-through text-[var(--gl-text-muted)]'
                  : 'text-[var(--gl-text)]'
              }`}
            >
              {title}
            </p>
            <span className="text-xs font-data text-[var(--gl-text-muted)] shrink-0">
              {habit.streak > 0 ? (
                <span className="inline-flex items-center gap-1 text-[var(--gl-coin)] font-medium">
                  <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                  {formatDays(habit.streak, lang)}
                </span>
              ) : (
                <span>{formatDays(0, lang)}</span>
              )}
            </span>
          </div>

          {notes && (
            <p className="text-xs text-[var(--gl-text-secondary)] mt-0.5 line-clamp-1">
              {notes}
            </p>
          )}

          {/* Clean unboxed inline metadata with · separators */}
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--gl-text-muted)] font-data">
            <span className="font-sans">{t.categories[habit.category]}</span>
            <span aria-hidden="true">·</span>
            <span className="font-sans">{t.difficulties[habit.difficulty]}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[var(--gl-accent)] font-medium">
              +{formatNumber(habit.xpReward, lang)} {t.vitals.xp}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-[var(--gl-coin)] font-medium">
              +{formatNumber(habit.coinReward, lang)} {t.vitals.coins}
            </span>
            <span aria-hidden="true">·</span>
            <span
              className={
                habit.energyDelta >= 0
                  ? 'text-[var(--gl-energy)]'
                  : 'text-[var(--gl-text-muted)]'
              }
            >
              {habit.energyDelta >= 0 ? '+' : ''}
              {formatNumber(habit.energyDelta, lang)} {t.today.energyCost}
            </span>
            {habit.hpGain > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[var(--gl-hp)]">
                  +{formatNumber(habit.hpGain, lang)} {t.today.hpGain}
                </span>
              </>
            )}
          </div>
        </div>

        {!done && (
          <button
            type="button"
            onClick={() => onSetbackHabit(habit.id)}
            title={t.actions.logSetback}
            aria-label={`${t.today.setbackAria} "${title}"`}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[var(--gl-text-muted)] hover:text-[var(--gl-hp)] hover:bg-[var(--gl-hp-soft)] transition-colors shrink-0 cursor-pointer"
          >
            <HeartCrack className="w-4 h-4" />
          </button>
        )}
      </div>
    );
  };

  const renderQuestItem = (quest: Quest) => {
    const title = localizeSeedText(
      lang,
      quest.title,
      quest.seedKey ? `${quest.seedKey}.title` : undefined
    );
    const desc = quest.description
      ? localizeSeedText(
          lang,
          quest.description,
          quest.seedKey ? `${quest.seedKey}.desc` : undefined
        )
      : undefined;
    const doneSteps = quest.subtasks.filter((s) => s.done).length;

    return (
      <div key={quest.id} className="p-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-[15px] font-semibold text-[var(--gl-text)] leading-snug">
              {title}
            </h3>
            {desc && (
              <p className="mt-1 text-xs text-[var(--gl-text-secondary)] leading-relaxed">
                {desc}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onCompleteQuest(quest.id)}
            aria-label={`${t.actions.complete} "${title}"`}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            style={{
              backgroundColor: 'var(--gl-accent)',
              color: 'var(--gl-accent-ink)',
            }}
          >
            {t.actions.complete}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--gl-text-muted)] font-data">
          <span className="font-sans">{t.categories[quest.category]}</span>
          <span aria-hidden="true">·</span>
          <span className="font-sans">{t.difficulties[quest.difficulty]}</span>
          <span aria-hidden="true">·</span>
          <span className="text-[var(--gl-accent)] font-medium">
            +{formatNumber(quest.xpReward, lang)} {t.vitals.xp}
          </span>
          <span aria-hidden="true">·</span>
          <span className="text-[var(--gl-coin)] font-medium">
            +{formatNumber(quest.coinReward, lang)} {t.vitals.coins}
          </span>
          {quest.dueDate && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-sans">
                {t.questsPage.dueLabel} {formatShortDate(quest.dueDate, lang)}
              </span>
            </>
          )}
        </div>

        {quest.subtasks.length > 0 && (
          <div className="pt-1 space-y-1.5">
            <p className="text-xs text-[var(--gl-text-muted)] font-data">
              {formatNumber(doneSteps, lang)} / {formatNumber(quest.subtasks.length, lang)}{' '}
              {t.today.subtasksProgress}
            </p>
            <ul className="space-y-1">
              {quest.subtasks.map((st) => {
                const stTitle = localizeSeedText(lang, st.title, st.seedKey);
                return (
                  <li key={st.id}>
                    <button
                      type="button"
                      onClick={() => onToggleSubtask(quest.id, st.id)}
                      aria-pressed={st.done}
                      className="w-full min-h-[36px] flex items-center gap-2.5 text-start py-1 px-2 -mx-2 rounded-lg gl-row-hover transition-colors cursor-pointer"
                    >
                      <span
                        className="w-4 h-4 rounded-md border flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: st.done ? 'var(--gl-accent)' : 'transparent',
                          borderColor: st.done
                            ? 'var(--gl-accent)'
                            : 'var(--gl-border-strong)',
                          color: st.done ? 'var(--gl-accent-ink)' : 'transparent',
                        }}
                      >
                        <Check className="w-3 h-3" strokeWidth={3} />
                      </span>
                      <span
                        className={`text-xs leading-snug ${
                          st.done
                            ? 'line-through text-[var(--gl-text-muted)]'
                            : 'text-[var(--gl-text-secondary)]'
                        }`}
                      >
                        {stTitle}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Greeting & Daily Goal Strip */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--gl-text)]">
            {t.today.greeting}
            {lang === 'fa' ? '، ' : ', '}
            {player.name}
          </h1>
          <p className="mt-1 text-sm text-[var(--gl-text-secondary)] max-w-2xl">
            {goalReached
              ? t.today.allDoneToday
              : lang === 'fa' &&
                  player.bio === 'Small daily actions compound into extraordinary craft.'
                ? t.profile.bioPlaceholder
                : player.bio || t.tagline}
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="text-start sm:text-end">
            <p className="text-xs text-[var(--gl-text-muted)]">{t.vitals.dailyGoal}</p>
            <p className="text-sm font-semibold font-data text-[var(--gl-text)]">
              {formatNumber(stats.todayCompletions, lang)} / {formatNumber(player.dailyGoal, lang)}{' '}
              <span className="font-sans font-normal text-[var(--gl-text-muted)]">
                {t.vitals.completedToday}
              </span>
            </p>
          </div>
          <div className="w-12 h-12 relative shrink-0" aria-hidden="true">
            <svg viewBox="0 0 44 44" className="w-12 h-12 -rotate-90">
              <circle
                cx="22"
                cy="22"
                r="18"
                fill="none"
                stroke="var(--gl-surface-muted)"
                strokeWidth="4"
              />
              <circle
                cx="22"
                cy="22"
                r="18"
                fill="none"
                stroke="var(--gl-accent)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={113.1}
                strokeDashoffset={113.1 * (1 - stats.todayGoalPct / 100)}
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-[11px] font-bold font-data text-[var(--gl-text)]">
              {formatNumber(stats.todayGoalPct, lang)}%
            </span>
          </div>
        </div>
      </div>

      {/* Character Vitals Strip */}
      <VitalsStrip
        player={player}
        lang={lang}
        onRest={onRest}
        onOpenStore={onNavigateStore}
      />

      {/* Primary 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Daily Habits Column */}
        <section
          aria-labelledby="today-habits-heading"
          className="lg:col-span-7 gl-panel rounded-2xl overflow-hidden"
        >
          <div className="px-5 py-4 border-b gl-divider flex items-center justify-between gap-3">
            <div>
              <h2
                id="today-habits-heading"
                className="text-base font-semibold text-[var(--gl-text)]"
              >
                {t.today.dailyHabits}
              </h2>
              <p className="text-xs text-[var(--gl-text-muted)] font-data mt-0.5">
                {formatNumber(stats.todayCompletions, lang)} / {formatNumber(habits.length, lang)}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenNewHabit}
              className="min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-medium border border-[var(--gl-border)] text-[var(--gl-text)] hover:bg-[var(--gl-surface-hover)] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              {t.actions.newHabit}
            </button>
          </div>

          {habits.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-semibold text-[var(--gl-text)]">{t.today.noHabitsYet}</p>
              <p className="mt-1 text-xs text-[var(--gl-text-secondary)] max-w-sm mx-auto">
                {t.today.noHabitsSub}
              </p>
              <button
                type="button"
                onClick={onOpenNewHabit}
                className="mt-4 min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--gl-accent)',
                  color: 'var(--gl-accent-ink)',
                }}
              >
                {t.actions.newHabit}
              </button>
            </div>
          ) : (
            <div className="divide-y gl-divider">{habits.map(renderHabitRow)}</div>
          )}
        </section>

        {/* Active Quests + Recent Momentum Column */}
        <div className="lg:col-span-5 space-y-6">
          <section
            aria-labelledby="today-quests-heading"
            className="gl-panel rounded-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b gl-divider flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-[var(--gl-accent)]" aria-hidden="true" />
                <h2
                  id="today-quests-heading"
                  className="text-base font-semibold text-[var(--gl-text)]"
                >
                  {t.today.activeQuests}
                </h2>
              </div>
              <button
                type="button"
                onClick={onOpenNewQuest}
                className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-medium text-[var(--gl-accent)] hover:bg-[var(--gl-accent-soft)] transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                {t.actions.newQuest}
              </button>
            </div>

            {activeQuests.length === 0 ? (
              <div className="p-7 text-center">
                <p className="text-sm font-semibold text-[var(--gl-text)]">
                  {t.today.noQuestsYet}
                </p>
                <p className="mt-1 text-xs text-[var(--gl-text-secondary)]">
                  {t.today.noQuestsSub}
                </p>
                <button
                  type="button"
                  onClick={onOpenNewQuest}
                  className="mt-4 min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--gl-accent)',
                    color: 'var(--gl-accent-ink)',
                  }}
                >
                  {t.actions.newQuest}
                </button>
              </div>
            ) : (
              <div className="divide-y gl-divider">
                {activeQuests.slice(0, 3).map(renderQuestItem)}
              </div>
            )}
          </section>

          {/* Compact Recent Activity */}
          <section
            aria-labelledby="recent-momentum-heading"
            className="gl-panel rounded-2xl overflow-hidden"
          >
            <div className="px-5 py-3.5 border-b gl-divider flex items-center justify-between gap-3">
              <h2
                id="recent-momentum-heading"
                className="text-sm font-semibold text-[var(--gl-text)]"
              >
                {t.today.recentMomentum}
              </h2>
              <button
                type="button"
                onClick={onNavigateStats}
                className="text-xs font-medium text-[var(--gl-text-secondary)] hover:text-[var(--gl-text)] inline-flex items-center gap-0.5 py-1 cursor-pointer whitespace-nowrap"
              >
                {t.nav.stats}
                <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
              </button>
            </div>
            {activityLog.length === 0 ? (
              <p className="p-5 text-xs text-[var(--gl-text-muted)]">{t.stats.noActivityYet}</p>
            ) : (
              <ul className="divide-y gl-divider">
                {activityLog.slice(0, 4).map((entry) => {
                  const label =
                    entry.type === 'badge'
                      ? t.badges[entry.title]?.title ?? entry.title
                      : localizeSeedText(lang, entry.title, entry.seedKey);
                  return (
                    <li
                      key={entry.id}
                      className="px-5 py-3 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0 flex items-center gap-2">
                        {entry.type === 'levelup' || entry.type === 'badge' ? (
                          <Sparkles
                            className="w-3.5 h-3.5 text-[var(--gl-coin)] shrink-0"
                            aria-hidden="true"
                          />
                        ) : entry.type === 'reward' ? (
                          <Coins
                            className="w-3.5 h-3.5 text-[var(--gl-coin)] shrink-0"
                            aria-hidden="true"
                          />
                        ) : null}
                        <span className="text-[var(--gl-text)] truncate">{label}</span>
                      </div>
                      <span className="font-data text-[var(--gl-text-muted)] shrink-0">
                        {entry.xpDelta ? `+${formatNumber(entry.xpDelta, lang)} XP` : ''}
                        {entry.xpDelta && entry.coinDelta ? ' · ' : ''}
                        {entry.coinDelta
                          ? `${entry.coinDelta > 0 ? '+' : ''}${formatNumber(entry.coinDelta, lang)} ${t.vitals.coins}`
                          : ''}
                        {!entry.xpDelta && !entry.coinDelta && entry.hpDelta
                          ? `${entry.hpDelta > 0 ? '+' : ''}${formatNumber(entry.hpDelta, lang)} HP`
                          : ''}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
