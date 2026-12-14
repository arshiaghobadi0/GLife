import { useState } from 'react';
import { Coins, Heart, Pencil, ShoppingBag, Trash2, Zap } from 'lucide-react';
import { formatNumber, formatShortDate, localizeSeedText, TRANSLATIONS } from '../data/i18n';
import { AppState, RewardItem } from '../types/glife';

interface RewardsViewProps {
  state: AppState;
  searchQuery?: string;
  onRedeem: (rewardId: string) => void;
  onEditReward: (reward: RewardItem) => void;
  onDeleteReward: (reward: RewardItem) => void;
}

type RewardFilter = 'all' | RewardItem['category'];

export function RewardsView({
  state,
  searchQuery = '',
  onRedeem,
  onEditReward,
  onDeleteReward,
}: RewardsViewProps) {
  const { language: lang, player, rewards, activityLog } = state;
  const t = TRANSLATIONS[lang];
  const [filter, setFilter] = useState<RewardFilter>('all');
  const query = searchQuery.trim().toLowerCase();

  const filtered = rewards.filter((r) => {
    if (filter !== 'all' && r.category !== filter) return false;
    if (!query) return true;
    const title = localizeSeedText(
      lang,
      r.title,
      r.seedKey ? `${r.seedKey}.title` : undefined
    ).toLowerCase();
    const desc = localizeSeedText(
      lang,
      r.description ?? '',
      r.seedKey ? `${r.seedKey}.desc` : undefined
    ).toLowerCase();
    return title.includes(query) || desc.includes(query);
  });

  const redemptionLogs = activityLog.filter((l) => l.type === 'reward');

  return (
    <div className="space-y-6">
      {/* Bold Coral Header & Coin Balance */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1
            className={`text-3xl sm:text-[34px] font-extrabold tracking-tight leading-none text-[var(--gl-coral)] ${
              lang === 'en' ? 'uppercase' : ''
            }`}
          >
            {t.store.title}
          </h1>
          <p className="mt-1.5 text-sm text-[var(--gl-text-secondary)]">{t.store.subtitle}</p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="rounded-2xl bg-[var(--gl-tile-bg)] px-4 py-2.5 flex items-center gap-2.5">
            <Coins className="w-5 h-5 text-[var(--gl-coin)]" aria-hidden="true" />
            <div>
              <p className="text-[11px] text-[var(--gl-text-muted)] leading-none">
                {t.store.yourBalance}
              </p>
              <p className="text-lg font-bold font-data text-[var(--gl-text)] leading-tight mt-0.5">
                {formatNumber(player.coins, lang)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div
        role="group"
        aria-label={lang === 'fa' ? 'فیلتر فروشگاه' : 'Filter reward categories'}
        className="flex flex-wrap items-center gap-1.5"
      >
        {(
          [
            ['all', t.store.filterAll],
            ['treat', t.rewardCategories.treat],
            ['leisure', t.rewardCategories.leisure],
            ['restoration', t.rewardCategories.restoration],
            ['milestone', t.rewardCategories.milestone],
          ] as const
        ).map(([val, label]) => (
          <button
            key={val}
            type="button"
            onClick={() => setFilter(val)}
            aria-pressed={filter === val}
            className={`min-h-[34px] px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              filter === val
                ? 'bg-[var(--gl-coral)] text-white'
                : 'bg-[var(--gl-tile-bg)] text-[var(--gl-text-secondary)] hover:bg-[var(--gl-tile-hover)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Reward Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-[var(--gl-tile-bg)] p-10 text-center">
          <p className="text-sm text-[var(--gl-text-secondary)]">{t.store.noRewardsMatch}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((reward) => {
            const title = localizeSeedText(
              lang,
              reward.title,
              reward.seedKey ? `${reward.seedKey}.title` : undefined
            );
            const desc = reward.description
              ? localizeSeedText(
                  lang,
                  reward.description,
                  reward.seedKey ? `${reward.seedKey}.desc` : undefined
                )
              : undefined;
            const affordable = player.coins >= reward.cost;
            const missing = reward.cost - player.coins;

            return (
              <article
                key={reward.id}
                className="gl-task-card rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs text-[var(--gl-text-muted)]">
                      {t.rewardCategories[reward.category]}
                      {reward.redeemedCount > 0 && (
                        <>
                          {' · '}
                          <span className="font-data">
                            {formatNumber(reward.redeemedCount, lang)} {t.store.redeemedTimes}
                          </span>
                        </>
                      )}
                    </p>
                    <div className="flex items-center gap-0.5 -me-2 -mt-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onEditReward(reward)}
                        aria-label={`${t.actions.edit} "${title}"`}
                        className="w-8 h-8 flex items-center justify-center rounded-full text-[var(--gl-text-muted)] hover:text-[var(--gl-text)] hover:bg-[var(--gl-surface)] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteReward(reward)}
                        aria-label={`${t.actions.delete} "${title}"`}
                        className="w-8 h-8 flex items-center justify-center rounded-full text-[var(--gl-text-muted)] hover:text-[var(--gl-hp)] hover:bg-[var(--gl-hp-soft)] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h2 className="text-base font-bold text-[var(--gl-text)] leading-snug">
                    {title}
                  </h2>

                  {desc && (
                    <p className="text-xs text-[var(--gl-text-secondary)] leading-relaxed">
                      {desc}
                    </p>
                  )}

                  {(reward.hpRestore || reward.energyRestore) && (
                    <div className="pt-1 flex flex-wrap items-center gap-x-3 text-xs font-data">
                      {reward.hpRestore ? (
                        <span className="inline-flex items-center gap-1 text-[var(--gl-hp)]">
                          <Heart className="w-3.5 h-3.5" aria-hidden="true" />+
                          {formatNumber(reward.hpRestore, lang)} HP
                        </span>
                      ) : null}
                      {reward.energyRestore ? (
                        <span className="inline-flex items-center gap-1 text-[var(--gl-energy)]">
                          <Zap className="w-3.5 h-3.5" aria-hidden="true" />+
                          {formatNumber(reward.energyRestore, lang)} {t.vitals.energy}
                        </span>
                      ) : null}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t gl-divider flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 font-data font-bold text-base text-[var(--gl-coin)]">
                    <Coins className="w-4 h-4" aria-hidden="true" />
                    {formatNumber(reward.cost, lang)}
                  </div>

                  <button
                    type="button"
                    onClick={() => onRedeem(reward.id)}
                    disabled={!affordable}
                    aria-label={`${t.actions.redeem} "${title}"`}
                    className="min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:cursor-not-allowed disabled:opacity-55"
                    style={
                      affordable
                        ? {
                            backgroundColor: 'var(--gl-coral)',
                            color: '#ffffff',
                          }
                        : {
                            backgroundColor: 'var(--gl-surface)',
                            color: 'var(--gl-text-muted)',
                          }
                    }
                  >
                    {affordable
                      ? t.actions.redeem
                      : `${formatNumber(missing, lang)} ${t.store.needMoreCoins}`}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Redemption History */}
      <section className="rounded-2xl bg-[var(--gl-tile-bg)] overflow-hidden">
        <div className="px-5 py-3.5 border-b gl-divider flex items-center gap-2">
          <ShoppingBag className="w-4 h-4 text-[var(--gl-coin)]" aria-hidden="true" />
          <h2 className="text-sm font-bold text-[var(--gl-text)]">
            {t.store.redemptionHistory}
          </h2>
        </div>

        {redemptionLogs.length === 0 ? (
          <p className="p-5 text-xs text-[var(--gl-text-secondary)]">
            {t.store.noRedemptionsYet}
          </p>
        ) : (
          <ul className="divide-y gl-divider">
            {redemptionLogs.slice(0, 8).map((entry) => (
              <li
                key={entry.id}
                className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-medium text-[var(--gl-text)] truncate">
                    {localizeSeedText(lang, entry.title, entry.seedKey)}
                  </p>
                  <p className="text-xs text-[var(--gl-text-muted)]">
                    {formatShortDate(entry.date, lang)}
                  </p>
                </div>
                <span className="font-data text-xs font-semibold text-[var(--gl-coin)] shrink-0">
                  {formatNumber(entry.coinDelta ?? 0, lang)} {t.vitals.coins}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
