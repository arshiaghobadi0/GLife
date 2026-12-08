import { useMemo, useState } from 'react';
import { Check, Flame, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { formatNumber, formatShortDate, localizeSeedText, TRANSLATIONS } from '../data/i18n';
import { AppState, Category, Habit, Quest } from '../types/glife';

interface QuestsHabitsViewProps {
  state: AppState;
  todayIso: string;
  onToggleHabit: (habitId: string) => void;
  onToggleSubtask: (questId: string, subtaskId: string) => void;
  onCompleteQuest: (questId: string) => void;
  onOpenNewHabit: () => void;
  onEditHabit: (habit: Habit) => void;
  onEditQuest: (quest: Quest) => void;
  onDeleteHabit: (habit: Habit) => void;
  onDeleteQuest: (quest: Quest) => void;
}

const CATEGORIES: Category[] = ['focus', 'health', 'learning', 'mindfulness', 'craft'];

export function QuestsHabitsView({
  state,
  todayIso,
  onToggleHabit,
  onToggleSubtask,
  onCompleteQuest,
  onOpenNewHabit,
  onEditHabit,
  onEditQuest,
  onDeleteHabit,
  onDeleteQuest,
}: QuestsHabitsViewProps) {
  const { language: lang, habits, quests } = state;
  const t = TRANSLATIONS[lang];

  const [typeFilter, setTypeFilter] = useState<'all' | 'habits' | 'quests'>('all');
  const [categoryFilter, setCategoryFilter] = useState<Category | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [search, setSearch] = useState('');

  const query = search.trim().toLowerCase();

  const filteredHabits = useMemo(() => {
    if (typeFilter === 'quests') return [];
    return habits.filter((h) => {
      if (categoryFilter !== 'all' && h.category !== categoryFilter) return false;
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
  }, [habits, typeFilter, categoryFilter, statusFilter, query, lang, todayIso]);

  const filteredQuests = useMemo(() => {
    if (typeFilter === 'habits') return [];
    return quests.filter((q) => {
      if (categoryFilter !== 'all' && q.category !== categoryFilter) return false;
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
  }, [quests, typeFilter, categoryFilter, statusFilter, query, lang]);

  const hasResults = filteredHabits.length > 0 || filteredQuests.length > 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--gl-text)]">
            {t.questsPage.title}
          </h1>
          <p className="mt-1 text-sm text-[var(--gl-text-secondary)]">
            {t.questsPage.subtitle}
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenNewHabit}
            className="min-h-[42px] px-4 py-2 rounded-xl text-sm font-medium border border-[var(--gl-border)] text-[var(--gl-text)] hover:bg-[var(--gl-surface-hover)] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            {t.actions.newHabit}
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="gl-panel rounded-2xl p-4 flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
        {/* Type Segmented Control */}
        <div
          role="group"
          aria-label={lang === 'fa' ? 'نوع فعالیت' : 'Filter by type'}
          className="inline-flex p-1 rounded-xl bg-[var(--gl-surface-muted)] shrink-0"
        >
          {(
            [
              ['all', t.questsPage.filterAll],
              ['habits', t.questsPage.filterHabits],
              ['quests', t.questsPage.filterQuests],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setTypeFilter(val)}
              aria-pressed={typeFilter === val}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                typeFilter === val
                  ? 'bg-[var(--gl-surface)] text-[var(--gl-text)] shadow-xs'
                  : 'text-[var(--gl-text-secondary)] hover:text-[var(--gl-text)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative flex-1 min-w-0">
          <Search
            className="w-4 h-4 text-[var(--gl-text-muted)] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.questsPage.searchPlaceholder}
            aria-label={t.questsPage.searchPlaceholder}
            className="w-full min-h-[42px] ps-10 pe-3.5 py-2 rounded-xl text-sm gl-input"
          />
        </div>

        {/* Category & Status Selects */}
        <div className="flex items-center gap-2.5 shrink-0">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as Category | 'all')}
            aria-label={t.forms.categoryLabel}
            className="min-h-[42px] px-3 py-2 rounded-xl text-xs font-medium gl-input cursor-pointer"
          >
            <option value="all">{t.questsPage.allCategories}</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {t.categories[cat]}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'all' | 'active' | 'completed')
            }
            aria-label={lang === 'fa' ? 'وضعیت' : 'Status'}
            className="min-h-[42px] px-3 py-2 rounded-xl text-xs font-medium gl-input cursor-pointer"
          >
            <option value="all">{t.questsPage.statusAll}</option>
            <option value="active">{t.questsPage.statusActive}</option>
            <option value="completed">{t.questsPage.statusCompleted}</option>
          </select>
        </div>
      </div>

      {!hasResults ? (
        <div className="gl-panel rounded-2xl p-10 text-center">
          <p className="text-base font-semibold text-[var(--gl-text)]">
            {t.questsPage.emptySearch}
          </p>
          <p className="mt-1 text-sm text-[var(--gl-text-secondary)]">
            {t.questsPage.emptySearchSub}
          </p>
          {(search || categoryFilter !== 'all' || statusFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategoryFilter('all');
                setStatusFilter('all');
                setTypeFilter('all');
              }}
              className="mt-4 min-h-[40px] px-4 py-2 rounded-xl text-xs font-medium border border-[var(--gl-border)] text-[var(--gl-text)] hover:bg-[var(--gl-surface-hover)] cursor-pointer"
            >
              {lang === 'fa' ? 'پاک کردن فیلترها' : 'Reset Filters'}
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Habits Section */}
          {filteredHabits.length > 0 && (
            <section className="gl-panel rounded-2xl overflow-hidden">
              <div className="px-5 py-3.5 border-b gl-divider flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[var(--gl-text)]">
                  {t.questsPage.filterHabits}
                </h2>
                <span className="text-xs font-data text-[var(--gl-text-muted)]">
                  {formatNumber(filteredHabits.length, lang)}
                </span>
              </div>
              <div className="divide-y gl-divider">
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

                  return (
                    <div
                      key={habit.id}
                      className="px-5 py-4 flex items-center gap-3.5 gl-row-hover transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => onToggleHabit(habit.id)}
                        aria-pressed={done}
                        aria-label={`${done ? t.today.undoAria : t.today.completeAria} "${title}"`}
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border transition-colors cursor-pointer"
                        style={{
                          backgroundColor: done ? 'var(--gl-accent)' : 'var(--gl-surface-muted)',
                          borderColor: done ? 'var(--gl-accent)' : 'var(--gl-border-strong)',
                          color: done ? 'var(--gl-accent-ink)' : 'transparent',
                        }}
                      >
                        <Check className="w-5 h-5" strokeWidth={2.5} />
                      </button>

                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-[15px] font-semibold ${
                            done
                              ? 'line-through text-[var(--gl-text-muted)]'
                              : 'text-[var(--gl-text)]'
                          }`}
                        >
                          {title}
                        </p>
                        {notes && (
                          <p className="text-xs text-[var(--gl-text-secondary)] mt-0.5 line-clamp-1">
                            {notes}
                          </p>
                        )}
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 text-xs text-[var(--gl-text-muted)] font-data">
                          <span className="font-sans">{t.categories[habit.category]}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-sans">{t.difficulties[habit.difficulty]}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[var(--gl-accent)]">
                            +{formatNumber(habit.xpReward, lang)} XP
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[var(--gl-coin)]">
                            +{formatNumber(habit.coinReward, lang)} {t.vitals.coins}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <Flame className="w-3 h-3 text-[var(--gl-coin)]" aria-hidden="true" />
                            {formatNumber(habit.streak, lang)} {t.questsPage.streakLabel}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onEditHabit(habit)}
                          aria-label={`${t.actions.edit} "${title}"`}
                          className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[var(--gl-text-muted)] hover:text-[var(--gl-text)] hover:bg-[var(--gl-surface-muted)] cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteHabit(habit)}
                          aria-label={`${t.actions.delete} "${title}"`}
                          className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[var(--gl-text-muted)] hover:text-[var(--gl-hp)] hover:bg-[var(--gl-hp-soft)] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Quests Section */}
          {filteredQuests.length > 0 && (
            <section className="gl-panel rounded-2xl overflow-hidden">
              <div className="px-5 py-3.5 border-b gl-divider flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[var(--gl-text)]">
                  {t.questsPage.filterQuests}
                </h2>
                <span className="text-xs font-data text-[var(--gl-text-muted)]">
                  {formatNumber(filteredQuests.length, lang)}
                </span>
              </div>
              <div className="divide-y gl-divider">
                {filteredQuests.map((quest) => {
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

                  return (
                    <div key={quest.id} className="p-5 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-[15px] font-semibold ${
                              quest.completed
                                ? 'line-through text-[var(--gl-text-muted)]'
                                : 'text-[var(--gl-text)]'
                            }`}
                          >
                            {title}
                          </p>
                          {desc && (
                            <p className="mt-1 text-xs text-[var(--gl-text-secondary)] leading-relaxed">
                              {desc}
                            </p>
                          )}
                          <div className="mt-2 flex flex-wrap items-center gap-x-2 text-xs text-[var(--gl-text-muted)] font-data">
                            <span className="font-sans">{t.categories[quest.category]}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-sans">{t.difficulties[quest.difficulty]}</span>
                            <span aria-hidden="true">·</span>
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
                                  {t.questsPage.dueLabel} {formatShortDate(quest.dueDate, lang)}
                                </span>
                              </>
                            )}
                            {quest.completed && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-sans text-[var(--gl-accent)] font-medium">
                                  {t.questsPage.completedLabel}
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {!quest.completed && (
                            <button
                              type="button"
                              onClick={() => onCompleteQuest(quest.id)}
                              aria-label={`${t.actions.complete} "${title}"`}
                              className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer"
                              style={{
                                backgroundColor: 'var(--gl-accent)',
                                color: 'var(--gl-accent-ink)',
                              }}
                            >
                              {t.actions.complete}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onEditQuest(quest)}
                            aria-label={`${t.actions.edit} "${title}"`}
                            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[var(--gl-text-muted)] hover:text-[var(--gl-text)] hover:bg-[var(--gl-surface-muted)] cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteQuest(quest)}
                            aria-label={`${t.actions.delete} "${title}"`}
                            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[var(--gl-text-muted)] hover:text-[var(--gl-hp)] hover:bg-[var(--gl-hp-soft)] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {quest.subtasks.length > 0 && (
                        <ul className="pt-1 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {quest.subtasks.map((st) => {
                            const stTitle = localizeSeedText(lang, st.title, st.seedKey);
                            return (
                              <li key={st.id}>
                                <button
                                  type="button"
                                  disabled={quest.completed}
                                  onClick={() => onToggleSubtask(quest.id, st.id)}
                                  className="w-full min-h-[36px] flex items-center gap-2 text-start px-2.5 py-1.5 rounded-lg bg-[var(--gl-surface-muted)] disabled:opacity-70 cursor-pointer disabled:cursor-default"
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
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
