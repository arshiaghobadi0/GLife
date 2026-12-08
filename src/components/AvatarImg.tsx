import { useState } from 'react';
import { AVATAR_OPTIONS } from '../data/seedData';
import { Language } from '../types/glife';

interface AvatarImgProps {
  avatarId: string;
  playerName: string;
  lang: Language;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function AvatarImg({
  avatarId,
  playerName,
  lang,
  size = 'md',
  className = '',
}: AvatarImgProps) {
  const [failed, setFailed] = useState(false);
  const avatar = AVATAR_OPTIONS.find((a) => a.id === avatarId) ?? AVATAR_OPTIONS[0];

  const sizeClass =
    size === 'sm'
      ? 'w-9 h-9 text-xs'
      : size === 'lg'
        ? 'w-16 h-16 text-lg'
        : 'w-11 h-11 text-sm';

  const initials = (playerName.trim().slice(0, 2) || 'GL').toUpperCase();
  const label = lang === 'fa' ? avatar.nameFa : avatar.nameEn;

  if (failed) {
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
      src={avatar.src}
      alt={altText}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${sizeClass} rounded-xl object-cover shrink-0 border border-[var(--gl-border)] ${className}`}
    />
  );
}
