import { FormEvent, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Flame,
  Pencil,
  Plus,
  Rocket,
  Target,
  Trash2,
} from 'lucide-react';
import { formatNumber, formatShortDate, localizeSeedText, TRANSLATIONS } from '../data/i18n';
import { AppState, Category, Difficulty, Habit, Quest } from '../types/glife';

interface QuestsHabitsViewProps {
  state: AppState;
  todayIso: string;
  selectedCategory: Category | 'all';
  searchQuery: string;
  onSelectCategory: (cat: Category | 'all') => void;
  onToggleHabit: (habitId: string) => void;
  onToggleSubtask: (questId: string, subtaskId: string) => void;
  onCompleteQuest: (questId: string) => void;
  onQuickAddHabit: (title: string) => void;
  onQuickAddQuest: (title: string) => void;
  onOpenNewHabit: () => void;
  onOpenNewQuest: () => void;
  onEditHabit: (habit: Habit) => void;
  onEditQuest: (quest: Quest) => void;
  onDeleteHabit: (habit: Habit) => void;
  onDeleteQuest: (quest: Quest) => void;
}

const CATEGORIES: Category[] = ['focus', 'health', 'learning', 'mindfulness', 'craft'];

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

export function QuestsHabitsView({
  state,
  todayIso,
  selectedCategory,
  searchQuery,
  onSelectCategory,
  onToggleHabit,
  onToggleSubtask,
  onCompleteQuest,
  onQuickAddHabit,
  onQuickAddQuest,
  onOpenNewHabit,
  onOpenNewQuest,
  onEditHabit,
  onEditQuest,
  onDeleteHabit,
  onDeleteQuest,
}: QuestsHabitsViewProps) {
  const { language: lang, habits, quests } = state;
  const t = TRANSLATIONS[lang];

  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [quickHabitTitle, setQuickHabitTitle] = useState('');
  const [quickQuestTitle, setQuickQuestTitle] = useState('');

  const query = searchQuery.trim().toLowerCase();

  const filteredHabits = useMemo(() => {
    return habits.filter((h) => {
      if (selectedCategory !== 'all' && h.category !== selectedCategory) return false;
      const done = h.completedDates.includes(todayIso);
      if (statusFilter === 'active' && done) return false;
      if (statusFilter === 'completed' && !done) return false;
      if (query) {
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
      }
      return true;
    });
  }, [habits, selectedCategory, statusFilter, query, lang, todayIso]);

  const filteredQuests = useMemo(() => {
    return quests.filter((q) => {
      if (selectedCategory !== 'all' && q.category !== selectedCategory) return false;
      if (statusFilter === 'active' && q.completed) return false;
      if (statusFilter === 'completed' && !q.completed) return false;
      if (query) {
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
      }
      return true;
    });
  }, [quests, selectedCategory, statusFilter, query, lang]);

  const activeQuests = filteredQuests.filter((q) => !q.completed);
  const completedQuests = filteredQuests.filter((q) => q.completed);

  const handleQuickHabitSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!quickHabitTitle.trim()) return;
    onQuickAddHabit(quickHabitTitle);
    setQuickHabitTitle('');
  };

  const handleQuickQuestSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!quickQuestTitle.trim()) return;
    onQuickAddQuest(quickQuestTitle);
    setQuickQuestTitle('');
  };

  return (
    <div className="space-y-5">
      {/* Bold Coral Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1
            className={`text-3xl sm:text-[34px] font-extrabold tracking-tight leading-none text-[var(--gl-coral)] ${
              lang === 'en' ? 'uppercase' : ''
            }`}
          >
            {t.questsPage.title}
          </h1>
          <p className="mt-1.5 text-sm text-[var(--gl-text-secondary)]">
            {t.questsPage.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenNewHabit}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[var(--gl-tile-bg)] hover:bg-[var(--gl-tile-hover)] text-[var(--gl-text)] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            {t.actions.newHabit}
          </button>
          <button
            type="button"
            onClick={onOpenNewQuest}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            style={{ backgroundColor: 'var(--gl-coral)' }}
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            {t.actions.newQuest}
          </button>
        </div>
      </div>

      {/* Compact Horizontal Filter Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label={t.forms.categoryLabel}
          className="flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            aria-pressed={selectedCategory === 'all'}
            className={`min-h-[32px] px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[var(--gl-coral)] text-white'
                : 'bg-[var(--gl-tile-bg)] text-[var(--gl-text-secondary)] hover:bg-[var(--gl-tile-hover)]'
            }`}
          >
            {t.questsPage.allCategories}
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onSelectCategory(cat)}
              aria-pressed={selectedCategory === cat}
              className={`min-h-[32px] px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[var(--gl-coral)] text-white'
                  : 'bg-[var(--gl-tile-bg)] text-[var(--gl-text-secondary)] hover:bg-[var(--gl-tile-hover)]'
              }`}
            >
              #{t.categories[cat]}
            </button>
          ))}
        </div>

        <div
          role="group"
          aria-label={lang === 'fa' ? 'وضعیت' : 'Status'}
          className="inline-flex p-1 rounded-xl bg-[var(--gl-tile-bg)] shrink-0"
        >
          {(
            [
              ['all', t.questsPage.filterAll],
              ['active', t.questsPage.statusActive],
              ['completed', t.questsPage.statusCompleted],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setStatusFilter(val)}
              aria-pressed={statusFilter === val}
              className={`min-h-[30px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                statusFilter === val
                  ? 'bg-[var(--gl-surface)] text-[var(--gl-text)] shadow-xs'
                  : 'text-[var(--gl-text-secondary)] hover:text-[var(--gl-text)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* 3-Column Management Board */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
        {/* Column 1: Daily Habits */}
        <section className="space-y-2.5 min-w-0">
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-extrabold tracking-tight text-[var(--gl-text)]">
                {t.questsPage.filterHabits}
              </h2>
              <Target className="w-4 h-4 text-[var(--gl-smart-blue)]" aria-hidden="true" />
              <span className="text-xs font-data text-[var(--gl-text-muted)]">
                {formatNumber(filteredHabits.length, lang)}
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenNewHabit}
              aria-label={t.actions.newHabit}
              className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--gl-text-muted)] hover:text-[var(--gl-text)] hover:bg-[var(--gl-tile-bg)] cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-2">
            {filteredHabits.map((habit) => {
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
              const marker = getPriorityMarker(habit.difficulty);

              return (
                <article
                  key={habit.id}
                  className="gl-task-card rounded-2xl px-3.5 py-3 flex items-start gap-2.5"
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
                    <p
                      className={`text-[14px] font-semibold leading-snug ${
                        done
                          ? 'line-through text-[var(--gl-text-muted)]'
                          : 'text-[var(--gl-text)]'
                      }`}
                    >
                      {!done && marker && (
                        <span className="text-[var(--gl-coral)] font-extrabold me-1.5">
                          {marker}
                        </span>
                      )}
                      {title}
                    </p>
                    {notes && (
                      <p className="mt-0.5 text-xs text-[var(--gl-text-muted)] line-clamp-2">
                        {notes}
                      </p>
                    )}
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 text-[11px] font-data text-[var(--gl-text-muted)]">
                      <span className="text-[var(--gl-accent)]">
                        +{formatNumber(habit.xpReward, lang)} XP
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[var(--gl-coin)]">
                        +{formatNumber(habit.coinReward, lang)} {t.vitals.coins}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-0.5">
                        <Flame className="w-3 h-3 text-[var(--gl-coral)]" aria-hidden="true" />
                        {formatNumber(habit.streak, lang)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-0.5 -me-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditHabit(habit)}
                      aria-label={`${t.actions.edit} "${title}"`}
                      className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--gl-text-muted)] hover:text-[var(--gl-text)] hover:bg-[var(--gl-surface)] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteHabit(habit)}
                      aria-label={`${t.actions.delete} "${title}"`}
                      className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--gl-text-muted)] hover:text-[var(--gl-hp)] hover:bg-[var(--gl-hp-soft)] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}

            <form
              onSubmit={handleQuickHabitSubmit}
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

        {/* Column 2: Active Personal Quests */}
        <section className="space-y-2.5 min-w-0">
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-extrabold tracking-tight text-[var(--gl-text)]">
                {t.today.activeQuests}
              </h2>
              <Rocket className="w-4 h-4 text-[var(--gl-coral)]" aria-hidden="true" />
              <span className="text-xs font-data text-[var(--gl-text-muted)]">
                {formatNumber(activeQuests.length, lang)}
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenNewQuest}
              aria-label={t.actions.newQuest}
              className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--gl-text-muted)] hover:text-[var(--gl-text)] hover:bg-[var(--gl-tile-bg)] cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-2">
            {activeQuests.map((quest) => {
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

              return (
                <article
                  key={quest.id}
                  className="gl-task-card rounded-2xl px-3.5 py-3 space-y-2.5"
                >
                  <div className="flex items-start gap-2.5">
                    <button
                      type="button"
                      onClick={() => onCompleteQuest(quest.id)}
                      aria-label={`${t.actions.complete} "${title}"`}
                      className="w-8 h-8 -ms-1 -mt-0.5 rounded-full flex items-center justify-center shrink-0 cursor-pointer group"
                    >
                      <span className="w-[21px] h-[21px] rounded-full border-2 border-[var(--gl-border-strong)] group-hover:border-[var(--gl-coral)] group-hover:bg-[var(--gl-coral-soft)] flex items-center justify-center transition-colors">
                        <Check
                          className="w-3 h-3 text-transparent group-hover:text-[var(--gl-coral)]"
                          strokeWidth={3}
                        />
                      </span>
                    </button>

                    <div className="min-w-0 flex-1 pt-0.5">
                      <p className="text-[14px] font-semibold text-[var(--gl-text)] leading-snug">
                        {marker && (
                          <span className="text-[var(--gl-coral)] font-extrabold me-1.5">
                            {marker}
                          </span>
                        )}
                        {title}
                      </p>
                      {desc && (
                        <p className="mt-0.5 text-xs text-[var(--gl-text-muted)] line-clamp-2">
                          {desc}
                        </p>
                      )}
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 text-[11px] font-data text-[var(--gl-text-muted)]">
                        <span className="text-[var(--gl-accent)]">
                          +{formatNumber(quest.xpReward, lang)} XP
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[var(--gl-coin)]">
                          +{formatNumber(quest.coinReward, lang)} {t.vitals.coins}
                        </span>
                        {quest.dueDate && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-sans">
                              {formatShortDate(quest.dueDate, lang)}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-0.5 -me-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onEditQuest(quest)}
                        aria-label={`${t.actions.edit} "${title}"`}
                        className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--gl-text-muted)] hover:text-[var(--gl-text)] hover:bg-[var(--gl-surface)] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteQuest(quest)}
                        aria-label={`${t.actions.delete} "${title}"`}
                        className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--gl-text-muted)] hover:text-[var(--gl-hp)] hover:bg-[var(--gl-hp-soft)] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {quest.subtasks.length > 0 && (
                    <ul className="ps-8 space-y-1">
                      {quest.subtasks.map((st) => {
                        const stTitle = localizeSeedText(lang, st.title, st.seedKey);
                        return (
                          <li key={st.id}>
                            <button
                              type="button"
                              onClick={() => onToggleSubtask(quest.id, st.id)}
                              className="w-full min-h-[28px] flex items-center gap-2 text-start py-0.5 cursor-pointer"
                            >
                              <span
                                className="w-4 h-4 rounded-full border flex items-center justify-center shrink-0"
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
                                className={`text-xs truncate ${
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
                  )}
                </article>
              );
            })}

            <form
              onSubmit={handleQuickQuestSubmit}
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

        {/* Column 3: Completed Quests */}
        <section className="space-y-2.5 min-w-0">
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-extrabold tracking-tight text-[var(--gl-text)]">
                {t.questsPage.completedLabel}
              </h2>
              <CheckCircle2
                className="w-4 h-4 text-[var(--gl-smart-green)]"
                aria-hidden="true"
              />
              <span className="text-xs font-data text-[var(--gl-text-muted)]">
                {formatNumber(completedQuests.length, lang)}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            {completedQuests.length === 0 ? (
              <div className="rounded-2xl bg-[var(--gl-tile-bg)]/55 px-4 py-4 text-xs text-[var(--gl-text-muted)]">
                {lang === 'fa'
                  ? 'مأموریت‌های تکمیل‌شده اینجا ثبت می‌شوند.'
                  : 'Completed quests appear here.'}
              </div>
            ) : (
              completedQuests.map((quest) => {
                const title = localizeSeedText(
                  lang,
                  quest.title,
                  quest.seedKey ? `${quest.seedKey}.title` : undefined
                );
                return (
                  <article
                    key={quest.id}
                    className="gl-task-card rounded-2xl px-3.5 py-3 flex items-start gap-2.5"
                  >
                    <span
                      className="mt-0.5 w-[21px] h-[21px] rounded-full flex items-center justify-center shrink-0 text-white"
                      style={{ backgroundColor: 'var(--gl-accent)' }}
                    >
                      <Check className="w-3 h-3" strokeWidth={3} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[14px] font-semibold line-through text-[var(--gl-text-muted)]">
                        {title}
                      </p>
                      <p className="mt-1 text-[11px] font-data text-[var(--gl-text-muted)]">
                        +{formatNumber(quest.xpReward, lang)} XP · +
                        {formatNumber(quest.coinReward, lang)} {t.vitals.coins}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteQuest(quest)}
                      aria-label={`${t.actions.delete} "${title}"`}
                      className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--gl-text-muted)] hover:text-[var(--gl-hp)] hover:bg-[var(--gl-hp-soft)] cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </article>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
