import { useEffect } from 'react';

interface LiquidGlassBackdropProps {
  active: boolean;
}

/**
 * Renders the luminous caustic light field, SVG optical glass filter, and
 * pointer-reactive specular coordinates used exclusively by the Liquid Glass theme.
 * Inspired by physical liquid-glass shader optics (refraction, chromatic edge sheen,
 * and Fresnel rim lighting) adapted for Web & Tauri WebView performance.
 */
export function LiquidGlassBackdrop({ active }: LiquidGlassBackdropProps) {
  useEffect(() => {
    if (!active) {
      document.documentElement.style.removeProperty('--gl-pointer-x');
      document.documentElement.style.removeProperty('--gl-pointer-y');
      return;
    }

    let rafId: number | null = null;
    let targetX = 50;
    let targetY = 30;

    const commit = () => {
      rafId = null;
      document.documentElement.style.setProperty('--gl-pointer-x', `${targetX.toFixed(1)}%`);
      document.documentElement.style.setProperty('--gl-pointer-y', `${targetY.toFixed(1)}%`);
    };

    const handlePointerMove = (event: PointerEvent) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      targetX = Math.max(0, Math.min(100, (event.clientX / w) * 100));
      targetY = Math.max(0, Math.min(100, (event.clientY / h) * 100));
      if (rafId === null) {
        rafId = window.requestAnimationFrame(commit);
      }
    };

    commit();
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [active]);

  if (!active) {
    return null;
  }

  return (
    <div className="gl-liquid-stage" aria-hidden="true">
      {/* SVG optical displacement filter for fluid caustic warping */}
      <svg className="gl-liquid-svg-defs" width="0" height="0" focusable="false">
        <defs>
          <filter id="gl-liquid-caustic" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.009 0.014"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feGaussianBlur in="noise" stdDeviation="6" result="softNoise" />
            <feDisplacementMap
              in="SourceGraphic"
              in2="softNoise"
              scale="38"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Refracted ambient caustic orbs that shine cleanly through frosted glass panels */}
      <div className="gl-liquid-orb gl-liquid-orb-emerald" />
      <div className="gl-liquid-orb gl-liquid-orb-cyan" />
      <div className="gl-liquid-orb gl-liquid-orb-indigo" />
      <div className="gl-liquid-orb gl-liquid-orb-amber" />
      <div className="gl-liquid-caustic-ribbon" />
      <div className="gl-liquid-grid" />
    </div>
  );
}
