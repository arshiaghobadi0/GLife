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
      className="rounded-2xl bg-[var(--gl-border)]/70 overflow-hidden"
    >
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-px">
        {/* Level & XP */}
        <div className="bg-[var(--gl-tile-bg)] px-4 py-3.5 flex flex-col justify-between gap-2">
          <div className="flex items-baseline justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[var(--gl-text-muted)] truncate">
                {t.vitals.level} {formatNumber(player.level, lang)} · {rankTitle}
              </p>
              <p className="mt-0.5 text-lg font-bold font-data text-[var(--gl-text)]">
                {formatNumber(player.xp, lang)}
                <span className="text-xs font-normal text-[var(--gl-text-muted)]">
                  {' '}
                  / {formatNumber(nextLevelXp, lang)} {t.vitals.xp}
                </span>
              </p>
            </div>
            <span className="text-[11px] font-data font-semibold text-[var(--gl-accent)] shrink-0">
              {formatNumber(xpPct, lang)}%
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-[var(--gl-border)]/70 overflow-hidden">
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
        <div className="bg-[var(--gl-tile-bg)] px-4 py-3.5 flex flex-col justify-between gap-2">
          <div className="flex items-baseline justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[var(--gl-text-muted)] flex items-center gap-1">
                <Heart className="w-3 h-3 text-[var(--gl-hp)] shrink-0" aria-hidden="true" />
                <span className="truncate">{t.vitals.hp}</span>
              </p>
              <p className="mt-0.5 text-lg font-bold font-data text-[var(--gl-text)]">
                {formatNumber(player.hp, lang)}
                <span className="text-xs font-normal text-[var(--gl-text-muted)]">
                  {' '}
                  / {formatNumber(player.maxHp, lang)}
                </span>
              </p>
            </div>
            <span className="text-[11px] text-[var(--gl-text-muted)] flex items-center gap-1 font-data shrink-0">
              <Flame className="w-3 h-3 text-[var(--gl-coral)]" aria-hidden="true" />
              {formatNumber(player.currentStreak, lang)} {t.vitals.days}
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-[var(--gl-border)]/70 overflow-hidden">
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
        <div className="bg-[var(--gl-tile-bg)] px-4 py-3.5 flex flex-col justify-between gap-2">
          <div className="flex items-baseline justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[var(--gl-text-muted)] flex items-center gap-1">
                <Zap className="w-3 h-3 text-[var(--gl-energy)] shrink-0" aria-hidden="true" />
                <span className="truncate">{t.vitals.energy}</span>
              </p>
              <p className="mt-0.5 text-lg font-bold font-data text-[var(--gl-text)]">
                {formatNumber(player.energy, lang)}
                <span className="text-xs font-normal text-[var(--gl-text-muted)]">
                  {' '}
                  / {formatNumber(player.maxEnergy, lang)}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={onRest}
              className="text-[11px] font-semibold text-[var(--gl-energy)] hover:underline whitespace-nowrap shrink-0 py-0.5 cursor-pointer"
            >
              {lang === 'fa' ? '+ استراحت' : '+ Rest'}
            </button>
          </div>
          <div className="h-1.5 rounded-full bg-[var(--gl-border)]/70 overflow-hidden">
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
        <div className="bg-[var(--gl-tile-bg)] px-4 py-3.5 flex flex-col justify-between gap-2">
          <div className="flex items-baseline justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[var(--gl-text-muted)] flex items-center gap-1">
                <Coins className="w-3 h-3 text-[var(--gl-coin)] shrink-0" aria-hidden="true" />
                <span className="truncate">{t.vitals.coins}</span>
              </p>
              <p className="mt-0.5 text-lg font-bold font-data text-[var(--gl-text)]">
                {formatNumber(player.coins, lang)}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenStore}
              className="text-[11px] font-semibold text-[var(--gl-coin)] hover:underline whitespace-nowrap shrink-0 py-0.5 cursor-pointer"
            >
              {t.nav.store}
            </button>
          </div>
          <p className="text-[11px] text-[var(--gl-text-muted)] truncate">
            {player.energy <= 20
              ? t.vitals.energyLowWarning
              : `${t.stats.coinsEarned}: ${formatNumber(player.totalCoinsEarned, lang)}`}
          </p>
        </div>
      </div>
    </section>
  );
}
