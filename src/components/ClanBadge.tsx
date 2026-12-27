import React from 'react';

export interface ClanBadgeMeta {
  id: string;
  label: string;
  defaultTag: string;
  glow: string;
}

export const CLAN_BADGES: ClanBadgeMeta[] = [
  { id: 'void', label: 'Qora tuynuk', defaultTag: 'unlimited', glow: 'drop-shadow-[0_0_6px_rgba(168,85,247,0.85)]' },
  { id: 'geass', label: 'Geass', defaultTag: 'ruler', glow: 'drop-shadow-[0_0_6px_rgba(232,121,249,0.85)]' },
  { id: 'shuriken', label: 'Shuriken', defaultTag: 'vortex', glow: 'drop-shadow-[0_0_6px_rgba(192,132,252,0.85)]' },
  { id: 'sharingan', label: 'Sharingan', defaultTag: 'sasuke', glow: 'drop-shadow-[0_0_6px_rgba(244,63,94,0.9)]' },
  { id: 'flame', label: 'Oltin olov', defaultTag: 'blaze', glow: 'drop-shadow-[0_0_6px_rgba(251,191,36,0.9)]' },
  { id: 'kanji', label: 'Ikki (弐)', defaultTag: 'master', glow: 'drop-shadow-[0_0_6px_rgba(56,189,248,0.8)]' },
  { id: 'eclipse', label: 'Qora oy', defaultTag: 'eclipse', glow: 'drop-shadow-[0_0_6px_rgba(225,29,72,0.85)]' },
  { id: 'moon_cat', label: 'Oy mushugi', defaultTag: 'moon', glow: 'drop-shadow-[0_0_6px_rgba(244,114,182,0.85)]' },
  { id: 'demon', label: 'Qizil nishon', defaultTag: 'phantom', glow: 'drop-shadow-[0_0_6px_rgba(251,113,133,0.85)]' },
  { id: 'brand', label: 'Tamg‘a', defaultTag: 'berserk', glow: 'drop-shadow-[0_0_6px_rgba(239,68,68,0.9)]' },
  { id: 'bolt', label: 'Chaqmoq', defaultTag: 'flash', glow: 'drop-shadow-[0_0_6px_rgba(250,204,21,0.9)]' },
  { id: 'sword', label: 'Olmos qilich', defaultTag: 'craft', glow: 'drop-shadow-[0_0_6px_rgba(34,211,238,0.9)]' },
  { id: 'wings', label: 'Yulduz qanoti', defaultTag: 'angel', glow: 'drop-shadow-[0_0_6px_rgba(249,168,212,0.9)]' },
  { id: 'torii', label: 'Torii', defaultTag: 'tokyo', glow: 'drop-shadow-[0_0_6px_rgba(236,72,153,0.85)]' },
  { id: 'ceo', label: 'Founder CEO', defaultTag: 'CEO', glow: 'drop-shadow-[0_0_8px_rgba(250,204,21,0.95)]' },
];

export function ClanBadge({
  badgeId,
  badgeTag,
  size = 'sm',
  showLabel = false,
  className = '',
}: {
  badgeId?: string;
  badgeTag?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}) {
  if (!badgeId || badgeId === 'none') return null;
  const meta = CLAN_BADGES.find((b) => b.id === badgeId);
  if (!meta) return null;

  const dim =
    size === 'xs'
      ? 'h-3.5 w-3.5'
      : size === 'sm'
        ? 'h-4 w-4'
        : size === 'md'
          ? 'h-6 w-6'
          : 'h-9 w-9';

  const title = badgeTag ? `${meta.label} · ${badgeTag}` : meta.label;

  return (
    <span
      title={title}
      className={`inline-flex shrink-0 items-center gap-1 align-middle ${className}`}
    >
      <span className={`inline-flex items-center justify-center ${dim} ${meta.glow}`}>
        <BadgeSvg id={meta.id} />
      </span>
      {showLabel ? (
        <span className="font-mono text-[10.5px] font-semibold tracking-wide text-purple-200">
          {badgeTag || meta.defaultTag}
        </span>
      ) : null}
    </span>
  );
}

function BadgeSvg({ id }: { id: string }) {
  switch (id) {
    case 'void':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full">
          <defs>
            <radialGradient id="b_void" cx="50%" cy="50%" r="50%">
              <stop offset="35%" stopColor="#05030A" />
              <stop offset="68%" stopColor="#7C3AED" />
              <stop offset="100%" stopColor="#E879F9" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="16" cy="16" r="14" fill="url(#b_void)" />
          <ellipse cx="16" cy="16" rx="12" ry="5" fill="none" stroke="#D8B4FE" strokeWidth="1.4" transform="rotate(-24 16 16)" />
          <circle cx="16" cy="16" r="6.2" fill="#04020A" stroke="#A855F7" strokeWidth="1.2" />
        </svg>
      );
    case 'geass':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full">
          <path d="M3 10l9 7-1 8 5 4 5-4-1-8 9-7-10 4-3-4-3 4z" fill="#EC4899" />
          <path d="M6 12l7 5 3 9 3-9 7-5-8 4-2-2-2 2z" fill="#F0ABFC" />
        </svg>
      );
    case 'shuriken':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full">
          <path d="M16 4c5 0 7 4 5 8-3-3-7-2-8 2-1-4-6-6-9-2 1-5 7-8 12-8z" fill="#C084FC" />
          <path d="M26 20c-2 5-6 6-9 2 4-1 5-5 2-8 4 1 8-2 6-7 4 3 4 9 1 13z" fill="#A855F7" />
          <path d="M6 21c-2-5 1-9 6-8-2 3-1 7 3 8-3 2-3 7 2 8-5 1-9-3-11-8z" fill="#D946EF" />
          <circle cx="16" cy="16" r="3.4" fill="#1E0B36" stroke="#F0ABFC" strokeWidth="1.2" />
        </svg>
      );
    case 'sharingan':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full">
          <polygon points="16,3 27,23 5,23" fill="none" stroke="#F43F5E" strokeWidth="2.4" />
          <polygon points="16,29 5,9 27,9" fill="none" stroke="#FB7185" strokeWidth="2.4" />
          <circle cx="16" cy="16" r="5" fill="#9F1239" stroke="#FDA4AF" strokeWidth="1.4" />
          <circle cx="16" cy="16" r="2" fill="#09040D" />
        </svg>
      );
    case 'flame':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full">
          <path d="M16 3c1 6 7 8 7 15a7 7 0 11-14 0c0-3 2-6 3-7 0 3 2 4 3 3-1-4 0-8 1-11z" fill="#F59E0B" />
          <path d="M16 11c1 3 4 5 4 9a4 4 0 11-8 0c0-2 1-4 2-5 0 2 1 2 2 1z" fill="#FEF08A" />
        </svg>
      );
    case 'kanji':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full">
          <defs>
            <linearGradient id="b_kanji" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="50%" stopColor="#FB7185" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
          </defs>
          <path d="M6 10h20M8 17h10M18 10v14c0 2 3 3 6 1M7 24h12" stroke="url(#b_kanji)" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'eclipse':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full">
          <circle cx="16" cy="16" r="11" fill="#991B1B" />
          <circle cx="16" cy="12.5" r="8.2" fill="#09040F" />
          <circle cx="16" cy="16" r="11" fill="none" stroke="#FB7185" strokeWidth="1" opacity="0.8" />
        </svg>
      );
    case 'moon_cat':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full">
          <path d="M22 6a12 12 0 100 20 9 9 0 110-20z" fill="#F472B6" />
          <path d="M13 15l1-4 3 2 3-2 1 4a4.5 4.5 0 01-8 0z" fill="#7E22CE" />
          <circle cx="15.5" cy="15.5" r="0.9" fill="#FEF08A" />
          <circle cx="18.5" cy="15.5" r="0.9" fill="#FEF08A" />
          <path d="M16.3 13.4a1 1 0 111.4 0" stroke="#FDE047" strokeWidth="0.9" fill="none" />
        </svg>
      );
    case 'demon':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full">
          <path d="M5 12c2-4 5-6 6-7-1 4 1 7 5 8 4-1 6-4 5-8 1 1 4 3 6 7-1 7-4 13-11 16C9 25 6 19 5 12z" fill="#E11D48" />
          <path d="M11 16l5 6 5-6-5 2z" fill="#FDA4AF" />
        </svg>
      );
    case 'brand':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full">
          <path d="M16 3v26M16 4l6 6-6 6-6-6 6-6zm0 12l7 6-7 7-7-7 7-6z" fill="none" stroke="#EF4444" strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      );
    case 'bolt':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full">
          <path d="M19 2L7 18h8l-3 12 13-17h-8z" fill="#FACC15" stroke="#F59E0B" strokeWidth="1" strokeLinejoin="round" />
        </svg>
      );
    case 'sword':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full">
          <path d="M24 4l4 4-12 12-4-4L24 4z" fill="#22D3EE" />
          <path d="M22 6l4 4-10 10-4-4z" fill="#A5F3FC" />
          <path d="M8 16l8 8M7 25l4-4" stroke="#38BDF8" strokeWidth="3" strokeLinecap="square" />
          <rect x="4" y="24" width="4" height="4" fill="#6366F1" />
        </svg>
      );
    case 'wings':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full">
          <path d="M3 12c4-1 8 1 11 5l-9 3c-2-2-2-5-2-8zm26 0c-4-1-8 1-11 5l9 3c2-2 2-5 2-8z" fill="#FDE4F2" />
          <polygon points="16,10 19,17 26,17 20,21 22,27 16,23 10,27 12,21 6,17 13,17" fill="#F472B6" />
        </svg>
      );
    case 'torii':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full">
          <path d="M4 9c6-2 18-2 24 0l-1 3c-6-1-16-1-22 0z" fill="#EC4899" />
          <rect x="7" y="14" width="18" height="2.4" fill="#F472B6" />
          <rect x="10" y="11" width="2.6" height="17" fill="#EC4899" />
          <rect x="19.4" y="11" width="2.6" height="17" fill="#EC4899" />
        </svg>
      );
    case 'ceo':
      return (
        <svg viewBox="0 0 32 32" className="h-full w-full">
          <defs>
            <linearGradient id="b_ceo_gold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>
          <path d="M4 22L2.5 9.5l7.5 5L16 5l6 9.5 7.5-5L28 22H4z" fill="url(#b_ceo_gold)" stroke="#FEF9C3" strokeWidth="1" strokeLinejoin="round" />
          <rect x="4" y="24" width="24" height="3.2" rx="1.6" fill="url(#b_ceo_gold)" />
          <circle cx="16" cy="17.5" r="2" fill="#FFFBEB" />
          <circle cx="9.5" cy="19" r="1.3" fill="#EF4444" />
          <circle cx="22.5" cy="19" r="1.3" fill="#38BDF8" />
        </svg>
      );
    default:
      return null;
  }
}
