import { useState } from 'react';
import { AVATAR_OPTIONS } from '../data/seedData';
import { Language } from '../types/glife';

interface AvatarImgProps {
  avatarId: string;
  customAvatarSrc?: string;
  playerName: string;
  lang: Language;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function AvatarImg({
  avatarId,
  customAvatarSrc,
  playerName,
  lang,
  size = 'md',
  className = '',
}: AvatarImgProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const avatar = AVATAR_OPTIONS.find((a) => a.id === avatarId) ?? AVATAR_OPTIONS[0];
  const isCustom = avatarId === 'custom' && Boolean(customAvatarSrc);
  const activeSrc = isCustom && customAvatarSrc ? customAvatarSrc : avatar.src;

  const sizeClass =
    size === 'sm'
      ? 'w-9 h-9 text-xs'
      : size === 'lg'
        ? 'w-16 h-16 text-lg'
        : 'w-11 h-11 text-sm';

  const initials = (playerName.trim().slice(0, 2) || 'GL').toUpperCase();
  const label = isCustom
    ? lang === 'fa'
      ? 'عکس دلخواه'
      : 'Custom Photo'
    : lang === 'fa'
      ? avatar.nameFa
      : avatar.nameEn;

  if (failedSrc === activeSrc) {
    return (
      <div
        className={`${sizeClass} rounded-xl flex items-center justify-center font-display font-bold shrink-0 select-none ${className}`}
        style={{
          backgroundColor: avatar.accent,
          color: '#ffffff',
        }}
        aria-label={label}
      >
        {initials}
      </div>
    );
  }

  const altText =
    playerName.trim().toLowerCase() === label.trim().toLowerCase()
      ? label
      : `${playerName} — ${label}`;

  return (
    <img
      src={activeSrc}
      alt={altText}
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(activeSrc)}
      className={`${sizeClass} rounded-xl object-cover shrink-0 border border-[var(--gl-border)] ${className}`}
    />
  );
}
