import { useState } from 'react';
import {
  Award,
  BookOpen,
  Coins,
  Compass,
  Flame,
  Gift,
  Heart,
  Lock,
  Shield,
  Sparkles,
  Star,
  Trophy,
} from 'lucide-react';
import {
  formatNumber,
  formatShortDate,
  localizeSeedText,
  TRANSLATIONS,
} from '../data/i18n';
import { BADGE_DEFINITIONS } from '../data/seedData';
import { AppState, BadgeDefinition } from '../types/glife';
import { computeStats, getBadgeProgress } from '../utils/gameEngine';

interface StatsBadgesViewProps {
  state: AppState;
  todayIso: string;
}

function BadgeIcon({ icon, unlocked }: { icon: BadgeDefinition['icon']; unlocked: boolean }) {
  const cls = `w-5 h-5 ${unlocked ? 'text-[var(--gl-coin)]' : 'text-[var(--gl-text-muted)]'}`;
  switch (icon) {
    case 'flame':
      return <Flame className={cls} aria-hidden="true" />;
    case 'trophy':
      return <Trophy className={cls} aria-hidden="true" />;
    case 'coins':
      return <Coins className={cls} aria-hidden="true" />;
    case 'compass':
      return <Compass className={cls} aria-hidden="true" />;
    case 'heart':
      return <Heart className={cls} aria-hidden="true" />;
    case 'star':
      return <Star className={cls} aria-hidden="true" />;
    case 'gift':
      return <Gift className={cls} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className={cls} aria-hidden="true" />;
    case 'book':
      return <BookOpen className={cls} aria-hidden="true" />;
    case 'shield':
      return <Shield className={cls} aria-hidden="true" />;
    default:
      return <Award className={cls} aria-hidden="true" />;
  }
}

export function StatsBadgesView({ state, todayIso }: StatsBadgesViewProps) {
  const { language: lang, player, unlockedBadgeIds, activityLog } = state;
  const t = TRANSLATIONS[lang];
  const stats = computeStats(state, todayIso);
  const [badgeFilter, setBadgeFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  const unlockedSet = new Set(unlockedBadgeIds);
  const maxXp = Math.max(40, ...stats.last7Days.map((d) => d.xp));

  const filteredBadges = BADGE_DEFINITIONS.filter((b) => {
    const isUnlocked = unlockedSet.has(b.id);
    if (badgeFilter === 'unlocked') return isUnlocked;
    if (badgeFilter === 'locked') return !isUnlocked;
    return true;
  });

  const kpis = [
    { label: t.stats.totalXp, value: formatNumber(player.totalXp, lang), accent: 'var(--gl-accent)' },
    {
      label: t.stats.totalCompletions,
      value: formatNumber(player.totalHabitsCompleted + player.totalQuestsCompleted, lang),
      accent: 'var(--gl-text)',
    },
    {
      label: t.stats.bestStreak,
      value: `${formatNumber(player.bestStreak, lang)} ${t.vitals.days}`,
      accent: 'var(--gl-coin)',
    },
    {
      label: t.stats.coinsEarned,
      value: formatNumber(player.totalCoinsEarned, lang),
      accent: 'var(--gl-coin)',
    },
    {
      label: t.stats.coinsSpent,
      value: formatNumber(player.totalCoinsSpent, lang),
      accent: 'var(--gl-text-secondary)',
    },
    {
      label: t.stats.completionRate,
      value: `${formatNumber(stats.todayGoalPct, lang)}%`,
      accent: 'var(--gl-energy)',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1
          className={`text-3xl sm:text-[34px] font-extrabold tracking-tight leading-none text-[var(--gl-coral)] ${
            lang === 'en' ? 'uppercase' : ''
          }`}
        >
          {t.stats.title}
        </h1>
        <p className="mt-1.5 text-sm text-[var(--gl-text-secondary)]">{t.stats.subtitle}</p>
      </div>

      {/* KPI Strip */}
      <section className="rounded-2xl bg-[var(--gl-tile-bg)] overflow-hidden">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse gl-divider">
          {kpis.map((item) => (
            <div key={item.label} className="p-4">
              <p className="text-xs text-[var(--gl-text-muted)] truncate">{item.label}</p>
              <p
                className="mt-1.5 text-xl font-bold font-data"
                style={{ color: item.accent }}
              >
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Analytics Row: 7-Day XP Bar Chart + Category Breakdown & 14-Day Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 7-Day XP Momentum */}
        <section className="lg:col-span-7 rounded-2xl bg-[var(--gl-tile-bg)] p-5 flex flex-col gap-5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-base font-semibold text-[var(--gl-text)]">
              {t.stats.last7DaysXp}
            </h2>
            <span className="text-xs font-data text-[var(--gl-text-muted)]">
              {formatNumber(
                stats.last7Days.reduce((acc, d) => acc + d.xp, 0),
                lang
              )}{' '}
              {t.vitals.xp}
            </span>
          </div>

          <div
            className="relative flex-1 min-h-[260px] pt-6 flex items-end justify-between gap-2 sm:gap-3"
            role="img"
            aria-label={t.stats.last7DaysXp}
          >
            {/* Subtle horizontal reference lines */}
            <div
              className="pointer-events-none absolute inset-x-0 top-6 bottom-7 flex flex-col justify-between"
              aria-hidden="true"
            >
              <div className="border-t border-dashed border-[var(--gl-border)]" />
              <div className="border-t border-dashed border-[var(--gl-border)]" />
              <div className="border-t border-[var(--gl-border)]" />
            </div>

            {stats.last7Days.map((day) => {
              const barPct =
                day.xp === 0 ? 4 : Math.max(10, Math.round((day.xp / maxXp) * 100));
              const isToday = day.date === todayIso;
              const weekdayLabel = t.weekdays[lang][day.weekdayIndex] ?? '';
              return (
                <div
                  key={day.date}
                  className="relative z-10 flex-1 h-full flex flex-col items-center justify-end gap-2 min-w-0"
                >
                  <span className="text-[11px] font-data text-[var(--gl-text-muted)]">
                    {formatNumber(day.xp, lang)}
                  </span>
                  <div className="w-full max-w-[46px] flex-1 flex items-end">
                    <div
                      className="w-full rounded-t-lg transition-all duration-300"
                      style={{
                        height: `${barPct}%`,
                        backgroundColor: isToday
                          ? 'var(--gl-accent)'
                          : day.xp > 0
                            ? 'var(--gl-accent-soft)'
                            : 'var(--gl-surface-muted)',
                        border: isToday
                          ? 'none'
                          : day.xp > 0
                            ? '1px solid var(--gl-accent)'
                            : '1px solid var(--gl-border)',
                      }}
                    />
                  </div>
                  <span
                    className={`text-[10px] sm:text-[11px] truncate max-w-full ${
                      isToday
                        ? 'font-semibold text-[var(--gl-text)]'
                        : 'text-[var(--gl-text-muted)]'
                    }`}
                  >
                    {weekdayLabel}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t gl-divider flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--gl-text-muted)] font-data">
            <span>
              {lang === 'fa' ? 'میانگین روزانه:' : 'Daily average:'}{' '}
              <strong className="text-[var(--gl-text)] font-semibold">
                {formatNumber(
                  Math.round(stats.last7Days.reduce((acc, d) => acc + d.xp, 0) / 7),
                  lang
                )}{' '}
                XP
              </strong>
            </span>
            <span>
              {lang === 'fa' ? 'روزهای فعال:' : 'Active days:'}{' '}
              <strong className="text-[var(--gl-text)] font-semibold">
                {formatNumber(stats.last7Days.filter((d) => d.completions > 0).length, lang)} /{' '}
                {formatNumber(7, lang)}
              </strong>
            </span>
          </div>
        </section>

        {/* Right Column: 14-Day Grid + Category Focus */}
        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-2xl bg-[var(--gl-tile-bg)] p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[var(--gl-text)]">
                {t.stats.consistency14Days}
              </h2>
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--gl-text-muted)]">
                <span>{t.stats.less}</span>
                {[0, 1, 2, 3].map((lvl) => (
                  <span
                    key={lvl}
                    className="w-2.5 h-2.5 rounded-xs inline-block"
                    style={{
                      backgroundColor:
                        lvl === 0
                          ? 'var(--gl-surface-muted)'
                          : 'var(--gl-accent)',
                      opacity: lvl === 0 ? 1 : lvl === 1 ? 0.35 : lvl === 2 ? 0.65 : 1,
                    }}
                  />
                ))}
                <span>{t.stats.more}</span>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {stats.last14Days.map((day) => (
                <div
                  key={day.date}
                  title={`${formatShortDate(day.date, lang)}: ${day.completions}`}
                  className="aspect-square rounded-lg flex flex-col items-center justify-center border border-[var(--gl-border)]"
                  style={{
                    backgroundColor:
                      day.intensity === 0 ? 'var(--gl-surface-muted)' : 'var(--gl-accent)',
                    opacity:
                      day.intensity === 0
                        ? 1
                        : day.intensity === 1
                          ? 0.4
                          : day.intensity === 2
                            ? 0.7
                            : 1,
                  }}
                >
                  <span
                    className="text-[11px] font-data font-semibold"
                    style={{
                      color:
                        day.intensity >= 2 ? 'var(--gl-accent-ink)' : 'var(--gl-text)',
                    }}
                  >
                    {formatNumber(day.completions, lang)}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl bg-[var(--gl-tile-bg)] p-5 space-y-3">
            <h2 className="text-sm font-semibold text-[var(--gl-text)]">
              {t.stats.categoryFocus}
            </h2>
            <div className="space-y-2.5">
              {stats.categoryTotals.map((item) => (
                <div key={item.category} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--gl-text-secondary)]">
                      {t.categories[item.category]}
                    </span>
                    <span className="font-data text-[var(--gl-text-muted)]">
                      {formatNumber(item.count, lang)} ({formatNumber(item.pct, lang)}%)
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--gl-surface-muted)] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.max(item.count > 0 ? 6 : 0, item.pct)}%`,
                        backgroundColor: 'var(--gl-accent)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Milestone Badges Gallery */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[var(--gl-text)]">
              {t.stats.badgesTitle}
            </h2>
            <p className="text-xs text-[var(--gl-text-secondary)] mt-0.5">
              {formatNumber(unlockedBadgeIds.length, lang)} /{' '}
              {formatNumber(BADGE_DEFINITIONS.length, lang)} {t.stats.unlocked} ·{' '}
              {t.stats.badgesSubtitle}
            </p>
          </div>

          <div
            role="group"
            aria-label={t.stats.badgesTitle}
            className="inline-flex p-1 rounded-xl bg-[var(--gl-surface-muted)] self-start"
          >
            {(
              [
                ['all', t.stats.allBadges],
                ['unlocked', t.stats.unlocked],
                ['locked', t.stats.inProgress],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setBadgeFilter(val)}
                aria-pressed={badgeFilter === val}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
                  badgeFilter === val
                    ? 'bg-[var(--gl-surface)] text-[var(--gl-text)] shadow-xs'
                    : 'text-[var(--gl-text-secondary)] hover:text-[var(--gl-text)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredBadges.map((badge) => {
            const isUnlocked = unlockedSet.has(badge.id);
            const current = Math.min(badge.target, getBadgeProgress(state, badge));
            const pct = Math.min(100, Math.round((current / badge.target) * 100));
            const copy = t.badges[badge.id];

            return (
              <article
                key={badge.id}
                className="rounded-2xl bg-[var(--gl-tile-bg)] p-4 flex flex-col justify-between gap-3 border"
                style={{
                  borderColor: isUnlocked ? 'var(--gl-coin)' : 'transparent',
                }}
              >
                <div className="flex items-start gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: isUnlocked
                        ? 'var(--gl-coin-soft)'
                        : 'var(--gl-surface-muted)',
                    }}
                  >
                    <BadgeIcon icon={badge.icon} unlocked={isUnlocked} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[var(--gl-text)] truncate">
                        {copy?.title ?? badge.id}
                      </h3>
                      {!isUnlocked && (
                        <Lock
                          className="w-3.5 h-3.5 text-[var(--gl-text-muted)] shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <p className="text-xs text-[var(--gl-text-secondary)] mt-0.5 leading-relaxed">
                      {copy?.desc}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-data text-[var(--gl-text-muted)]">
                    <span>
                      {isUnlocked
                        ? t.stats.unlocked
                        : `${formatNumber(current, lang)} / ${formatNumber(badge.target, lang)}`}
                    </span>
                    <span>
                      +{formatNumber(badge.bonusXp, lang)} XP · +
                      {formatNumber(badge.bonusCoins, lang)} {t.vitals.coins}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--gl-surface-muted)] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${isUnlocked ? 100 : pct}%`,
                        backgroundColor: isUnlocked ? 'var(--gl-coin)' : 'var(--gl-accent)',
                      }}
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Activity Timeline */}
      <section className="rounded-2xl bg-[var(--gl-tile-bg)] overflow-hidden">
        <div className="px-5 py-3.5 border-b gl-divider">
          <h2 className="text-sm font-semibold text-[var(--gl-text)]">
            {t.stats.activityTimeline}
          </h2>
        </div>
        {activityLog.length === 0 ? (
          <p className="p-5 text-xs text-[var(--gl-text-secondary)]">{t.stats.noActivityYet}</p>
        ) : (
          <ul className="divide-y gl-divider">
            {activityLog.slice(0, 12).map((entry) => {
              const title =
                entry.type === 'badge'
                  ? t.badges[entry.title]?.title ?? entry.title
                  : localizeSeedText(lang, entry.title, entry.seedKey);
              return (
                <li
                  key={entry.id}
                  className="px-5 py-3 flex items-center justify-between gap-4 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[var(--gl-text)] truncate">{title}</p>
                    <p className="text-[var(--gl-text-muted)] mt-0.5">
                      {formatShortDate(entry.date, lang)}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 font-data text-[var(--gl-text-secondary)] shrink-0 text-end">
                    {entry.xpDelta ? (
                      <span dir="ltr">+{formatNumber(entry.xpDelta, lang)} XP</span>
                    ) : null}
                    {entry.xpDelta && entry.coinDelta ? <span aria-hidden="true">·</span> : null}
                    {entry.coinDelta ? (
                      <span>
                        <span dir="ltr">
                          {entry.coinDelta > 0 ? '+' : ''}
                          {formatNumber(entry.coinDelta, lang)}
                        </span>{' '}
                        {t.vitals.coins}
                      </span>
                    ) : null}
                    {entry.hpDelta ? (
                      <>
                        {(entry.xpDelta || entry.coinDelta) && (
                          <span aria-hidden="true">·</span>
                        )}
                        <span dir="ltr">
                          {entry.hpDelta > 0 ? '+' : ''}
                          {formatNumber(entry.hpDelta, lang)} HP
                        </span>
                      </>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
