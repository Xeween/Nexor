import { Crown, Sparkles, X } from 'lucide-react';
import { CUSTOM_BADGE_COLORS, type CustomAchievementBadge } from '../types';

export function getCustomBadgeStyle(colorId: string) {
  return (
    CUSTOM_BADGE_COLORS.find((c) => c.id === colorId) || CUSTOM_BADGE_COLORS[0]
  );
}

export function RoleTitlePill({
  title,
  isCeo,
  accent,
  size = 'sm',
  onDark = false,
}: {
  title?: string;
  isCeo?: boolean;
  accent?: string;
  size?: 'xs' | 'sm' | 'md';
  onDark?: boolean;
}) {
  if (!title) return null;
  const padCls =
    size === 'xs'
      ? 'px-1.5 py-0.5 text-[9.5px] gap-1'
      : size === 'md'
        ? 'px-2.5 py-1 text-[11px] gap-1.5'
        : 'px-2 py-0.5 text-[10px] gap-1';

  if (isCeo) {
    return (
      <span
        className={`inline-flex shrink-0 items-center rounded-md border border-amber-300/60 bg-gradient-to-r from-amber-500/30 to-yellow-400/20 font-mono font-extrabold tracking-wide text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.35)] ${padCls}`}
      >
        <Crown className={size === 'xs' ? 'h-2.5 w-2.5 text-amber-300' : 'h-3 w-3 text-amber-300'} />
        <span>{title}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-md border font-mono font-bold tracking-wide ${
        onDark ? 'text-white/95' : 'text-slate-900 dark:text-white/95'
      } ${padCls}`}
      style={
        accent
          ? { borderColor: `${accent}66`, backgroundColor: `${accent}24` }
          : { borderColor: 'rgba(167, 139, 250, 0.45)', backgroundColor: 'rgba(139, 92, 246, 0.2)' }
      }
    >
      <Sparkles
        className={size === 'xs' ? 'h-2.5 w-2.5 shrink-0' : 'h-3 w-3 shrink-0'}
        style={{ color: accent || '#C4B5FD' }}
      />
      <span>{title}</span>
    </span>
  );
}

const ON_DARK_TEXT_MAP: Record<string, string> = {
  violet: 'text-purple-200',
  amber: 'text-amber-200',
  rose: 'text-rose-200',
  emerald: 'text-emerald-200',
  sky: 'text-sky-200',
  pink: 'text-pink-200',
  cyan: 'text-cyan-200',
  indigo: 'text-indigo-200',
};

export function CustomBadgePill({
  badge,
  size = 'sm',
  onDark = false,
  onRemove,
}: {
  badge: CustomAchievementBadge;
  size?: 'xs' | 'sm' | 'md';
  onDark?: boolean;
  onRemove?: () => void;
}) {
  const st = getCustomBadgeStyle(badge.color);
  const textCls = onDark ? ON_DARK_TEXT_MAP[st.id] || 'text-purple-200' : st.text;
  const padCls =
    size === 'xs'
      ? 'px-1.5 py-0.5 text-[10px] gap-1'
      : size === 'md'
        ? 'px-2.5 py-1 text-xs gap-1.5'
        : 'px-2 py-0.5 text-[11px] gap-1';

  return (
    <span
      title={badge.label}
      className={`inline-flex items-center rounded-lg border font-semibold whitespace-nowrap ${st.bg} ${st.border} ${textCls} ${st.glow} ${padCls}`}
    >
      <span className={size === 'xs' ? 'text-[11px] leading-none' : 'text-xs leading-none'}>
        {badge.icon}
      </span>
      <span>{badge.label}</span>
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`${badge.label} olib tashlash`}
          className="ml-0.5 rounded-full p-0.5 opacity-75 transition-opacity hover:bg-black/25 hover:opacity-100"
        >
          <X className="h-3 w-3" />
        </button>
      ) : null}
    </span>
  );
}
