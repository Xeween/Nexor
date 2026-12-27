import React, { useId } from 'react';

interface AvatarFrameProps {
  decoration: string;
  shape?: string;
}

/**
 * 21 handcrafted animated SVG avatar frames inspired by Discord Nitro, Steam & dark anime aesthetics.
 * Uses React.useId() so multiple users wearing the same frame never collide on SVG <defs> IDs.
 */
export const AvatarFrame = React.memo(function AvatarFrame({
  decoration,
  shape = 'circle',
}: AvatarFrameProps) {
  const uid = useId().replace(/:/g, '');
  if (!decoration || decoration === 'none') return null;

  const rx = shape === 'squircle' ? '26' : '50';
  const g = (name: string) => `af-${name}-${uid}`;

  switch (decoration) {
    case 'cosmic':
      return (
        <svg viewBox="0 0 120 120" className="pointer-events-none absolute -inset-[16%] z-[5] h-[132%] w-[132%] overflow-visible">
          <defs>
            <linearGradient id={g('cosmic')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="50%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
          </defs>
          <g className="origin-center will-change-transform animate-[spin_9s_linear_infinite]">
            <circle cx="60" cy="60" r="50" fill="none" stroke={`url(#${g('cosmic')})`} strokeWidth="4" strokeDasharray="78 24 38 18" strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 6px #8B5CF6)' }} />
            <circle cx="60" cy="10" r="3.4" fill="#E0F2FE" />
            <circle cx="106" cy="76" r="2.8" fill="#F9A8D4" />
            <circle cx="18" cy="84" r="2.4" fill="#C4B5FD" />
          </g>
          <circle cx="60" cy="60" r="45" fill="none" stroke={`url(#${g('cosmic')})`} strokeWidth="1.4" opacity="0.6" />
        </svg>
      );

    case 'aurora':
      return (
        <svg viewBox="0 0 120 120" className="pointer-events-none absolute -inset-[15%] z-[5] h-[130%] w-[130%] overflow-visible">
          <defs>
            <linearGradient id={g('aurora')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#34D399" />
              <stop offset="50%" stopColor="#22D3EE" />
              <stop offset="100%" stopColor="#818CF8" />
            </linearGradient>
          </defs>
          <rect x="11" y="11" width="98" height="98" rx={rx} fill="none" stroke={`url(#${g('aurora')})`} strokeWidth="4.2" opacity="0.95" style={{ filter: 'drop-shadow(0 0 7px #22D3EE)' }} />
          <g className="origin-center will-change-transform animate-[spin_12s_linear_infinite]">
            <path d="M22 46 Q60 6 98 46" fill="none" stroke="#6EE7B7" strokeWidth="2.6" strokeLinecap="round" opacity="0.85" />
            <path d="M98 74 Q60 114 22 74" fill="none" stroke="#A5B4FC" strokeWidth="2.6" strokeLinecap="round" opacity="0.85" />
          </g>
        </svg>
      );

    case 'fire':
      return (
        <svg viewBox="0 0 120 120" className="pointer-events-none absolute -inset-[18%] z-[5] h-[136%] w-[136%] overflow-visible">
          <defs>
            <linearGradient id={g('fire')} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#DC2626" />
              <stop offset="55%" stopColor="#F97316" />
              <stop offset="100%" stopColor="#FEF08A" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="60" r="47" fill="none" stroke={`url(#${g('fire')})`} strokeWidth="4.5" style={{ filter: 'drop-shadow(0 0 8px #F97316)' }} />
          <g className="origin-center animate-[pulse_1.8s_ease-in-out_infinite]">
            <path d="M60 2 C54 14, 66 15, 60 24 C50 18, 52 8, 60 2 Z" fill={`url(#${g('fire')})`} />
            <path d="M104 28 C96 34, 102 42, 96 46 C91 40, 96 31, 104 28 Z" fill={`url(#${g('fire')})`} />
            <path d="M16 28 C24 34, 18 42, 24 46 C29 40, 24 31, 16 28 Z" fill={`url(#${g('fire')})`} />
            <path d="M22 94 C28 84, 34 88, 30 98 C25 100, 20 98, 22 94 Z" fill="#FB923C" />
            <path d="M98 94 C92 84, 86 88, 90 98 C95 100, 100 98, 98 94 Z" fill="#FB923C" />
          </g>
        </svg>
      );

    case 'sakura':
      return (
        <svg viewBox="0 0 120 120" className="pointer-events-none absolute -inset-[17%] z-[5] h-[134%] w-[134%] overflow-visible">
          <defs>
            <linearGradient id={g('sakura')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FBCFE8" />
              <stop offset="50%" stopColor="#F472B6" />
              <stop offset="100%" stopColor="#C084FC" />
            </linearGradient>
          </defs>
          <rect x="12" y="12" width="96" height="96" rx={rx} fill="none" stroke={`url(#${g('sakura')})`} strokeWidth="3.8" style={{ filter: 'drop-shadow(0 0 6px #F472B6)' }} />
          {[
            { x: 24, y: 20, s: 1 },
            { x: 96, y: 24, s: 0.9 },
            { x: 20, y: 92, s: 0.85 },
            { x: 94, y: 96, s: 1.05 },
          ].map((b, i) => (
            <g key={i} transform={`translate(${b.x} ${b.y}) scale(${b.s})`}>
              {[0, 72, 144, 216, 288].map((rot) => (
                <ellipse key={rot} cx="0" cy="-6" rx="3.4" ry="5.5" fill={i % 2 === 0 ? '#FCE7F3' : '#F9A8D4'} transform={`rotate(${rot})`} />
              ))}
              <circle cx="0" cy="0" r="2.2" fill="#DB2777" />
            </g>
          ))}
        </svg>
      );

    case 'mooncat':
      return (
        <svg viewBox="0 0 120 120" className="pointer-events-none absolute -inset-[20%] z-[5] h-[140%] w-[140%] overflow-visible">
          <defs>
            <linearGradient id={g('mooncat')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F5D0FE" />
              <stop offset="50%" stopColor="#A855F7" />
              <stop offset="100%" stopColor="#3B0764" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="60" r="46" fill="none" stroke={`url(#${g('mooncat')})`} strokeWidth="3.8" style={{ filter: 'drop-shadow(0 0 8px #C084FC)' }} />
          {/* Cute glowing cat ears on top */}
          <path d="M26 28 L20 6 L42 18 Z" fill="#1E1036" stroke="#E879F9" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M28 24 L25 12 L37 19 Z" fill="#F472B6" opacity="0.85" />
          <path d="M94 28 L100 6 L78 18 Z" fill="#1E1036" stroke="#E879F9" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M92 24 L95 12 L83 19 Z" fill="#F472B6" opacity="0.85" />
          {/* Crescent moon perched at bottom-right */}
          <path d="M92 80 A14 14 0 1 0 105 97 A10 10 0 1 1 92 80 Z" fill="#FEF08A" style={{ filter: 'drop-shadow(0 0 5px #FDE047)' }} />
          {/* Twinkling stars */}
          <circle cx="16" cy="48" r="2.2" fill="#FDE047" className="animate-pulse" />
          <circle cx="106" cy="42" r="2" fill="#E879F9" className="animate-pulse" />
        </svg>
      );

    case 'lightning':
      return (
        <svg viewBox="0 0 120 120" className="pointer-events-none absolute -inset-[19%] z-[5] h-[138%] w-[138%] overflow-visible">
          <defs>
            <linearGradient id={g('bolt')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="45%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#818CF8" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="60" r="46" fill="none" stroke={`url(#${g('bolt')})`} strokeWidth="3.6" strokeDasharray="24 8 44 6" style={{ filter: 'drop-shadow(0 0 8px #38BDF8)' }} />
          <g className="animate-[pulse_1.4s_ease-in-out_infinite]" fill="#FEF08A" style={{ filter: 'drop-shadow(0 0 6px #38BDF8)' }}>
            <polygon points="104,18 90,42 100,42 88,62 112,35 101,35" />
            <polygon points="16,96 30,72 20,72 32,52 8,79 19,79" />
          </g>
          <circle cx="60" cy="11" r="2.6" fill="#E0F2FE" />
        </svg>
      );

    case 'crown':
      return (
        <svg viewBox="0 0 120 120" className="pointer-events-none absolute -inset-[20%] z-[5] h-[140%] w-[140%] overflow-visible">
          <defs>
            <linearGradient id={g('gold')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>
          <rect x="14" y="16" width="92" height="92" rx={rx} fill="none" stroke={`url(#${g('gold')})`} strokeWidth="4.6" style={{ filter: 'drop-shadow(0 0 7px #F59E0B)' }} />
          <g transform="translate(60 12)">
            <path d="M-20 8 L-23 -8 L-9 0 L0 -14 L9 0 L23 -8 L20 8 Z" fill={`url(#${g('gold')})`} stroke="#78350F" strokeWidth="1.2" strokeLinejoin="round" />
            <circle cx="0" cy="-14" r="2.6" fill="#F43F5E" />
            <circle cx="-23" cy="-8" r="2" fill="#38BDF8" />
            <circle cx="23" cy="-8" r="2" fill="#38BDF8" />
            <rect x="-20" y="7" width="40" height="4" rx="2" fill="#FDE047" />
          </g>
        </svg>
      );

    case 'cyber':
      return (
        <svg viewBox="0 0 120 120" className="pointer-events-none absolute -inset-[17%] z-[5] h-[134%] w-[134%] overflow-visible">
          <defs>
            <linearGradient id={g('cyber')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#22D3EE" />
              <stop offset="100%" stopColor="#D946EF" />
            </linearGradient>
          </defs>
          <rect x="13" y="13" width="94" height="94" rx={shape === 'circle' ? '47' : '22'} fill="none" stroke="#22D3EE" strokeWidth="2" strokeDasharray="10 6" opacity="0.85" />
          <g stroke={`url(#${g('cyber')})`} strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" fill="none" style={{ filter: 'drop-shadow(0 0 6px #22D3EE)' }}>
            <path d="M12 32 L12 12 L32 12" />
            <path d="M88 12 L108 12 L108 32" />
            <path d="M108 88 L108 108 L88 108" />
            <path d="M32 108 L12 108 L12 88" />
          </g>
          <circle cx="60" cy="8" r="2.6" fill="#22D3EE" className="animate-pulse" />
          <circle cx="60" cy="112" r="2.6" fill="#E879F9" className="animate-pulse" />
        </svg>
      );

    case 'holo':
      return (
        <svg viewBox="0 0 120 120" className="pointer-events-none absolute -inset-[17%] z-[5] h-[134%] w-[134%] overflow-visible">
          <defs>
            <linearGradient id={g('holo')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#67E8F9" />
              <stop offset="33%" stopColor="#C084FC" />
              <stop offset="66%" stopColor="#FDA4AF" />
              <stop offset="100%" stopColor="#6EE7B7" />
            </linearGradient>
          </defs>
          <g className="origin-center will-change-transform animate-[spin_7s_linear_infinite]">
            <circle cx="60" cy="60" r="49" fill="none" stroke={`url(#${g('holo')})`} strokeWidth="4.5" style={{ filter: 'drop-shadow(0 0 7px #C084FC)' }} />
            <circle cx="60" cy="60" r="54" fill="none" stroke={`url(#${g('holo')})`} strokeWidth="1.4" strokeDasharray="18 14" opacity="0.85" />
          </g>
          <path d="M102 18 L104 24 L110 26 L104 28 L102 34 L100 28 L94 26 L100 24 Z" fill="#FFFFFF" />
          <path d="M18 86 L19.5 90.5 L24 92 L19.5 93.5 L18 98 L16.5 93.5 L12 92 L16.5 90.5 Z" fill="#FFFFFF" />
        </svg>
      );

    case 'frost':
      return (
        <svg viewBox="0 0 120 120" className="pointer-events-none absolute -inset-[18%] z-[5] h-[136%] w-[136%] overflow-visible">
          <defs>
            <linearGradient id={g('frost')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F0F9FF" />
              <stop offset="50%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#6366F1" />
            </linearGradient>
          </defs>
          <rect x="13" y="13" width="94" height="94" rx={rx} fill="none" stroke={`url(#${g('frost')})`} strokeWidth="4" style={{ filter: 'drop-shadow(0 0 7px #38BDF8)' }} />
          {[0, 90, 180, 270].map((rot) => (
            <g key={rot} transform={`rotate(${rot} 60 60)`}>
              <polygon points="60,0 65,12 60,18 55,12" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1" />
            </g>
          ))}
        </svg>
      );

    case 'ember':
      return (
        <svg viewBox="0 0 120 120" className="pointer-events-none absolute -inset-[17%] z-[5] h-[134%] w-[134%] overflow-visible">
          <defs>
            <linearGradient id={g('ember')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#7F1D1D" />
              <stop offset="50%" stopColor="#EF4444" />
              <stop offset="100%" stopColor="#FDE047" />
            </linearGradient>
          </defs>
          <g className="origin-center will-change-transform animate-[spin_5s_linear_infinite]">
            <circle cx="60" cy="60" r="49" fill="none" stroke={`url(#${g('ember')})`} strokeWidth="4.6" strokeDasharray="36 10 18 8" strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 8px #EF4444)' }} />
          </g>
          <circle cx="60" cy="60" r="44" fill="none" stroke="#F97316" strokeWidth="1.5" opacity="0.65" />
        </svg>
      );

    case 'royal':
      return (
        <svg viewBox="0 0 120 120" className="pointer-events-none absolute -inset-[18%] z-[5] h-[136%] w-[136%] overflow-visible">
          <defs>
            <linearGradient id={g('royal')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="50%" stopColor="#9333EA" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <rect x="13" y="13" width="94" height="94" rx={rx} fill="none" stroke={`url(#${g('royal')})`} strokeWidth="5" style={{ filter: 'drop-shadow(0 0 8px #9333EA)' }} />
          <circle cx="60" cy="10" r="4" fill="#FDE047" stroke="#7E22CE" strokeWidth="1.5" />
          <circle cx="60" cy="110" r="3.4" fill="#FDE047" stroke="#7E22CE" strokeWidth="1.2" />
          <circle cx="10" cy="60" r="3.4" fill="#FBBF24" />
          <circle cx="110" cy="60" r="3.4" fill="#FBBF24" />
        </svg>
      );

    case 'shadow':
      return (
        <svg viewBox="0 0 120 120" className="pointer-events-none absolute -inset-[18%] z-[5] h-[136%] w-[136%] overflow-visible">
          <defs>
            <linearGradient id={g('shadow')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#090612" />
              <stop offset="50%" stopColor="#A855F7" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
          </defs>
          <g className="origin-center will-change-transform animate-[spin_6s_linear_infinite]">
            <circle cx="60" cy="60" r="50" fill="none" stroke={`url(#${g('shadow')})`} strokeWidth="6" strokeDasharray="60 18 42 14" style={{ filter: 'drop-shadow(0 0 10px #A855F7)' }} />
          </g>
          <circle cx="60" cy="60" r="46" fill="none" stroke="#090612" strokeWidth="3.5" />
          <circle cx="60" cy="60" r="44" fill="none" stroke="#F0ABFC" strokeWidth="1" opacity="0.85" />
        </svg>
      );

    case 'angel':
      return (
        <svg viewBox="0 0 140 120" className="pointer-events-none absolute -inset-x-[28%] -inset-y-[16%] z-[5] h-[132%] w-[156%] overflow-visible">
          <defs>
            <linearGradient id={g('angel')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="60%" stopColor="#FBCFE8" />
              <stop offset="100%" stopColor="#C4B5FD" />
            </linearGradient>
          </defs>
          <path d="M26 60 C8 40, 2 22, 16 14 C16 28, 22 36, 30 42 C18 38, 8 44, 12 58 C18 54, 24 56, 28 60 Z" fill={`url(#${g('angel')})`} style={{ filter: 'drop-shadow(0 0 6px #F9A8D4)' }} />
          <path d="M114 60 C132 40, 138 22, 124 14 C124 28, 118 36, 110 42 C122 38, 132 44, 128 58 C122 54, 116 56, 112 60 Z" fill={`url(#${g('angel')})`} style={{ filter: 'drop-shadow(0 0 6px #F9A8D4)' }} />
          <ellipse cx="70" cy="9" rx="22" ry="5" fill="none" stroke="#FEF08A" strokeWidth="3" style={{ filter: 'drop-shadow(0 0 6px #FDE047)' }} />
          <circle cx="70" cy="60" r="44" fill="none" stroke={`url(#${g('angel')})`} strokeWidth="2.8" />
        </svg>
      );

    case 'dragon':
      return (
        <svg viewBox="0 0 120 120" className="pointer-events-none absolute -inset-[20%] z-[5] h-[140%] w-[140%] overflow-visible">
          <defs>
            <linearGradient id={g('dragon')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#991B1B" />
              <stop offset="50%" stopColor="#EF4444" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <rect x="14" y="14" width="92" height="92" rx={rx} fill="none" stroke={`url(#${g('dragon')})`} strokeWidth="4.6" style={{ filter: 'drop-shadow(0 0 8px #DC2626)' }} />
          <path d="M26 24 L10 4 L34 16 Z" fill={`url(#${g('dragon')})`} stroke="#FEF08A" strokeWidth="0.8" />
          <path d="M94 24 L110 4 L86 16 Z" fill={`url(#${g('dragon')})`} stroke="#FEF08A" strokeWidth="0.8" />
          <path d="M48 106 L60 118 L72 106 L60 100 Z" fill={`url(#${g('dragon')})`} stroke="#FDE047" strokeWidth="0.9" />
        </svg>
      );

    case 'cursed_chains':
      return (
        <svg viewBox="0 0 120 120" className="pointer-events-none absolute -inset-[20%] z-[5] h-[140%] w-[140%] overflow-visible">
          <defs>
            <linearGradient id={g('chains')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E11D48" />
              <stop offset="50%" stopColor="#4C1D95" />
              <stop offset="100%" stopColor="#F43F5E" />
            </linearGradient>
          </defs>
          {/* Outer spinning rune chain ring */}
          <g className="origin-center will-change-transform animate-[spin_10s_linear_infinite]">
            <circle cx="60" cy="60" r="52" fill="none" stroke={`url(#${g('chains')})`} strokeWidth="3.5" strokeDasharray="10 6" strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 7px #E11D48)' }} />
          </g>
          <circle cx="60" cy="60" r="46" fill="none" stroke="#180828" strokeWidth="4" />
          <circle cx="60" cy="60" r="44" fill="none" stroke="#F43F5E" strokeWidth="1.2" opacity="0.9" />
          {/* Seal diamonds at 4 compass points */}
          {[0, 90, 180, 270].map((rot) => (
            <g key={rot} transform={`rotate(${rot} 60 60)`}>
              <polygon points="60,2 66,10 60,18 54,10" fill="#0F0718" stroke="#FB7185" strokeWidth="1.8" />
              <circle cx="60" cy="10" r="2" fill="#FDA4AF" />
            </g>
          ))}
        </svg>
      );

    case 'kitsune':
      return (
        <svg viewBox="0 0 120 120" className="pointer-events-none absolute -inset-[22%] z-[5] h-[144%] w-[144%] overflow-visible">
          <defs>
            <linearGradient id={g('kitsune')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="55%" stopColor="#F43F5E" />
              <stop offset="100%" stopColor="#9F1239" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="60" r="45" fill="none" stroke={`url(#${g('kitsune')})`} strokeWidth="3.8" style={{ filter: 'drop-shadow(0 0 8px #F43F5E)' }} />
          {/* Tall spirit fox ears */}
          <path d="M24 34 L14 2 L44 20 Z" fill="#FFF1F2" stroke="#E11D48" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M26 28 L20 10 L37 21 Z" fill="#E11D48" />
          <path d="M96 34 L106 2 L76 20 Z" fill="#FFF1F2" stroke="#E11D48" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M94 28 L100 10 L83 21 Z" fill="#E11D48" />
          {/* Floating spirit orbs (hitodama) */}
          <g className="animate-[pulse_2.2s_ease-in-out_infinite]">
            <path d="M12 72 C6 64, 18 58, 16 74 C15 78, 13 76, 12 72 Z" fill="#FB7185" style={{ filter: 'drop-shadow(0 0 6px #F43F5E)' }} />
            <path d="M108 72 C114 64, 102 58, 104 74 C105 78, 107 76, 108 72 Z" fill="#38BDF8" style={{ filter: 'drop-shadow(0 0 6px #38BDF8)' }} />
          </g>
        </svg>
      );

    case 'torii':
      return (
        <svg viewBox="0 0 120 120" className="pointer-events-none absolute -inset-[21%] z-[5] h-[142%] w-[142%] overflow-visible">
          <defs>
            <linearGradient id={g('torii')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#EC4899" />
              <stop offset="50%" stopColor="#F43F5E" />
              <stop offset="100%" stopColor="#8B5CF6" />
            </linearGradient>
          </defs>
          <rect x="14" y="16" width="92" height="92" rx={rx} fill="none" stroke={`url(#${g('torii')})`} strokeWidth="3.6" style={{ filter: 'drop-shadow(0 0 7px #EC4899)' }} />
          {/* Iconic Torii gate crest above avatar */}
          <g transform="translate(60 12)" style={{ filter: 'drop-shadow(0 0 6px #F43F5E)' }}>
            <path d="M-28 -4 Q0 0 28 -4 L26 1 Q0 4 -26 1 Z" fill="#F43F5E" />
            <rect x="-22" y="4" width="44" height="3" rx="1" fill="#EC4899" />
            <rect x="-15" y="1" width="3.5" height="11" fill="#BE123C" />
            <rect x="11.5" y="1" width="3.5" height="11" fill="#BE123C" />
            <rect x="-2" y="1" width="4" height="5" fill="#FDE047" />
          </g>
          {/* Floating petals */}
          <ellipse cx="18" cy="84" rx="4" ry="2.2" transform="rotate(-30 18 84)" fill="#F9A8D4" />
          <ellipse cx="102" cy="40" rx="4" ry="2.2" transform="rotate(35 102 40)" fill="#FBCFE8" />
        </svg>
      );

    case 'lotus':
      return (
        <svg viewBox="0 0 120 120" className="pointer-events-none absolute -inset-[20%] z-[5] h-[140%] w-[140%] overflow-visible">
          <defs>
            <linearGradient id={g('lotus')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#67E8F9" />
              <stop offset="50%" stopColor="#E879F9" />
              <stop offset="100%" stopColor="#F472B6" />
            </linearGradient>
          </defs>
          <g className="origin-center will-change-transform animate-[spin_16s_linear_infinite]" opacity="0.9">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((rot) => (
              <g key={rot} transform={`rotate(${rot} 60 60)`}>
                <path d="M60 4 Q68 14 60 22 Q52 14 60 4 Z" fill="none" stroke={`url(#${g('lotus')})`} strokeWidth="2.2" />
              </g>
            ))}
          </g>
          <circle cx="60" cy="60" r="46" fill="none" stroke={`url(#${g('lotus')})`} strokeWidth="3.2" style={{ filter: 'drop-shadow(0 0 8px #E879F9)' }} />
        </svg>
      );

    case 'shattered':
      return (
        <svg viewBox="0 0 120 120" className="pointer-events-none absolute -inset-[20%] z-[5] h-[140%] w-[140%] overflow-visible">
          <defs>
            <linearGradient id={g('glass')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E0F2FE" />
              <stop offset="50%" stopColor="#C084FC" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="60" r="46" fill="none" stroke={`url(#${g('glass')})`} strokeWidth="2.5" opacity="0.9" />
          {/* Floating prismatic shards */}
          <g fill={`url(#${g('glass')})`} fillOpacity="0.45" stroke="#FFFFFF" strokeWidth="1" style={{ filter: 'drop-shadow(0 0 5px #67E8F9)' }}>
            <polygon points="18,16 32,10 26,28" />
            <polygon points="94,8 110,20 96,26" />
            <polygon points="6,64 16,52 14,76" />
            <polygon points="114,58 104,48 108,74" />
            <polygon points="22,106 38,100 30,114" />
            <polygon points="88,108 104,96 98,114" />
          </g>
        </svg>
      );

    case 'eclipse':
      return (
        <svg viewBox="0 0 120 120" className="pointer-events-none absolute -inset-[20%] z-[5] h-[140%] w-[140%] overflow-visible">
          <defs>
            <radialGradient id={g('corona')} cx="50%" cy="50%" r="55%">
              <stop offset="68%" stopColor="#000000" stopOpacity="0" />
              <stop offset="82%" stopColor="#F97316" stopOpacity="0.95" />
              <stop offset="90%" stopColor="#DC2626" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#7C2D12" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="60" cy="60" r="58" fill={`url(#${g('corona')})`} className="animate-[pulse_3s_ease-in-out_infinite]" />
          <g className="origin-center will-change-transform animate-[spin_14s_linear_infinite]">
            <circle cx="60" cy="60" r="49" fill="none" stroke="#FEF08A" strokeWidth="2.8" strokeDasharray="32 16 14 20" strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 8px #F97316)' }} />
          </g>
          <circle cx="60" cy="60" r="46" fill="none" stroke="#0B0716" strokeWidth="3.2" />
          <circle cx="60" cy="60" r="45" fill="none" stroke="#FDBA74" strokeWidth="1.2" opacity="0.95" />
        </svg>
      );

    case 'numi_gold':
      return (
        <svg viewBox="0 0 120 120" className="pointer-events-none absolute -inset-[12%] z-[5] h-[124%] w-[124%] overflow-visible">
          <defs>
            <linearGradient id={g('ngold')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="28%" stopColor="#D97706" />
              <stop offset="56%" stopColor="#92400E" />
              <stop offset="80%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#FDE68A" />
            </linearGradient>
            <linearGradient id={g('ngold-in')} x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#78350F" />
              <stop offset="50%" stopColor="#FCD34D" />
              <stop offset="100%" stopColor="#78350F" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="60" r="49" fill="none" stroke={`url(#${g('ngold')})`} strokeWidth="5.5" style={{ filter: 'drop-shadow(0 0 5px rgba(245,158,11,0.55))' }} />
          <circle cx="60" cy="60" r="46.2" fill="none" stroke={`url(#${g('ngold-in')})`} strokeWidth="1.2" opacity="0.9" />
          <circle cx="60" cy="60" r="51.6" fill="none" stroke="#FEF3C7" strokeWidth="0.7" opacity="0.65" />
        </svg>
      );

    case 'numi_silver':
      return (
        <svg viewBox="0 0 120 120" className="pointer-events-none absolute -inset-[12%] z-[5] h-[124%] w-[124%] overflow-visible">
          <defs>
            <linearGradient id={g('nsilver')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="30%" stopColor="#94A3B8" />
              <stop offset="55%" stopColor="#475569" />
              <stop offset="82%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#F1F5F9" />
            </linearGradient>
            <linearGradient id={g('nsilver-in')} x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="50%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="60" r="49" fill="none" stroke={`url(#${g('nsilver')})`} strokeWidth="5.5" style={{ filter: 'drop-shadow(0 0 5px rgba(203,213,225,0.45))' }} />
          <circle cx="60" cy="60" r="46.2" fill="none" stroke={`url(#${g('nsilver-in')})`} strokeWidth="1.2" opacity="0.9" />
          <circle cx="60" cy="60" r="51.6" fill="none" stroke="#FFFFFF" strokeWidth="0.65" opacity="0.65" />
        </svg>
      );

    case 'numi_solar':
      return (
        <svg viewBox="0 0 120 120" className="pointer-events-none absolute -inset-[16%] z-[5] h-[132%] w-[132%] overflow-visible">
          <defs>
            <linearGradient id={g('nsolar-main')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="30%" stopColor="#F97316" />
              <stop offset="70%" stopColor="#DC2626" />
              <stop offset="100%" stopColor="#991B1B" />
            </linearGradient>
            <linearGradient id={g('nsolar-arc')} x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#EA580C" />
              <stop offset="48%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#DC2626" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="60" r="46" fill="none" stroke={`url(#${g('nsolar-main')})`} strokeWidth="4.2" style={{ filter: 'drop-shadow(0 0 7px rgba(249,115,22,0.75))' }} />
          {/* Layered outer fiery crescent arc wrapping the left/bottom-left */}
          <g className="origin-center will-change-transform animate-[spin_18s_linear_infinite]">
            <path d="M52 8 A52 52 0 0 0 58 112" fill="none" stroke="#2D0A04" strokeWidth="10.5" strokeLinecap="butt" />
            <path d="M52 8 A52 52 0 0 0 58 112" fill="none" stroke={`url(#${g('nsolar-arc')})`} strokeWidth="6.8" strokeLinecap="butt" style={{ filter: 'drop-shadow(0 0 6px #EA580C)' }} />
            <path d="M18 32 A49 49 0 0 0 22 92" fill="none" stroke="#FEF08A" strokeWidth="1.2" opacity="0.85" />
            <path d="M40 12 A54 54 0 0 0 11 54" fill="none" stroke="#FB923C" strokeWidth="1.8" opacity="0.9" />
          </g>
          <circle cx="60" cy="60" r="43.8" fill="none" stroke="#7C2D12" strokeWidth="1.1" />
        </svg>
      );

    case 'numi_wave':
      return (
        <svg viewBox="0 0 128 128" className="pointer-events-none absolute -inset-[19%] z-[5] h-[138%] w-[138%] overflow-visible">
          <defs>
            <linearGradient id={g('nwave')} x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#0EA5E9" />
              <stop offset="38%" stopColor="#22D3EE" />
              <stop offset="72%" stopColor="#818CF8" />
              <stop offset="100%" stopColor="#A78BFA" />
            </linearGradient>
            <linearGradient id={g('nwave-foam')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E0F2FE" />
              <stop offset="60%" stopColor="#67E8F9" />
              <stop offset="100%" stopColor="#C4B5FD" />
            </linearGradient>
          </defs>
          <g className="origin-center will-change-transform animate-[spin_14s_linear_infinite]" style={{ filter: 'drop-shadow(0 0 6px rgba(56,189,248,0.65))' }}>
            <circle cx="64" cy="64" r="47" fill="none" stroke={`url(#${g('nwave')})`} strokeWidth="5.2" />
            {[0, 60, 120, 180, 240, 300].map((rot, idx) => (
              <g key={rot} transform={`rotate(${rot} 64 64)`}>
                <path
                  d="M42 18 Q58 6 76 14 Q86 19 84 26 Q77 19 64 17 Q52 16 44 21 Z"
                  fill={idx % 2 === 0 ? `url(#${g('nwave')})` : `url(#${g('nwave-foam')})`}
                />
                <path
                  d="M52 13 Q64 9 74 14"
                  fill="none"
                  stroke="#E0F2FE"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  opacity="0.9"
                />
                <circle cx="88" cy="24" r="2" fill="#BAE6FD" opacity="0.9" />
              </g>
            ))}
          </g>
          <circle cx="64" cy="64" r="44.2" fill="none" stroke="#E0F2FE" strokeWidth="1" opacity="0.7" />
        </svg>
      );

    case 'numi_blades':
      return (
        <svg viewBox="0 0 136 136" className="pointer-events-none absolute -inset-[24%] z-[5] h-[148%] w-[148%] overflow-visible">
          <defs>
            <linearGradient id={g('nblade-swirl')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="35%" stopColor="#7DD3FC" />
              <stop offset="100%" stopColor="#0284C7" stopOpacity="0.1" />
            </linearGradient>
            <linearGradient id={g('nblade-gold')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#FDE68A" />
            </linearGradient>
          </defs>
          {/* Sweeping glowing white-cyan energy blades */}
          <g className="origin-center will-change-transform animate-[spin_5.5s_linear_infinite]" style={{ filter: 'drop-shadow(0 0 8px #38BDF8)' }}>
            {[0, 120, 240].map((rot) => (
              <g key={rot} transform={`rotate(${rot} 68 68)`}>
                <path
                  d="M36 22 C60 2, 102 12, 118 44 C104 20, 68 15, 42 29 Z"
                  fill={`url(#${g('nblade-swirl')})`}
                />
                <path
                  d="M46 18 C68 8, 96 16, 110 38"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  opacity="0.95"
                />
              </g>
            ))}
          </g>
          {/* Inner thin gold ring with 4 compass spikes */}
          <circle cx="68" cy="68" r="46" fill="none" stroke={`url(#${g('nblade-gold')})`} strokeWidth="2.8" />
          {[0, 90, 180, 270].map((rot) => (
            <g key={rot} transform={`rotate(${rot} 68 68)`}>
              <polygon points="68,15 71.5,24 68,28 64.5,24" fill="#FEF08A" stroke="#92400E" strokeWidth="0.7" />
            </g>
          ))}
        </svg>
      );

    case 'numi_wings':
      return (
        <svg viewBox="0 0 156 128" className="pointer-events-none absolute -inset-x-[30%] -inset-y-[18%] z-[5] h-[136%] w-[160%] overflow-visible">
          <defs>
            <linearGradient id={g('nwings-l')} x1="0" y1="1" x2="0.4" y2="0">
              <stop offset="0%" stopColor="#22D3EE" />
              <stop offset="48%" stopColor="#60A5FA" />
              <stop offset="78%" stopColor="#A855F7" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
            <linearGradient id={g('nwings-gold')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="48%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#92400E" />
            </linearGradient>
          </defs>
          {/* Left feathered wing */}
          <g style={{ filter: 'drop-shadow(0 0 7px rgba(168,85,247,0.65))' }}>
            <path d="M36 92 C16 84, 8 60, 12 36 C16 18, 28 12, 34 22 C28 34, 28 48, 34 62 C34 74, 38 84, 48 96 Z" fill={`url(#${g('nwings-l')})`} />
            <path d="M40 94 C20 90, 10 74, 14 54 C20 64, 28 74, 38 82 Z" fill="#67E8F9" opacity="0.9" />
            <path d="M18 46 Q26 42 32 48" fill="none" stroke="#E0F2FE" strokeWidth="1.2" opacity="0.85" />
            <path d="M16 62 Q24 59 33 65" fill="none" stroke="#E0F2FE" strokeWidth="1.2" opacity="0.85" />
            <path d="M21 77 Q30 75 40 81" fill="none" stroke="#CFFAFE" strokeWidth="1.2" opacity="0.85" />
          </g>
          {/* Right feathered wing (mirrored) */}
          <g transform="translate(156 0) scale(-1 1)" style={{ filter: 'drop-shadow(0 0 7px rgba(168,85,247,0.65))' }}>
            <path d="M36 92 C16 84, 8 60, 12 36 C16 18, 28 12, 34 22 C28 34, 28 48, 34 62 C34 74, 38 84, 48 96 Z" fill={`url(#${g('nwings-l')})`} />
            <path d="M40 94 C20 90, 10 74, 14 54 C20 64, 28 74, 38 82 Z" fill="#67E8F9" opacity="0.9" />
            <path d="M18 46 Q26 42 32 48" fill="none" stroke="#E0F2FE" strokeWidth="1.2" opacity="0.85" />
            <path d="M16 62 Q24 59 33 65" fill="none" stroke="#E0F2FE" strokeWidth="1.2" opacity="0.85" />
            <path d="M21 77 Q30 75 40 81" fill="none" stroke="#CFFAFE" strokeWidth="1.2" opacity="0.85" />
          </g>
          {/* Gold sculpted ring & crown notch */}
          <circle cx="78" cy="64" r="46" fill="none" stroke={`url(#${g('nwings-gold')})`} strokeWidth="4.4" />
          <path d="M58 21 Q78 13 98 21 L94 26 Q78 19 62 26 Z" fill={`url(#${g('nwings-gold')})`} stroke="#78350F" strokeWidth="0.9" />
          {/* Bottom chevron crest */}
          <path d="M62 104 L78 118 L94 104 L78 109 Z" fill={`url(#${g('nwings-gold')})`} stroke="#78350F" strokeWidth="1" strokeLinejoin="round" />
          <path d="M50 96 Q64 106 78 111 Q92 106 106 96" fill="none" stroke="#38BDF8" strokeWidth="1.8" opacity="0.85" />
        </svg>
      );

    case 'numi_crest':
      return (
        <svg viewBox="0 0 150 128" className="pointer-events-none absolute -inset-x-[27%] -inset-y-[18%] z-[5] h-[136%] w-[154%] overflow-visible">
          <defs>
            <linearGradient id={g('ncrest-ring')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E0F2FE" />
              <stop offset="45%" stopColor="#7DD3FC" />
              <stop offset="78%" stopColor="#C084FC" />
              <stop offset="100%" stopColor="#E879F9" />
            </linearGradient>
            <linearGradient id={g('ncrest-wing')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="55%" stopColor="#818CF8" />
              <stop offset="100%" stopColor="#E879F9" />
            </linearGradient>
          </defs>
          {/* Left mecha crystal wing */}
          <g style={{ filter: 'drop-shadow(0 0 6px rgba(129,140,248,0.75))' }}>
            <path d="M29 62 L12 42 L26 45 L18 28 L34 38 L31 64 Z" fill={`url(#${g('ncrest-wing')})`} stroke="#E0F2FE" strokeWidth="0.9" strokeLinejoin="round" />
            <path d="M31 70 L10 62 L24 84 L48 98 L40 84 Z" fill={`url(#${g('ncrest-wing')})`} stroke="#E0F2FE" strokeWidth="0.8" strokeLinejoin="round" />
          </g>
          {/* Right mecha crystal wing */}
          <g transform="translate(150 0) scale(-1 1)" style={{ filter: 'drop-shadow(0 0 6px rgba(129,140,248,0.75))' }}>
            <path d="M29 62 L12 42 L26 45 L18 28 L34 38 L31 64 Z" fill={`url(#${g('ncrest-wing')})`} stroke="#E0F2FE" strokeWidth="0.9" strokeLinejoin="round" />
            <path d="M31 70 L10 62 L24 84 L48 98 L40 84 Z" fill={`url(#${g('ncrest-wing')})`} stroke="#E0F2FE" strokeWidth="0.8" strokeLinejoin="round" />
          </g>
          {/* Open-top glowing ring */}
          <path
            d="M62 20 A46 46 0 1 0 88 20"
            fill="none"
            stroke={`url(#${g('ncrest-ring')})`}
            strokeWidth="5.2"
            strokeLinecap="butt"
            style={{ filter: 'drop-shadow(0 0 6px #818CF8)' }}
          />
          {/* Top square bracket terminals */}
          <rect x="57" y="15" width="7" height="10" rx="1.5" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1" />
          <rect x="86" y="15" width="7" height="10" rx="1.5" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1" />
          {/* Bottom pink-violet diamond gem */}
          <polygon points="75,98 83,108 75,118 67,108" fill="#F0ABFC" stroke="#FFFFFF" strokeWidth="1.1" style={{ filter: 'drop-shadow(0 0 6px #E879F9)' }} />
          <polygon points="75,102 79,108 75,114 71,108" fill="#C026D3" />
        </svg>
      );

    case 'numi_sovereign':
      return (
        <svg viewBox="0 0 148 128" className="pointer-events-none absolute -inset-x-[26%] -inset-y-[18%] z-[5] h-[136%] w-[152%] overflow-visible">
          <defs>
            <linearGradient id={g('nsov')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="38%" stopColor="#F59E0B" />
              <stop offset="72%" stopColor="#B45309" />
              <stop offset="100%" stopColor="#FDE047" />
            </linearGradient>
          </defs>
          <g style={{ filter: 'drop-shadow(0 0 7px rgba(245,158,11,0.6))' }}>
            {/* Side sweeping gold blade-fins */}
            <path d="M29 74 L8 60 L20 78 L34 86 Z" fill={`url(#${g('nsov')})`} stroke="#78350F" strokeWidth="1" strokeLinejoin="round" />
            <path d="M28 58 Q20 38 38 22 Q33 40 34 62 Z" fill={`url(#${g('nsov')})`} stroke="#78350F" strokeWidth="0.9" />
            <path d="M119 74 L140 60 L128 78 L114 86 Z" fill={`url(#${g('nsov')})`} stroke="#78350F" strokeWidth="1" strokeLinejoin="round" />
            <path d="M120 58 Q128 38 110 22 Q115 40 114 62 Z" fill={`url(#${g('nsov')})`} stroke="#78350F" strokeWidth="0.9" />
            {/* Main sculpted ring */}
            <circle cx="74" cy="60" r="45.5" fill="none" stroke={`url(#${g('nsov')})`} strokeWidth="5.2" />
            <circle cx="74" cy="60" r="43" fill="none" stroke="#FEF9C3" strokeWidth="0.9" opacity="0.7" />
            {/* Bottom heavy pointed chevron crest */}
            <path d="M40 91 L74 120 L108 91 L98 87 L74 105 L50 87 Z" fill={`url(#${g('nsov')})`} stroke="#78350F" strokeWidth="1.2" strokeLinejoin="round" />
            <path d="M62 104 L74 115 L86 104" fill="none" stroke="#FEF08A" strokeWidth="1.4" />
          </g>
        </svg>
      );

    case 'numi_neko':
      return (
        <svg viewBox="0 0 132 132" className="pointer-events-none absolute -inset-[22%] z-[5] h-[144%] w-[144%] overflow-visible">
          <defs>
            <linearGradient id={g('nneko')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E879F9" />
              <stop offset="45%" stopColor="#9333EA" />
              <stop offset="100%" stopColor="#4C1D95" />
            </linearGradient>
            <linearGradient id={g('nneko-bow')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="45%" stopColor="#FB923C" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
          </defs>
          <g style={{ filter: 'drop-shadow(0 0 7px rgba(192,132,252,0.65))' }}>
            {/* Main glossy violet ring */}
            <circle cx="66" cy="66" r="46" fill="none" stroke={`url(#${g('nneko')})`} strokeWidth="5.4" />
            <circle cx="66" cy="66" r="43.5" fill="none" stroke="#F5D0FE" strokeWidth="0.9" opacity="0.8" />
            {/* Cute cat ears */}
            <path d="M32 34 L27 9 L50 22 Z" fill={`url(#${g('nneko')})`} stroke="#F5D0FE" strokeWidth="1.2" strokeLinejoin="round" />
            <path d="M34 29 L31 15 L45 23 Z" fill="#FBCFE8" />
            <path d="M100 34 L105 9 L82 22 Z" fill={`url(#${g('nneko')})`} stroke="#F5D0FE" strokeWidth="1.2" strokeLinejoin="round" />
            <path d="M98 29 L101 15 L87 23 Z" fill="#FBCFE8" />
            {/* Side satin ribbon bows */}
            {[
              { x: 24, y: 88, rot: 26 },
              { x: 108, y: 88, rot: -26 },
            ].map((b, i) => (
              <g key={i} transform={`translate(${b.x} ${b.y}) rotate(${b.rot})`}>
                <path d="M-12 -5 Q-6 -10 0 -1 Q-6 7 -12 4 Z" fill="#F472B6" stroke="#831843" strokeWidth="0.8" />
                <path d="M12 -5 Q6 -10 0 -1 Q6 7 12 4 Z" fill="#EC4899" stroke="#831843" strokeWidth="0.8" />
                <path d="M-2 2 L-7 13 L-1 10 Z" fill="#C026D3" />
                <path d="M2 2 L7 13 L1 10 Z" fill="#A855F7" />
                <circle cx="0" cy="-1" r="4.2" fill={`url(#${g('nneko-bow')})`} stroke="#FFF" strokeWidth="0.7" />
              </g>
            ))}
            {/* Bottom pointed purple chin crest */}
            <path d="M36 99 L66 122 L96 99 L88 94 L66 108 L44 94 Z" fill={`url(#${g('nneko')})`} stroke="#F5D0FE" strokeWidth="1" strokeLinejoin="round" />
          </g>
          {/* Tiny sparkles */}
          <path d="M16 40 L17.5 44 L21 45.5 L17.5 47 L16 51 L14.5 47 L11 45.5 L14.5 44 Z" fill="#F5D0FE" className="animate-pulse" />
          <path d="M116 44 L117.2 47 L120 48.2 L117.2 49.4 L116 52.4 L114.8 49.4 L112 48.2 L114.8 47 Z" fill="#FDE047" className="animate-pulse" />
        </svg>
      );

    case 'numi_citadel':
      return (
        <svg viewBox="0 0 136 136" className="pointer-events-none absolute -inset-[22%] z-[5] h-[144%] w-[144%] overflow-visible">
          <defs>
            <linearGradient id={g('ncit-stone')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#64748B" />
              <stop offset="48%" stopColor="#334155" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
            <linearGradient id={g('ncit-ice')} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="55%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#E0F2FE" />
            </linearGradient>
          </defs>
          {/* Heavy stone pentagonal fortress bezel */}
          <polygon
            points="68,8 119,39 112,96 68,122 24,96 17,39"
            fill="none"
            stroke={`url(#${g('ncit-stone')})`}
            strokeWidth="8.5"
            strokeLinejoin="round"
          />
          <polygon
            points="68,10 117,40 110,95 68,120 26,95 19,40"
            fill="none"
            stroke="#94A3B8"
            strokeWidth="1.2"
            strokeLinejoin="round"
            opacity="0.85"
          />
          {/* Studded corner metal spikes */}
          <polygon points="18,40 4,32 14,56" fill="#475569" stroke="#CBD5E1" strokeWidth="1" strokeLinejoin="round" />
          <polygon points="118,40 132,32 122,56" fill="#475569" stroke="#CBD5E1" strokeWidth="1" strokeLinejoin="round" />
          <circle cx="68" cy="11" r="2.6" fill="#CBD5E1" />
          {/* Inner dark ring */}
          <circle cx="68" cy="67" r="46" fill="none" stroke="#1E293B" strokeWidth="4.2" />
          <circle cx="68" cy="67" r="44.5" fill="none" stroke="#7DD3FC" strokeWidth="1.1" opacity="0.7" />
          {/* Glowing icy crystal flames on lower sides */}
          <g style={{ filter: 'drop-shadow(0 0 7px #38BDF8)' }}>
            <path d="M54 114 C36 108, 22 92, 16 74 C28 84, 38 92, 54 102 Z" fill={`url(#${g('ncit-ice')})`} />
            <path d="M82 114 C100 108, 114 92, 120 74 C108 84, 98 92, 82 102 Z" fill={`url(#${g('ncit-ice')})`} />
            {/* Center luminous ice pearl */}
            <circle cx="68" cy="114" r="8.2" fill={`url(#${g('ncit-ice')})`} stroke="#E0F2FE" strokeWidth="1.6" />
            <circle cx="65.5" cy="111.5" r="2.6" fill="#FFFFFF" opacity="0.9" />
          </g>
        </svg>
      );

    case 'numi_fang':
      return (
        <svg viewBox="0 0 136 136" className="pointer-events-none absolute -inset-[21%] z-[5] h-[142%] w-[142%] overflow-visible">
          <defs>
            <linearGradient id={g('nfang-ring')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E879F9" />
              <stop offset="48%" stopColor="#A855F7" />
              <stop offset="72%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#06B6D4" />
            </linearGradient>
            <linearGradient id={g('nfang-fin')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F5D0FE" />
              <stop offset="45%" stopColor="#A855F7" />
              <stop offset="100%" stopColor="#581C87" />
            </linearGradient>
          </defs>
          <g className="origin-center will-change-transform animate-[spin_10s_linear_infinite]" style={{ filter: 'drop-shadow(0 0 7px rgba(168,85,247,0.7))' }}>
            {/* Curved sharp plasma shark-fin spikes */}
            {[25, 95, 165, 225, 295].map((rot) => (
              <g key={rot} transform={`rotate(${rot} 68 68)`}>
                <path
                  d="M44 21 Q62 2 84 14 Q71 15 68 25 Z"
                  fill={`url(#${g('nfang-fin')})`}
                  stroke="#F5D0FE"
                  strokeWidth="0.9"
                  strokeLinejoin="round"
                />
              </g>
            ))}
          </g>
          {/* Thick radiant cyan-to-violet core ring */}
          <circle cx="68" cy="68" r="46.5" fill="none" stroke={`url(#${g('nfang-ring')})`} strokeWidth="7" style={{ filter: 'drop-shadow(0 0 6px #38BDF8)' }} />
          <circle cx="68" cy="68" r="43.2" fill="none" stroke="#1E1B4B" strokeWidth="1.4" />
          <circle cx="68" cy="68" r="50" fill="none" stroke="#E0F2FE" strokeWidth="0.8" opacity="0.65" />
        </svg>
      );

    case 'numi_arc':
      return (
        <svg viewBox="0 0 132 132" className="pointer-events-none absolute -inset-[19%] z-[5] h-[138%] w-[138%] overflow-visible">
          <defs>
            <linearGradient id={g('narc-copper')} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#9A3412" />
              <stop offset="30%" stopColor="#FDBA74" />
              <stop offset="50%" stopColor="#FFF7ED" />
              <stop offset="70%" stopColor="#EA580C" />
              <stop offset="100%" stopColor="#7C2D12" />
            </linearGradient>
          </defs>
          {/* High-voltage crackling cyan-white electric ring */}
          <g style={{ filter: 'drop-shadow(0 0 7px #22D3EE)' }}>
            <circle cx="66" cy="64" r="46" fill="none" stroke="#22D3EE" strokeWidth="6" opacity="0.65" />
            <circle cx="66" cy="64" r="46" fill="none" stroke="#FFFFFF" strokeWidth="3.2" />
            <path
              d="M24 44 L17 38 L22 33 M108 42 L116 36 L112 28 M20 74 L12 72 L18 65 M112 72 L121 76 L114 82 M56 17 L64 11 L72 18"
              fill="none"
              stroke="#A5F3FC"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-[pulse_1.3s_ease-in-out_infinite]"
            />
          </g>
          {/* Warm rose-gold/copper curved winged clasp at bottom */}
          <path
            d="M26 88 Q42 114 66 116 Q90 114 106 88 L98 86 Q84 106 66 108 Q48 106 34 86 Z"
            fill={`url(#${g('narc-copper')})`}
            stroke="#431407"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <path
            d="M36 96 Q50 107 66 109 Q82 107 96 96"
            fill="none"
            stroke="#FED7AA"
            strokeWidth="1.2"
          />
          <rect x="61" y="108" width="10" height="6" rx="2" fill="#431407" stroke="#FDBA74" strokeWidth="0.9" />
        </svg>
      );

    case 'zxc_ghoul':
      return (
        <svg viewBox="0 0 144 144" className="pointer-events-none absolute -inset-[24%] z-[5] h-[148%] w-[148%] overflow-visible">
          <defs>
            <linearGradient id={g('ghoul-kag')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#09090B" />
              <stop offset="45%" stopColor="#B91C1C" />
              <stop offset="85%" stopColor="#EF4444" />
              <stop offset="100%" stopColor="#FECACA" />
            </linearGradient>
            <linearGradient id={g('ghoul-ring')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="38%" stopColor="#EF4444" />
              <stop offset="72%" stopColor="#18181B" />
              <stop offset="100%" stopColor="#DC2626" />
            </linearGradient>
          </defs>
          {/* Sweeping spinning crimson Kagune tendrils */}
          <g className="origin-center will-change-transform animate-[spin_9s_linear_infinite]" style={{ filter: 'drop-shadow(0 0 8px rgba(239,68,68,0.8))' }}>
            {[0, 90, 180, 270].map((rot) => (
              <g key={rot} transform={`rotate(${rot} 72 72)`}>
                <path
                  d="M44 22 C66 2, 108 12, 126 42 C108 18, 72 14, 48 30 Z"
                  fill={`url(#${g('ghoul-kag')})`}
                  stroke="#FCA5A5"
                  strokeWidth="0.7"
                  strokeLinejoin="round"
                />
                <path
                  d="M54 19 C74 10, 100 18, 114 36"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="1.1"
                  opacity="0.75"
                />
              </g>
            ))}
          </g>
          {/* Cracked monochrome-crimson inner ring */}
          <circle cx="72" cy="72" r="48" fill="none" stroke="#09090B" strokeWidth="6" />
          <circle cx="72" cy="72" r="48" fill="none" stroke={`url(#${g('ghoul-ring')})`} strokeWidth="3.4" strokeDasharray="48 8 24 6 36 8" />
          <circle cx="72" cy="72" r="45.2" fill="none" stroke="#F4F4F5" strokeWidth="0.9" opacity="0.7" />
          {/* Sharp glitch ticks */}
          <path d="M18 68 L28 68 M116 76 L126 76" stroke="#EF4444" strokeWidth="2.2" strokeLinecap="round" className="animate-[pulse_1.4s_ease-in-out_infinite]" />
        </svg>
      );

    case 'kagune_cross':
      return (
        <svg viewBox="0 0 136 136" className="pointer-events-none absolute -inset-[22%] z-[5] h-[144%] w-[144%] overflow-visible">
          <defs>
            <linearGradient id={g('kcross')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F4F4F5" />
              <stop offset="50%" stopColor="#3F3F46" />
              <stop offset="100%" stopColor="#EF4444" />
            </linearGradient>
          </defs>
          <circle cx="68" cy="68" r="47" fill="none" stroke="#09090B" strokeWidth="5.5" />
          <circle cx="68" cy="68" r="47" fill="none" stroke={`url(#${g('kcross')})`} strokeWidth="2.8" style={{ filter: 'drop-shadow(0 0 6px rgba(239,68,68,0.65))' }} />
          {/* Gothic crosses at 4 points */}
          {[0, 90, 180, 270].map((rot) => (
            <g key={rot} transform={`rotate(${rot} 68 68)`} style={{ filter: 'drop-shadow(0 0 5px #EF4444)' }}>
              <path d="M68 2 L70.5 14 L78 16 L70.5 18 L68 26 L65.5 18 L58 16 L65.5 14 Z" fill="#09090B" stroke="#EF4444" strokeWidth="1.2" strokeLinejoin="round" />
              <circle cx="68" cy="16" r="2" fill="#FFFFFF" />
            </g>
          ))}
        </svg>
      );

    default:
      return null;
  }
});
