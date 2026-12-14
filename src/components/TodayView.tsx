import { FormEvent, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronRight,
  Coins,
  Flame,
  HeartCrack,
  Plus,
  Rocket,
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
import { AppState, Category, Difficulty, Habit, Quest } from '../types/glife';
import { computeStats } from '../utils/gameEngine';
import { VitalsStrip } from './VitalsStrip';

interface TodayViewProps {
  state: AppState;
  todayIso: string;
  selectedCategory: Category | 'all';
  searchQuery: string;
  onClearCategory: () => void;
  onToggleHabit: (habitId: string) => void;
  onSetbackHabit: (habitId: string) => void;
  onToggleSubtask: (questId: string, subtaskId: string) => void;
  onCompleteQuest: (questId: string) => void;
  onQuickAddHabit: (title: string) => void;
  onQuickAddQuest: (title: string) => void;
  onRest: () => void;
  onOpenNewHabit: () => void;
  onOpenNewQuest: () => void;
  onNavigateStore: () => void;
  onNavigateStats: () => void;
}

function getPriorityMarker(difficulty: Difficulty): string {
  switch (difficulty) {
    case 'epic':
      return '!!!';
    case 'hard':
      return '!!';
    case 'medium':
      return '!';
    default:
      return '';
  }
}

export function TodayView({
  state,
  todayIso,
  selectedCategory,
  searchQuery,
  onClearCategory,
  onToggleHabit,
  onSetbackHabit,
  onToggleSubtask,
  onCompleteQuest,
  onQuickAddHabit,
  onQuickAddQuest,
  onRest,
  onOpenNewHabit,
  onOpenNewQuest,
  onNavigateStore,
  onNavigateStats,
}: TodayViewProps) {
  const { language: lang, player, habits, quests, activityLog } = state;
  const t = TRANSLATIONS[lang];
  const stats = computeStats(state, todayIso);
  const goalReached = stats.todayCompletions >= player.dailyGoal;

  const [quickHabitTitle, setQuickHabitTitle] = useState('');
  const [quickQuestTitle, setQuickQuestTitle] = useState('');

  const query = searchQuery.trim().toLowerCase();

  const matchesHabit = (h: Habit) => {
    if (selectedCategory !== 'all' && h.category !== selectedCategory) return false;
    if (!query) return true;
    const title = localizeSeedText(
      lang,
      h.title,
      h.seedKey ? `${h.seedKey}.title` : undefined
    ).toLowerCase();
    const notes = localizeSeedText(
      lang,
      h.notes ?? '',
      h.seedKey ? `${h.seedKey}.notes` : undefined
    ).toLowerCase();
    return title.includes(query) || notes.includes(query);
  };

  const matchesQuest = (q: Quest) => {
    if (selectedCategory !== 'all' && q.category !== selectedCategory) return false;
    if (!query) return true;
    const title = localizeSeedText(
      lang,
      q.title,
      q.seedKey ? `${q.seedKey}.title` : undefined
    ).toLowerCase();
    const desc = localizeSeedText(
      lang,
      q.description ?? '',
      q.seedKey ? `${q.seedKey}.desc` : undefined
    ).toLowerCase();
    return title.includes(query) || desc.includes(query);
  };

  const todoHabits = habits.filter(
    (h) => !h.completedDates.includes(todayIso) && matchesHabit(h)
  );
  const doneHabits = habits.filter(
    (h) => h.completedDates.includes(todayIso) && matchesHabit(h)
  );
  const activeQuests = quests.filter((q) => !q.completed && matchesQuest(q));

  const handleSubmitQuickHabit = (e: FormEvent) => {
    e.preventDefault();
    if (!quickHabitTitle.trim()) return;
    onQuickAddHabit(quickHabitTitle);
    setQuickHabitTitle('');
  };

  const handleSubmitQuickQuest = (e: FormEvent) => {
    e.preventDefault();
    if (!quickQuestTitle.trim()) return;
    onQuickAddQuest(quickQuestTitle);
    setQuickQuestTitle('');
  };

  const renderHabitCard = (habit: Habit, done: boolean) => {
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
    const marker = getPriorityMarker(habit.difficulty);

    return (
      <article
        key={habit.id}
        className="gl-task-card rounded-2xl px-3.5 py-3 flex items-start gap-2.5 group"
      >
        <button
          type="button"
          onClick={() => onToggleHabit(habit.id)}
          aria-pressed={done}
          aria-label={`${done ? t.today.undoAria : t.today.completeAria} "${title}"`}
          className="w-8 h-8 -ms-1 -mt-0.5 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
        >
          <span
            className="w-[21px] h-[21px] rounded-full border-2 flex items-center justify-center transition-colors"
            style={{
              backgroundColor: done ? 'var(--gl-accent)' : 'transparent',
              borderColor: done ? 'var(--gl-accent)' : 'var(--gl-border-strong)',
              color: done ? '#ffffff' : 'transparent',
            }}
          >
            <Check className="w-3 h-3" strokeWidth={3} />
          </span>
        </button>

        <div className="min-w-0 flex-1 pt-0.5">
          <div className="flex items-start justify-between gap-2">
            <p
              className={`text-[14px] font-semibold leading-snug ${
                done ? 'line-through text-[var(--gl-text-muted)]' : 'text-[var(--gl-text)]'
              }`}
            >
              {!done && marker && (
                <span className="text-[var(--gl-coral)] font-extrabold me-1.5 tracking-tight">
                  {marker}
                </span>
              )}
              {title}
            </p>

            {!done && (
              <button
                type="button"
                onClick={() => onSetbackHabit(habit.id)}
                title={t.actions.logSetback}
                aria-label={`${t.today.setbackAria} "${title}"`}
                className="w-7 h-7 -me-1 -mt-0.5 rounded-full flex items-center justify-center text-[var(--gl-text-muted)]/75 hover:text-[var(--gl-hp)] hover:bg-[var(--gl-hp-soft)] transition-colors shrink-0 cursor-pointer"
              >
                <HeartCrack className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {notes && (
            <p className="mt-0.5 text-xs text-[var(--gl-text-muted)] leading-snug line-clamp-2">
              {notes}
            </p>
          )}

          <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-data text-[var(--gl-text-muted)]">
            <span className="text-[var(--gl-accent)] font-medium">
              +{formatNumber(habit.xpReward, lang)} {t.vitals.xp}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-[var(--gl-coin)] font-medium">
              +{formatNumber(habit.coinReward, lang)} {t.vitals.coins}
            </span>
            {habit.streak > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-0.5 text-[var(--gl-coral)]">
                  <Flame className="w-3 h-3" aria-hidden="true" />
                  {formatDays(habit.streak, lang)}
                </span>
              </>
            )}
          </div>
        </div>
      </article>
    );
  };

  const renderQuestCard = (quest: Quest) => {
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
    const marker = getPriorityMarker(quest.difficulty);
    const doneSteps = quest.subtasks.filter((s) => s.done).length;

    return (
      <article key={quest.id} className="gl-task-card rounded-2xl px-3.5 py-3 space-y-2.5">
        <div className="flex items-start gap-2.5">
          <button
            type="button"
            onClick={() => onCompleteQuest(quest.id)}
            aria-label={`${t.actions.complete} "${title}"`}
            title={t.actions.complete}
            className="w-8 h-8 -ms-1 -mt-0.5 rounded-full flex items-center justify-center shrink-0 cursor-pointer group"
          >
            <span className="w-[21px] h-[21px] rounded-full border-2 border-[var(--gl-border-strong)] group-hover:border-[var(--gl-coral)] group-hover:bg-[var(--gl-coral-soft)] flex items-center justify-center transition-colors">
              <Check
                className="w-3 h-3 text-transparent group-hover:text-[var(--gl-coral)] transition-colors"
                strokeWidth={3}
              />
            </span>
          </button>

          <div className="min-w-0 flex-1 pt-0.5">
            <h3 className="text-[14px] font-semibold text-[var(--gl-text)] leading-snug">
              {marker && (
                <span className="text-[var(--gl-coral)] font-extrabold me-1.5 tracking-tight">
                  {marker}
                </span>
              )}
              {title}
            </h3>

            {desc && (
              <p className="mt-0.5 text-xs text-[var(--gl-text-muted)] leading-snug line-clamp-2">
                {desc}
              </p>
            )}

            <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-data text-[var(--gl-text-muted)]">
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
                  <span className="font-sans">{formatShortDate(quest.dueDate, lang)}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {quest.subtasks.length > 0 && (
          <div className="ps-8 space-y-1">
            <p className="text-[11px] font-data text-[var(--gl-text-muted)]">
              {formatNumber(doneSteps, lang)}/{formatNumber(quest.subtasks.length, lang)}{' '}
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
                      className="w-full min-h-[30px] flex items-center gap-2 text-start py-0.5 rounded-lg hover:text-[var(--gl-text)] transition-colors cursor-pointer"
                    >
                      <span
                        className="w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-colors"
                        style={{
                          backgroundColor: st.done ? 'var(--gl-accent)' : 'transparent',
                          borderColor: st.done
                            ? 'var(--gl-accent)'
                            : 'var(--gl-border-strong)',
                          color: st.done ? '#ffffff' : 'transparent',
                        }}
                      >
                        <Check className="w-2.5 h-2.5" strokeWidth={3} />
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
      </article>
    );
  };

  const headingText =
    selectedCategory === 'all'
      ? lang === 'en'
        ? 'TODAY'
        : t.nav.today
      : `#${t.categories[selectedCategory]}`;

  return (
    <div className="space-y-5">
      {/* Bold Signature Coral-Red Title Row (matching 'NEW PROJECT' in reference) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h1
              className={`text-3xl sm:text-[34px] font-extrabold tracking-tight leading-none text-[var(--gl-coral)] ${
                lang === 'en' ? 'uppercase' : ''
              }`}
            >
              {headingText}
            </h1>
            {selectedCategory !== 'all' && (
              <button
                type="button"
                onClick={onClearCategory}
                className="text-xs font-medium text-[var(--gl-text-muted)] hover:text-[var(--gl-text)] underline cursor-pointer"
              >
                {t.sidebar.clearFilters}
              </button>
            )}
          </div>
          <p className="mt-1.5 text-sm text-[var(--gl-text-secondary)]">
            {goalReached
              ? t.today.allDoneToday
              : `${t.today.greeting}${lang === 'fa' ? '، ' : ', '}${player.name} — ${
                  lang === 'fa' &&
                  player.bio === 'Small daily actions compound into extraordinary craft.'
                    ? t.profile.bioPlaceholder
                    : player.bio || t.tagline
                }`}
          </p>
        </div>

        {/* Compact Daily Goal Progress Ring */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="text-start sm:text-end">
            <p className="text-[11px] text-[var(--gl-text-muted)]">{t.vitals.dailyGoal}</p>
            <p className="text-xs font-semibold font-data text-[var(--gl-text)]">
              {formatNumber(stats.todayCompletions, lang)} /{' '}
              {formatNumber(player.dailyGoal, lang)}{' '}
              <span className="font-sans font-normal text-[var(--gl-text-muted)]">
                {t.vitals.completedToday}
              </span>
            </p>
          </div>
          <div className="w-11 h-11 relative shrink-0" aria-hidden="true">
            <svg viewBox="0 0 44 44" className="w-11 h-11 -rotate-90">
              <circle
                cx="22"
                cy="22"
                r="18"
                fill="none"
                stroke="var(--gl-tile-bg)"
                strokeWidth="4"
              />
              <circle
                cx="22"
                cy="22"
                r="18"
                fill="none"
                stroke="var(--gl-coral)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={113.1}
                strokeDashoffset={113.1 * (1 - stats.todayGoalPct / 100)}
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold font-data text-[var(--gl-text)]">
              {formatNumber(stats.todayGoalPct, lang)}%
            </span>
          </div>
        </div>
      </div>

      {/* Streamlined Soft-Tile Vitals Bar */}
      <VitalsStrip
        player={player}
        lang={lang}
        onRest={onRest}
        onOpenStore={onNavigateStore}
      />

      {/* Signature 3-Column Kanban Board (matching MONTH | WEEK | TODAY columns) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start pt-1">
        {/* Column 1: Daily Habits To Do */}
        <section aria-labelledby="col-todo-heading" className="space-y-2.5 min-w-0">
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <h2
                id="col-todo-heading"
                className="text-sm font-extrabold tracking-tight text-[var(--gl-text)] truncate"
              >
                {t.today.columnTodo}
              </h2>
              <Target
                className="w-4 h-4 text-[var(--gl-smart-blue)] shrink-0"
                aria-hidden="true"
              />
              <span className="text-xs font-data text-[var(--gl-text-muted)]">
                {formatNumber(todoHabits.length, lang)}
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenNewHabit}
              title={t.actions.newHabit}
              aria-label={t.actions.newHabit}
              className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--gl-text-muted)] hover:text-[var(--gl-text)] hover:bg-[var(--gl-tile-bg)] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-2">
            {todoHabits.map((h) => renderHabitCard(h, false))}

            {todoHabits.length === 0 && doneHabits.length > 0 && !query && (
              <div className="rounded-2xl bg-[var(--gl-accent-soft)] px-4 py-3 text-xs font-medium text-[var(--gl-accent)]">
                {t.today.allDoneToday}
              </div>
            )}

            {/* Inline Quick-Add Habit Row (matching faint bottom row in reference) */}
            <form
              onSubmit={handleSubmitQuickHabit}
              className="rounded-2xl bg-[var(--gl-tile-bg)]/65 focus-within:bg-[var(--gl-tile-bg)] px-3.5 py-2.5 flex items-center gap-2.5 transition-colors"
            >
              <span
                className="w-[21px] h-[21px] rounded-full border-2 border-[var(--gl-border-strong)]/60 shrink-0"
                aria-hidden="true"
              />
              <input
                type="text"
                value={quickHabitTitle}
                onChange={(e) => setQuickHabitTitle(e.target.value)}
                placeholder={t.today.quickAddHabitPlaceholder}
                aria-label={t.today.quickAddHabitPlaceholder}
                className="w-full bg-transparent text-xs sm:text-[13px] text-[var(--gl-text)] placeholder:text-[var(--gl-text-muted)]/75 focus:outline-none"
              />
              {quickHabitTitle.trim() && (
                <button
                  type="submit"
                  className="text-xs font-bold text-[var(--gl-coral)] hover:underline shrink-0 cursor-pointer"
                >
                  {t.actions.addItem}
                </button>
              )}
            </form>
          </div>
        </section>

        {/* Column 2: Active Quests */}
        <section aria-labelledby="col-quests-heading" className="space-y-2.5 min-w-0">
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <h2
                id="col-quests-heading"
                className="text-sm font-extrabold tracking-tight text-[var(--gl-text)] truncate"
              >
                {t.today.columnQuests}
              </h2>
              <Rocket
                className="w-4 h-4 text-[var(--gl-coral)] shrink-0"
                aria-hidden="true"
              />
              <span className="text-xs font-data text-[var(--gl-text-muted)]">
                {formatNumber(activeQuests.length, lang)}
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenNewQuest}
              title={t.actions.newQuest}
              aria-label={t.actions.newQuest}
              className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--gl-text-muted)] hover:text-[var(--gl-text)] hover:bg-[var(--gl-tile-bg)] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-2">
            {activeQuests.map(renderQuestCard)}

            {activeQuests.length === 0 && (
              <div className="rounded-2xl bg-[var(--gl-tile-bg)]/55 px-4 py-4 text-xs text-[var(--gl-text-muted)]">
                {t.today.noQuestsYet}
              </div>
            )}

            {/* Inline Quick-Add Quest Row */}
            <form
              onSubmit={handleSubmitQuickQuest}
              className="rounded-2xl bg-[var(--gl-tile-bg)]/65 focus-within:bg-[var(--gl-tile-bg)] px-3.5 py-2.5 flex items-center gap-2.5 transition-colors"
            >
              <span
                className="w-[21px] h-[21px] rounded-full border-2 border-[var(--gl-border-strong)]/60 shrink-0"
                aria-hidden="true"
              />
              <input
                type="text"
                value={quickQuestTitle}
                onChange={(e) => setQuickQuestTitle(e.target.value)}
                placeholder={t.today.quickAddQuestPlaceholder}
                aria-label={t.today.quickAddQuestPlaceholder}
                className="w-full bg-transparent text-xs sm:text-[13px] text-[var(--gl-text)] placeholder:text-[var(--gl-text-muted)]/75 focus:outline-none"
              />
              {quickQuestTitle.trim() && (
                <button
                  type="submit"
                  className="text-xs font-bold text-[var(--gl-coral)] hover:underline shrink-0 cursor-pointer"
                >
                  {t.actions.addItem}
                </button>
              )}
            </form>
          </div>
        </section>

        {/* Column 3: Done Today & Recent Momentum */}
        <section aria-labelledby="col-done-heading" className="space-y-2.5 min-w-0">
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <h2
                id="col-done-heading"
                className="text-sm font-extrabold tracking-tight text-[var(--gl-text)] truncate"
              >
                {t.today.columnDone}
              </h2>
              <CheckCircle2
                className="w-4 h-4 text-[var(--gl-smart-green)] shrink-0"
                aria-hidden="true"
              />
              <span className="text-xs font-data text-[var(--gl-text-muted)]">
                {formatNumber(doneHabits.length, lang)}
              </span>
            </div>
            <button
              type="button"
              onClick={onNavigateStats}
              className="text-xs font-medium text-[var(--gl-text-muted)] hover:text-[var(--gl-text)] inline-flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
            >
              <span>{t.nav.stats}</span>
              <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-2">
            {doneHabits.length === 0 ? (
              <div className="rounded-2xl bg-[var(--gl-tile-bg)]/55 px-4 py-4 text-xs text-[var(--gl-text-muted)]">
                {t.today.noDoneToday}
              </div>
            ) : (
              doneHabits.map((h) => renderHabitCard(h, true))
            )}

            {/* Compact Recent Momentum Log */}
            {activityLog.length > 0 && (
              <div className="pt-2">
                <p className="px-1 pb-2 text-[11px] font-semibold uppercase tracking-wide text-[var(--gl-text-muted)]">
                  {t.today.recentMomentum}
                </p>
                <ul className="space-y-1.5">
                  {activityLog.slice(0, 4).map((entry) => {
                    const label =
                      entry.type === 'badge'
                        ? t.badges[entry.title]?.title ?? entry.title
                        : localizeSeedText(lang, entry.title, entry.seedKey);
                    return (
                      <li
                        key={entry.id}
                        className="rounded-xl bg-[var(--gl-tile-bg)]/60 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0 flex items-center gap-1.5">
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
                          <span className="text-[var(--gl-text-secondary)] truncate">
                            {label}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1.5 font-data text-[11px] text-[var(--gl-text-muted)] shrink-0">
                          {entry.xpDelta ? (
                            <span dir="ltr">+{formatNumber(entry.xpDelta, lang)} XP</span>
                          ) : null}
                          {entry.xpDelta && entry.coinDelta ? (
                            <span aria-hidden="true">·</span>
                          ) : null}
                          {entry.coinDelta ? (
                            <span>
                              <span dir="ltr">
                                {entry.coinDelta > 0 ? '+' : ''}
                                {formatNumber(entry.coinDelta, lang)}
                              </span>{' '}
                              {t.vitals.coins}
                            </span>
                          ) : null}
                          {!entry.xpDelta && !entry.coinDelta && entry.hpDelta ? (
                            <span dir="ltr">
                              {entry.hpDelta > 0 ? '+' : ''}
                              {formatNumber(entry.hpDelta, lang)} HP
                            </span>
                          ) : null}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
