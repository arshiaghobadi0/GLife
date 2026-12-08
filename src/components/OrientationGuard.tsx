import { useEffect } from 'react';
import { Smartphone, Tablet } from 'lucide-react';
import { TRANSLATIONS } from '../data/i18n';
import { Language } from '../types/glife';

interface OrientationGuardProps {
  lang: Language;
}

export function OrientationGuard({ lang }: OrientationGuardProps) {
  const t = TRANSLATIONS[lang];

  // Best-effort Screen Orientation API lock where supported (e.g. installed PWA / fullscreen)
  useEffect(() => {
    const orientationApi = window.screen?.orientation as
      | (ScreenOrientation & { lock?: (orientation: string) => Promise<void> })
      | undefined;

    if (!orientationApi || typeof orientationApi.lock !== 'function') return;

    const shortest = Math.min(window.screen.width, window.screen.height);
    const longest = Math.max(window.screen.width, window.screen.height);
    const isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;

    if (!isCoarsePointer) return;

    if (shortest < 600) {
      orientationApi.lock('portrait-primary').catch(() => {});
    } else if (shortest >= 600 && longest <= 1366) {
      orientationApi.lock('landscape-primary').catch(() => {});
    }
  }, []);

  return (
    <>
      {/* Mobile Landscape Guard — enforces Portrait on mobile */}
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="gl-mobile-orientation-title"
        className="gl-orientation-mobile-landscape fixed inset-0 z-[100] items-center justify-center p-6 text-center"
        style={{
          backgroundColor: 'var(--gl-canvas)',
          backgroundImage: 'var(--gl-canvas-gradient)',
        }}
      >
        <div className="gl-panel rounded-3xl p-7 max-w-sm w-full flex flex-col items-center gap-4">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-[var(--gl-accent-soft)] text-[var(--gl-accent)]">
            <Smartphone className="w-7 h-7" aria-hidden="true" />
          </div>
          <h2
            id="gl-mobile-orientation-title"
            className="text-lg font-bold text-[var(--gl-text)]"
          >
            {t.orientation.mobilePortraitTitle}
          </h2>
          <p className="text-sm text-[var(--gl-text-secondary)] leading-relaxed">
            {t.orientation.mobilePortraitDesc}
          </p>
        </div>
      </div>

      {/* Tablet Portrait Guard — enforces Landscape on tablet */}
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="gl-tablet-orientation-title"
        className="gl-orientation-tablet-portrait fixed inset-0 z-[100] items-center justify-center p-8 text-center"
        style={{
          backgroundColor: 'var(--gl-canvas)',
          backgroundImage: 'var(--gl-canvas-gradient)',
        }}
      >
        <div className="gl-panel rounded-3xl p-8 max-w-md w-full flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center bg-[var(--gl-accent-soft)] text-[var(--gl-accent)]">
            <Tablet className="w-8 h-8 rotate-90" aria-hidden="true" />
          </div>
          <h2
            id="gl-tablet-orientation-title"
            className="text-xl font-bold text-[var(--gl-text)]"
          >
            {t.orientation.tabletLandscapeTitle}
          </h2>
          <p className="text-sm text-[var(--gl-text-secondary)] leading-relaxed">
            {t.orientation.tabletLandscapeDesc}
          </p>
        </div>
      </div>
    </>
  );
}
