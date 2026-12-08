import { ChangeEvent, FormEvent, useRef, useState } from 'react';
import {
  Check,
  Download,
  Globe,
  HardDrive,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Upload,
} from 'lucide-react';
import { formatNumber, TRANSLATIONS } from '../data/i18n';
import { AVATAR_OPTIONS } from '../data/seedData';
import { AppState, Language, ThemeMode } from '../types/glife';
import { getRankIndex } from '../utils/gameEngine';
import { AvatarImg } from './AvatarImg';

interface ProfileSettingsViewProps {
  state: AppState;
  onUpdateProfile: (patch: {
    name: string;
    bio: string;
    avatarId: string;
    dailyGoal: number;
  }) => void;
  onSetLanguage: (lang: Language) => void;
  onSetTheme: (theme: ThemeMode) => void;
  onRest: () => void;
  onStartFreshDay: () => void;
  onExportBackup: () => void;
  onImportBackup: (jsonText: string) => void;
  onRequestReset: () => void;
}

const THEME_OPTIONS: {
  id: ThemeMode;
  canvasPreview: string;
  surfacePreview: string;
  accentPreview: string;
  borderPreview: string;
}[] = [
  {
    id: 'light',
    canvasPreview: '#f5f6f8',
    surfacePreview: '#ffffff',
    accentPreview: '#059669',
    borderPreview: '#d8dee8',
  },
  {
    id: 'dark',
    canvasPreview: '#0e1218',
    surfacePreview: '#18202c',
    accentPreview: '#10b981',
    borderPreview: '#2c384d',
  },
  {
    id: 'amoled',
    canvasPreview: '#000000',
    surfacePreview: '#090b0e',
    accentPreview: '#10b981',
    borderPreview: '#222833',
  },
  {
    id: 'liquid-glass',
    canvasPreview: 'linear-gradient(135deg, #0b1c2c 0%, #10333b 55%, #16243d 100%)',
    surfacePreview: 'rgba(255,255,255,0.14)',
    accentPreview: '#34d399',
    borderPreview: 'rgba(255,255,255,0.28)',
  },
];

export function ProfileSettingsView({
  state,
  onUpdateProfile,
  onSetLanguage,
  onSetTheme,
  onRest,
  onStartFreshDay,
  onExportBackup,
  onImportBackup,
  onRequestReset,
}: ProfileSettingsViewProps) {
  const { language: lang, theme, player } = state;
  const t = TRANSLATIONS[lang];

  const [name, setName] = useState(player.name);
  const [bio, setBio] = useState(player.bio);
  const [avatarId, setAvatarId] = useState(player.avatarId);
  const [dailyGoal, setDailyGoal] = useState(player.dailyGoal);
  const [nameError, setNameError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const rankTitle = t.ranks[getRankIndex(player.level, t.ranks.length)];

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setNameError(t.forms.errorTitleRequired);
      return;
    }
    setNameError('');
    onUpdateProfile({
      name: cleanName,
      bio: bio.trim(),
      avatarId,
      dailyGoal: Math.max(1, Math.min(20, Math.round(dailyGoal))),
    });
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportBackup(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--gl-text)]">
          {t.profile.title}
        </h1>
        <p className="mt-1 text-sm text-[var(--gl-text-secondary)]">{t.profile.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Player Identity Card */}
        <section className="lg:col-span-7 gl-panel rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-4 pb-5 border-b gl-divider">
            <AvatarImg avatarId={avatarId} playerName={name || player.name} lang={lang} size="lg" />
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-[var(--gl-text)] truncate">
                {name.trim() || player.name}
              </h2>
              <p className="text-xs text-[var(--gl-text-secondary)] mt-0.5 font-data">
                {t.vitals.level} {formatNumber(player.level, lang)} ·{' '}
                <span className="font-sans">{rankTitle}</span> ·{' '}
                {formatNumber(player.totalXp, lang)} {t.vitals.xp}
              </p>
              <p className="text-xs text-[var(--gl-text-muted)] mt-1">
                {t.profile.offlineBadge}
              </p>
            </div>
          </div>

          <form onSubmit={handleSave} noValidate className="space-y-5">
            <div>
              <p className="text-xs font-medium text-[var(--gl-text-secondary)] mb-2.5">
                {t.profile.avatarLabel}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {AVATAR_OPTIONS.map((opt) => {
                  const selected = avatarId === opt.id;
                  const label = lang === 'fa' ? opt.nameFa : opt.nameEn;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAvatarId(opt.id)}
                      aria-pressed={selected}
                      className="p-2.5 rounded-xl border text-center transition-colors flex flex-col items-center gap-2 cursor-pointer"
                      style={{
                        borderColor: selected ? 'var(--gl-accent)' : 'var(--gl-border)',
                        backgroundColor: selected
                          ? 'var(--gl-accent-soft)'
                          : 'var(--gl-surface-muted)',
                      }}
                    >
                      <AvatarImg
                        avatarId={opt.id}
                        playerName={label}
                        lang={lang}
                        size="md"
                      />
                      <span className="text-xs font-medium text-[var(--gl-text)] whitespace-nowrap">
                        {label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="profile-name-input"
                  className="block text-xs font-medium text-[var(--gl-text-secondary)] mb-1.5"
                >
                  {t.profile.displayName}
                </label>
                <input
                  id="profile-name-input"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (nameError) setNameError('');
                  }}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl text-sm gl-input"
                />
                {nameError && (
                  <p role="alert" className="mt-1 text-xs text-[var(--gl-hp)]">
                    {nameError}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="profile-goal-input"
                  className="block text-xs font-medium text-[var(--gl-text-secondary)] mb-1.5"
                >
                  {t.profile.dailyGoalLabel}
                </label>
                <input
                  id="profile-goal-input"
                  type="number"
                  min={1}
                  max={20}
                  value={dailyGoal}
                  onChange={(e) => setDailyGoal(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-data gl-input"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="profile-bio-input"
                className="block text-xs font-medium text-[var(--gl-text-secondary)] mb-1.5"
              >
                {t.profile.bioLabel}
              </label>
              <input
                id="profile-bio-input"
                type="text"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder={t.profile.bioPlaceholder}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl text-sm gl-input"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--gl-accent)',
                  color: 'var(--gl-accent-ink)',
                }}
              >
                {t.profile.saveProfile}
              </button>
            </div>
          </form>
        </section>

        {/* Appearance, Language, Vitals & Local Backup Column */}
        <div className="lg:col-span-5 space-y-6">
          {/* Language Switcher */}
          <section className="gl-panel rounded-2xl p-5 space-y-3.5">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-[var(--gl-accent)]" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-[var(--gl-text)]">
                {t.profile.languageSection}
              </h2>
            </div>
            <p className="text-xs text-[var(--gl-text-secondary)]">{t.profile.languageDesc}</p>
            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  ['en', 'English', 'LTR'],
                  ['fa', 'فارسی', 'RTL'],
                ] as const
              ).map(([code, label, dirLabel]) => {
                const active = lang === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onSetLanguage(code)}
                    aria-pressed={active}
                    className="min-h-[46px] px-4 py-2.5 rounded-xl border text-start flex items-center justify-between transition-colors cursor-pointer"
                    style={{
                      borderColor: active ? 'var(--gl-accent)' : 'var(--gl-border)',
                      backgroundColor: active
                        ? 'var(--gl-accent-soft)'
                        : 'var(--gl-surface-muted)',
                    }}
                  >
                    <span className="text-sm font-semibold text-[var(--gl-text)]">{label}</span>
                    <span className="text-[11px] font-data text-[var(--gl-text-muted)]">
                      {dirLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4-Theme Selector */}
          <section className="gl-panel rounded-2xl p-5 space-y-3.5">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--gl-accent)]" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-[var(--gl-text)]">
                {t.profile.themeSection}
              </h2>
            </div>
            <p className="text-xs text-[var(--gl-text-secondary)]">{t.profile.themeDesc}</p>

            <div className="grid grid-cols-2 gap-3">
              {THEME_OPTIONS.map((opt) => {
                const active = theme === opt.id;
                const copy = t.themes[opt.id];
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSetTheme(opt.id)}
                    aria-pressed={active}
                    className="p-3 rounded-xl border text-start transition-colors space-y-2.5 cursor-pointer"
                    style={{
                      borderColor: active ? 'var(--gl-accent)' : 'var(--gl-border)',
                      backgroundColor: active
                        ? 'var(--gl-accent-soft)'
                        : 'var(--gl-surface-muted)',
                    }}
                  >
                    {/* Visual Mini Swatch */}
                    <div
                      className="h-11 rounded-lg p-2 flex items-center justify-between border"
                      style={{
                        background: opt.canvasPreview,
                        borderColor: opt.borderPreview,
                      }}
                    >
                      <div
                        className="w-10 h-5 rounded-md border"
                        style={{
                          backgroundColor: opt.surfacePreview,
                          borderColor: opt.borderPreview,
                        }}
                      />
                      <div
                        className="w-4 h-4 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: opt.accentPreview }}
                      >
                        {active && <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />}
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-[var(--gl-text)]">{copy.name}</p>
                      <p className="text-[11px] text-[var(--gl-text-muted)] leading-snug mt-0.5">
                        {copy.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Vitals & Day Controls */}
          <section className="gl-panel rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-[var(--gl-text)]">
              {t.profile.vitalsSection}
            </h2>
            <p className="text-xs text-[var(--gl-text-secondary)]">{t.profile.vitalsDesc}</p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={onRest}
                className="min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-medium border border-[var(--gl-border)] text-[var(--gl-text)] hover:bg-[var(--gl-surface-hover)] cursor-pointer"
              >
                {t.actions.rest}
              </button>
              <button
                type="button"
                onClick={onStartFreshDay}
                className="min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-medium border border-[var(--gl-border)] text-[var(--gl-text)] hover:bg-[var(--gl-surface-hover)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                {t.actions.startNewDay}
              </button>
            </div>
          </section>

          {/* Local Device Data Backup */}
          <section className="gl-panel rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-[var(--gl-accent)]" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-[var(--gl-text)]">
                {t.profile.dataSection}
              </h2>
            </div>
            <p className="text-xs text-[var(--gl-text-secondary)] leading-relaxed">
              {t.profile.dataDesc}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={onExportBackup}
                className="min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-medium border border-[var(--gl-border)] text-[var(--gl-text)] hover:bg-[var(--gl-surface-hover)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                {t.actions.exportData}
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-medium border border-[var(--gl-border)] text-[var(--gl-text)] hover:bg-[var(--gl-surface-hover)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                {t.actions.importData}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleFileChange}
                className="hidden"
                aria-label={t.actions.importData}
              />

              <button
                type="button"
                onClick={onRequestReset}
                className="min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-medium border border-[var(--gl-hp)]/35 text-[var(--gl-hp)] hover:bg-[var(--gl-hp-soft)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                {t.actions.resetData}
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
