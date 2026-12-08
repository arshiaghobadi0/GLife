import { Coins, Flame, Heart, Zap } from 'lucide-react';
import { formatNumber, TRANSLATIONS } from '../data/i18n';
import { Language, PlayerProfile } from '../types/glife';
import { getRankIndex, getXpForNextLevel } from '../utils/gameEngine';

interface VitalsStripProps {
  player: PlayerProfile;
  lang: Language;
  onRest: () => void;
  onOpenStore: () => void;
}

export function VitalsStrip({ player, lang, onRest, onOpenStore }: VitalsStripProps) {
  const t = TRANSLATIONS[lang];
  const nextLevelXp = getXpForNextLevel(player.level);
  const xpPct = Math.min(100, Math.round((player.xp / nextLevelXp) * 100));
  const hpPct = Math.min(100, Math.round((player.hp / player.maxHp) * 100));
  const energyPct = Math.min(100, Math.round((player.energy / player.maxEnergy) * 100));
  const rankTitle = t.ranks[getRankIndex(player.level, t.ranks.length)];

  return (
    <section
      aria-label={lang === 'fa' ? 'وضعیت بازیکن' : 'Player Vitals'}
      className="gl-panel rounded-2xl overflow-hidden"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse gl-divider">
        {/* Level & XP */}
        <div className="p-5 flex flex-col justify-between gap-3">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-[var(--gl-text-muted)]">
                {t.vitals.level} {formatNumber(player.level, lang)} · {rankTitle}
              </p>
              <p className="mt-1 text-2xl font-bold font-data text-[var(--gl-text)]">
                {formatNumber(player.xp, lang)}
                <span className="text-sm font-normal text-[var(--gl-text-muted)]">
                  {' '}
                  / {formatNumber(nextLevelXp, lang)} {t.vitals.xp}
                </span>
              </p>
            </div>
            <span className="text-xs font-data font-medium text-[var(--gl-accent)]">
              {formatNumber(xpPct, lang)}%
            </span>
          </div>
          <div className="h-2 rounded-full bg-[var(--gl-surface-muted)] overflow-hidden">
            <div
              className="h-full rounded-full transition-transform duration-300 origin-left rtl:origin-right"
              style={{
                width: '100%',
                transform: `scaleX(${xpPct / 100})`,
                backgroundColor: 'var(--gl-accent)',
              }}
            />
          </div>
        </div>

        {/* HP Vitality */}
        <div className="p-5 flex flex-col justify-between gap-3">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-[var(--gl-text-muted)] flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-[var(--gl-hp)]" aria-hidden="true" />
                {t.vitals.hp}
              </p>
              <p className="mt-1 text-2xl font-bold font-data text-[var(--gl-text)]">
                {formatNumber(player.hp, lang)}
                <span className="text-sm font-normal text-[var(--gl-text-muted)]">
                  {' '}
                  / {formatNumber(player.maxHp, lang)}
                </span>
              </p>
            </div>
            <span className="text-xs text-[var(--gl-text-muted)] flex items-center gap-1 font-data">
              <Flame className="w-3.5 h-3.5 text-[var(--gl-coin)]" aria-hidden="true" />
              {formatNumber(player.currentStreak, lang)} {t.vitals.days}
            </span>
          </div>
          <div className="h-2 rounded-full bg-[var(--gl-surface-muted)] overflow-hidden">
            <div
              className="h-full rounded-full transition-transform duration-300 origin-left rtl:origin-right"
              style={{
                width: '100%',
                transform: `scaleX(${hpPct / 100})`,
                backgroundColor: 'var(--gl-hp)',
              }}
            />
          </div>
        </div>

        {/* Daily Energy */}
        <div className="p-5 flex flex-col justify-between gap-3">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-[var(--gl-text-muted)] flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-[var(--gl-energy)]" aria-hidden="true" />
                {t.vitals.energy}
              </p>
              <p className="mt-1 text-2xl font-bold font-data text-[var(--gl-text)]">
                {formatNumber(player.energy, lang)}
                <span className="text-sm font-normal text-[var(--gl-text-muted)]">
                  {' '}
                  / {formatNumber(player.maxEnergy, lang)}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={onRest}
              className="text-xs font-medium text-[var(--gl-energy)] hover:underline whitespace-nowrap shrink-0 py-1 px-1.5 -me-1.5 rounded-md"
            >
              {lang === 'fa' ? '+ استراحت' : '+ Rest'}
            </button>
          </div>
          <div className="h-2 rounded-full bg-[var(--gl-surface-muted)] overflow-hidden">
            <div
              className="h-full rounded-full transition-transform duration-300 origin-left rtl:origin-right"
              style={{
                width: '100%',
                transform: `scaleX(${energyPct / 100})`,
                backgroundColor: 'var(--gl-energy)',
              }}
            />
          </div>
        </div>

        {/* Coins Treasury */}
        <div className="p-5 flex flex-col justify-between gap-3">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-[var(--gl-text-muted)] flex items-center gap-1.5">
                <Coins className="w-3.5 h-3.5 text-[var(--gl-coin)]" aria-hidden="true" />
                {t.vitals.coins}
              </p>
              <p className="mt-1 text-2xl font-bold font-data text-[var(--gl-text)]">
                {formatNumber(player.coins, lang)}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenStore}
              className="text-xs font-medium text-[var(--gl-coin)] hover:underline whitespace-nowrap shrink-0 py-1 px-1.5 -me-1.5 rounded-md"
            >
              {t.nav.store}
            </button>
          </div>
          <p className="text-xs text-[var(--gl-text-muted)] truncate">
            {player.energy <= 20
              ? t.vitals.energyLowWarning
              : `${t.stats.coinsEarned}: ${formatNumber(player.totalCoinsEarned, lang)}`}
          </p>
        </div>
      </div>
    </section>
  );
}
