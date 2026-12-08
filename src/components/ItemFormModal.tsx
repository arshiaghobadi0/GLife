import { FormEvent, useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { localizeSeedText, TRANSLATIONS } from '../data/i18n';
import {
  Category,
  Difficulty,
  Habit,
  Language,
  Quest,
  QuestSubtask,
  RewardItem,
} from '../types/glife';
import { DIFFICULTY_PRESETS } from '../utils/gameEngine';

export type ModalTarget =
  | { kind: 'habit'; editing?: Habit }
  | { kind: 'quest'; editing?: Quest }
  | { kind: 'reward'; editing?: RewardItem };

interface ItemFormModalProps {
  target: ModalTarget | null;
  lang: Language;
  onClose: () => void;
  onSaveHabit: (
    data: Omit<Habit, 'id' | 'streak' | 'bestStreak' | 'completedDates' | 'createdAt'>,
    editingId?: string
  ) => void;
  onSaveQuest: (
    data: Omit<Quest, 'id' | 'completed' | 'completedAt' | 'createdAt'>,
    editingId?: string
  ) => void;
  onSaveReward: (
    data: Omit<RewardItem, 'id' | 'redeemedCount' | 'createdAt'>,
    editingId?: string
  ) => void;
}

const CATEGORIES: Category[] = ['focus', 'health', 'learning', 'mindfulness', 'craft'];
const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard', 'epic'];
const REWARD_CATS: RewardItem['category'][] = ['treat', 'leisure', 'restoration', 'milestone'];

export function ItemFormModal({
  target,
  lang,
  onClose,
  onSaveHabit,
  onSaveQuest,
  onSaveReward,
}: ItemFormModalProps) {
  const t = TRANSLATIONS[lang];

  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [category, setCategory] = useState<Category>('focus');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [xpReward, setXpReward] = useState(30);
  const [coinReward, setCoinReward] = useState(15);
  const [energyAmount, setEnergyAmount] = useState(10);
  const [isRestorative, setIsRestorative] = useState(false);
  const [hpGain, setHpGain] = useState(0);
  const [dueDate, setDueDate] = useState('');
  const [subtasks, setSubtasks] = useState<QuestSubtask[]>([]);
  const [newSubtask, setNewSubtask] = useState('');

  // Reward fields
  const [rewardCategory, setRewardCategory] = useState<RewardItem['category']>('treat');
  const [cost, setCost] = useState(40);
  const [hpRestore, setHpRestore] = useState(0);
  const [energyRestore, setEnergyRestore] = useState(0);

  const [error, setError] = useState('');

  useEffect(() => {
    if (!target) return;
    setError('');
    setNewSubtask('');

    if (target.kind === 'habit') {
      const h = target.editing;
      if (h) {
        setTitle(localizeSeedText(lang, h.title, h.seedKey ? `${h.seedKey}.title` : undefined));
        setNotes(
          h.notes
            ? localizeSeedText(lang, h.notes, h.seedKey ? `${h.seedKey}.notes` : undefined)
            : ''
        );
        setCategory(h.category);
        setDifficulty(h.difficulty);
        setXpReward(h.xpReward);
        setCoinReward(h.coinReward);
        setIsRestorative(h.energyDelta > 0);
        setEnergyAmount(Math.abs(h.energyDelta));
        setHpGain(h.hpGain);
      } else {
        setTitle('');
        setNotes('');
        setCategory('focus');
        setDifficulty('medium');
        setXpReward(DIFFICULTY_PRESETS.medium.xp);
        setCoinReward(DIFFICULTY_PRESETS.medium.coins);
        setEnergyAmount(DIFFICULTY_PRESETS.medium.energyCost);
        setIsRestorative(false);
        setHpGain(0);
      }
    } else if (target.kind === 'quest') {
      const q = target.editing;
      if (q) {
        setTitle(localizeSeedText(lang, q.title, q.seedKey ? `${q.seedKey}.title` : undefined));
        setNotes(
          q.description
            ? localizeSeedText(lang, q.description, q.seedKey ? `${q.seedKey}.desc` : undefined)
            : ''
        );
        setCategory(q.category);
        setDifficulty(q.difficulty);
        setXpReward(q.xpReward);
        setCoinReward(q.coinReward);
        setEnergyAmount(q.energyCost);
        setDueDate(q.dueDate ?? '');
        setSubtasks(
          q.subtasks.map((st) => ({
            ...st,
            title: localizeSeedText(lang, st.title, st.seedKey),
            seedKey: undefined,
          }))
        );
      } else {
        setTitle('');
        setNotes('');
        setCategory('focus');
        setDifficulty('hard');
        setXpReward(75);
        setCoinReward(45);
        setEnergyAmount(20);
        setDueDate('');
        setSubtasks([]);
      }
    } else if (target.kind === 'reward') {
      const r = target.editing;
      if (r) {
        setTitle(localizeSeedText(lang, r.title, r.seedKey ? `${r.seedKey}.title` : undefined));
        setNotes(
          r.description
            ? localizeSeedText(lang, r.description, r.seedKey ? `${r.seedKey}.desc` : undefined)
            : ''
        );
        setRewardCategory(r.category);
        setCost(r.cost);
        setHpRestore(r.hpRestore ?? 0);
        setEnergyRestore(r.energyRestore ?? 0);
      } else {
        setTitle('');
        setNotes('');
        setRewardCategory('treat');
        setCost(50);
        setHpRestore(0);
        setEnergyRestore(0);
      }
    }
  }, [target, lang]);

  useEffect(() => {
    if (!target) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [target, onClose]);

  if (!target) return null;

  const heading =
    target.kind === 'habit'
      ? target.editing
        ? t.forms.editHabit
        : t.forms.createHabit
      : target.kind === 'quest'
        ? target.editing
          ? t.forms.editQuest
          : t.forms.createQuest
        : target.editing
          ? t.forms.editReward
          : t.forms.createReward;

  const handleDifficultyChange = (diff: Difficulty) => {
    setDifficulty(diff);
    const preset = DIFFICULTY_PRESETS[diff];
    if (target.kind === 'quest') {
      setXpReward(preset.xp * 2);
      setCoinReward(preset.coins * 2);
      setEnergyAmount(preset.energyCost);
    } else {
      setXpReward(preset.xp);
      setCoinReward(preset.coins);
      setEnergyAmount(preset.energyCost);
    }
  };

  const handleAddSubtask = () => {
    const clean = newSubtask.trim();
    if (!clean) return;
    setSubtasks((prev) => [
      ...prev,
      { id: `st-${Date.now()}-${prev.length}`, title: clean, done: false },
    ]);
    setNewSubtask('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError(t.forms.errorTitleRequired);
      return;
    }

    if (target.kind === 'habit') {
      if (xpReward < 0 || coinReward < 0 || energyAmount < 0 || hpGain < 0) {
        setError(t.forms.errorPositiveNumber);
        return;
      }
      onSaveHabit(
        {
          title: cleanTitle,
          notes: notes.trim() || undefined,
          category,
          difficulty,
          xpReward: Math.round(xpReward),
          coinReward: Math.round(coinReward),
          energyDelta: isRestorative ? Math.round(energyAmount) : -Math.round(energyAmount),
          hpGain: Math.round(hpGain),
        },
        target.editing?.id
      );
      onClose();
    } else if (target.kind === 'quest') {
      if (xpReward < 0 || coinReward < 0 || energyAmount < 0) {
        setError(t.forms.errorPositiveNumber);
        return;
      }
      const pendingStep = newSubtask.trim();
      const finalSubtasks = pendingStep
        ? [...subtasks, { id: `st-${Date.now()}`, title: pendingStep, done: false }]
        : subtasks;

      onSaveQuest(
        {
          title: cleanTitle,
          description: notes.trim() || undefined,
          category,
          difficulty,
          xpReward: Math.round(xpReward),
          coinReward: Math.round(coinReward),
          energyCost: Math.round(energyAmount),
          dueDate: dueDate || undefined,
          subtasks: finalSubtasks,
        },
        target.editing?.id
      );
      onClose();
    } else {
      if (cost < 0 || hpRestore < 0 || energyRestore < 0) {
        setError(t.forms.errorPositiveNumber);
        return;
      }
      onSaveReward(
        {
          title: cleanTitle,
          description: notes.trim() || undefined,
          category: rewardCategory,
          cost: Math.round(cost),
          hpRestore: hpRestore > 0 ? Math.round(hpRestore) : undefined,
          energyRestore: energyRestore > 0 ? Math.round(energyRestore) : undefined,
        },
        target.editing?.id
      );
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-form-modal-title"
      onClick={onClose}
    >
      <div
        className="gl-panel rounded-t-3xl sm:rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b gl-divider">
          <h2 id="item-form-modal-title" className="text-lg font-semibold text-[var(--gl-text)]">
            {heading}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.actions.close}
            className="min-w-[40px] min-h-[40px] -me-2 flex items-center justify-center rounded-xl text-[var(--gl-text-muted)] hover:text-[var(--gl-text)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl text-xs font-medium text-[var(--gl-hp)] bg-[var(--gl-hp-soft)] border border-[var(--gl-hp)]/30"
            >
              {error}
            </div>
          )}

          {/* Title */}
          <div>
            <label
              htmlFor="item-title-input"
              className="block text-xs font-medium text-[var(--gl-text-secondary)] mb-1.5"
            >
              {t.forms.titleLabel}
            </label>
            <input
              id="item-title-input"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder={
                target.kind === 'habit'
                  ? t.forms.titlePlaceholderHabit
                  : target.kind === 'quest'
                    ? t.forms.titlePlaceholderQuest
                    : t.forms.titlePlaceholderReward
              }
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm gl-input"
            />
          </div>

          {/* Notes / Description */}
          <div>
            <label
              htmlFor="item-notes-input"
              className="block text-xs font-medium text-[var(--gl-text-secondary)] mb-1.5"
            >
              {t.forms.notesLabel}
            </label>
            <textarea
              id="item-notes-input"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.forms.notesPlaceholder}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm gl-input resize-none"
            />
          </div>

          {target.kind !== 'reward' ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="item-cat-select"
                    className="block text-xs font-medium text-[var(--gl-text-secondary)] mb-1.5"
                  >
                    {t.forms.categoryLabel}
                  </label>
                  <select
                    id="item-cat-select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Category)}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl text-sm gl-input"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {t.categories[c]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="item-diff-select"
                    className="block text-xs font-medium text-[var(--gl-text-secondary)] mb-1.5"
                  >
                    {t.forms.difficultyLabel}
                  </label>
                  <select
                    id="item-diff-select"
                    value={difficulty}
                    onChange={(e) => handleDifficultyChange(e.target.value as Difficulty)}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl text-sm gl-input"
                  >
                    {DIFFICULTIES.map((d) => (
                      <option key={d} value={d}>
                        {t.difficulties[d]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="item-xp-input"
                    className="block text-xs font-medium text-[var(--gl-text-secondary)] mb-1.5"
                  >
                    {t.forms.xpLabel}
                  </label>
                  <input
                    id="item-xp-input"
                    type="number"
                    min={0}
                    max={500}
                    value={xpReward}
                    onChange={(e) => setXpReward(Number(e.target.value))}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl text-sm font-data gl-input"
                  />
                </div>
                <div>
                  <label
                    htmlFor="item-coins-input"
                    className="block text-xs font-medium text-[var(--gl-text-secondary)] mb-1.5"
                  >
                    {t.forms.coinsLabel}
                  </label>
                  <input
                    id="item-coins-input"
                    type="number"
                    min={0}
                    max={500}
                    value={coinReward}
                    onChange={(e) => setCoinReward(Number(e.target.value))}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl text-sm font-data gl-input"
                  />
                </div>
                <div>
                  <label
                    htmlFor="item-energy-input"
                    className="block text-xs font-medium text-[var(--gl-text-secondary)] mb-1.5"
                  >
                    {t.forms.energyLabel}
                  </label>
                  <input
                    id="item-energy-input"
                    type="number"
                    min={0}
                    max={60}
                    value={energyAmount}
                    onChange={(e) => setEnergyAmount(Number(e.target.value))}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl text-sm font-data gl-input"
                  />
                </div>
              </div>

              {target.kind === 'habit' && (
                <div className="space-y-3 pt-1">
                  <label className="flex items-center gap-2.5 text-xs text-[var(--gl-text-secondary)] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={isRestorative}
                      onChange={(e) => setIsRestorative(e.target.checked)}
                      className="w-4 h-4 rounded accent-[var(--gl-accent)]"
                    />
                    {t.forms.energyRestorative}
                  </label>
                  <div className="max-w-[180px]">
                    <label
                      htmlFor="item-hp-gain"
                      className="block text-xs font-medium text-[var(--gl-text-secondary)] mb-1.5"
                    >
                      {t.forms.hpGainLabel}
                    </label>
                    <input
                      id="item-hp-gain"
                      type="number"
                      min={0}
                      max={50}
                      value={hpGain}
                      onChange={(e) => setHpGain(Number(e.target.value))}
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl text-sm font-data gl-input"
                    />
                  </div>
                </div>
              )}

              {target.kind === 'quest' && (
                <>
                  <div>
                    <label
                      htmlFor="quest-due-input"
                      className="block text-xs font-medium text-[var(--gl-text-secondary)] mb-1.5"
                    >
                      {t.forms.dueDateLabel}
                    </label>
                    <input
                      id="quest-due-input"
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full min-h-[42px] px-3.5 py-2 rounded-xl text-sm font-data gl-input"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="quest-subtask-input"
                      className="block text-xs font-medium text-[var(--gl-text-secondary)] mb-1.5"
                    >
                      {t.forms.subtasksLabel}
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="quest-subtask-input"
                        type="text"
                        value={newSubtask}
                        onChange={(e) => setNewSubtask(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddSubtask();
                          }
                        }}
                        placeholder={t.forms.subtaskPlaceholder}
                        className="flex-1 min-h-[42px] px-3.5 py-2 rounded-xl text-sm gl-input"
                      />
                      <button
                        type="button"
                        onClick={handleAddSubtask}
                        className="min-h-[42px] px-3.5 rounded-xl text-xs font-medium border border-[var(--gl-border)] text-[var(--gl-text)] hover:bg-[var(--gl-surface-hover)] inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                        {t.actions.addSubtask}
                      </button>
                    </div>

                    {subtasks.length > 0 && (
                      <ul className="mt-2.5 space-y-1.5">
                        {subtasks.map((st) => (
                          <li
                            key={st.id}
                            className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[var(--gl-surface-muted)] text-xs text-[var(--gl-text)]"
                          >
                            <span className="truncate">{st.title}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setSubtasks((prev) => prev.filter((item) => item.id !== st.id))
                              }
                              aria-label={`${t.actions.delete} "${st.title}"`}
                              className="p-1 text-[var(--gl-text-muted)] hover:text-[var(--gl-hp)] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </>
              )}
            </>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="reward-cat-select"
                    className="block text-xs font-medium text-[var(--gl-text-secondary)] mb-1.5"
                  >
                    {t.forms.categoryLabel}
                  </label>
                  <select
                    id="reward-cat-select"
                    value={rewardCategory}
                    onChange={(e) =>
                      setRewardCategory(e.target.value as RewardItem['category'])
                    }
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl text-sm gl-input"
                  >
                    {REWARD_CATS.map((rc) => (
                      <option key={rc} value={rc}>
                        {t.rewardCategories[rc]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="reward-cost-input"
                    className="block text-xs font-medium text-[var(--gl-text-secondary)] mb-1.5"
                  >
                    {t.forms.costLabel}
                  </label>
                  <input
                    id="reward-cost-input"
                    type="number"
                    min={0}
                    max={5000}
                    value={cost}
                    onChange={(e) => setCost(Number(e.target.value))}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-data gl-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="reward-hp-input"
                    className="block text-xs font-medium text-[var(--gl-text-secondary)] mb-1.5"
                  >
                    {t.forms.hpRestoreLabel}
                  </label>
                  <input
                    id="reward-hp-input"
                    type="number"
                    min={0}
                    max={100}
                    value={hpRestore}
                    onChange={(e) => setHpRestore(Number(e.target.value))}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl text-sm font-data gl-input"
                  />
                </div>
                <div>
                  <label
                    htmlFor="reward-energy-input"
                    className="block text-xs font-medium text-[var(--gl-text-secondary)] mb-1.5"
                  >
                    {t.forms.energyRestoreLabel}
                  </label>
                  <input
                    id="reward-energy-input"
                    type="number"
                    min={0}
                    max={100}
                    value={energyRestore}
                    onChange={(e) => setEnergyRestore(Number(e.target.value))}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl text-sm font-data gl-input"
                  />
                </div>
              </div>
            </>
          )}

          <div className="pt-4 border-t gl-divider flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium border border-[var(--gl-border)] text-[var(--gl-text-secondary)] hover:bg-[var(--gl-surface-hover)] cursor-pointer"
            >
              {t.actions.cancel}
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-xl text-sm font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--gl-accent)',
                color: 'var(--gl-accent-ink)',
              }}
            >
              {target.editing ? t.actions.save : t.actions.addItem}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
