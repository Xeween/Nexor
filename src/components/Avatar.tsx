import React, { useEffect, useState } from 'react';
import { ANIMATED_AVATAR_PRESETS, type UserPresence } from '../types';
import { getInitials, pickColorForId } from '../utils/formatting';
import { AvatarFrame } from './AvatarFrame';

interface AvatarProps {
  name: string;
  src?: string;
  idForColor?: string;
  animatedPreset?: string;
  decoration?: string;
  shape?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
  status?: UserPresence;
  rounded?: 'full' | 'xl' | '2xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-16 w-16 text-lg',
  '2xl': 'h-20 w-20 text-2xl',
  '3xl': 'h-28 w-28 text-3xl',
};

const STATUS_DOT: Record<UserPresence, string> = {
  online: 'bg-emerald-500',
  idle: 'bg-amber-500',
  dnd: 'bg-rose-500',
  offline: 'bg-slate-400 dark:bg-slate-500',
};

export const Avatar = React.memo(function Avatar({
  name,
  src,
  idForColor,
  animatedPreset,
  decoration = 'none',
  shape = 'circle',
  size = 'md',
  status,
  rounded = 'full',
  className = '',
}: AvatarProps) {
  const [imgError, setImgError] = useState(false);

  // Reset image error state whenever src changes (e.g., after uploading a new GIF avatar)
  useEffect(() => {
    setImgError(false);
  }, [src]);

  const preset = ANIMATED_AVATAR_PRESETS.find((p) => p.id === animatedPreset);
  const fallbackBg = pickColorForId(idForColor || name);

  let radiusClass =
    rounded === 'full' ? 'rounded-full' : rounded === '2xl' ? 'rounded-2xl' : 'rounded-xl';
  if (shape === 'squircle') {
    radiusClass = 'rounded-[28%]';
  } else if (shape === 'hexagon') {
    radiusClass = 'avatar-hexagon';
  }

  const showFrame = rounded === 'full' && decoration && decoration !== 'none';
  const statusSize =
    size === '3xl' ? 'h-5 w-5 border-[3px]' : size === '2xl' || size === 'xl' ? 'h-3.5 w-3.5 border-2' : 'h-3 w-3 border-2';

  return (
    <div className={`relative shrink-0 ${SIZE_CLASSES[size]} ${className}`}>
      {showFrame ? <AvatarFrame decoration={decoration} shape={shape} /> : null}
      {src && !imgError ? (
        <img
          src={src}
          alt={name}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className={`relative z-[2] h-full w-full object-cover ${radiusClass}`}
        />
      ) : (
        <div
          style={preset ? { backgroundImage: preset.bg } : { backgroundColor: fallbackBg }}
          className={`relative z-[2] flex h-full w-full items-center justify-center font-display font-bold text-white select-none ${
            preset ? 'animated-avatar-bg' : ''
          } ${radiusClass}`}
        >
          {getInitials(name)}
        </div>
      )}
      {status ? (
        <span
          aria-label={status}
          className={`absolute -right-0.5 -bottom-0.5 z-10 rounded-full border-[#F4F6F9] dark:border-[#100B21] ${statusSize} ${STATUS_DOT[status]}`}
        />
      ) : null}
    </div>
  );
});
