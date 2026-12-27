export function formatTime(ts?: number | null): string {
  if (!ts) return '';
  return new Date(ts).toLocaleTimeString('uz-UZ', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function formatRelativeDay(ts?: number | null): string {
  if (!ts) return '';
  const date = new Date(ts);
  const now = new Date();
  if (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  ) {
    return formatTime(ts);
  }
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate()
  ) {
    return 'Kecha';
  }
  return date.toLocaleDateString('uz-UZ', { day: '2-digit', month: 'short' });
}

export function formatDateSeparator(ts?: number | null): string {
  if (!ts) return 'Bugun';
  const date = new Date(ts);
  const now = new Date();
  if (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  ) {
    return 'Bugun';
  }
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate()
  ) {
    return 'Kecha';
  }
  return date.toLocaleDateString('uz-UZ', {
    day: 'numeric',
    month: 'long',
    year: date.getFullYear() === now.getFullYear() ? undefined : 'numeric',
  });
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDuration(seconds?: number): string {
  const s = Math.max(0, Math.floor(seconds || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function sameDay(a?: number | null, b?: number | null): boolean {
  if (!a || !b) return true;
  const da = new Date(a);
  const db = new Date(b);
  return (
    da.getFullYear() === db.getFullYear() &&
    da.getMonth() === db.getMonth() &&
    da.getDate() === db.getDate()
  );
}

export function isWithinFiveMinutes(a?: number | null, b?: number | null): boolean {
  if (!a || !b) return false;
  return Math.abs(b - a) < 5 * 60 * 1000;
}

export const AVATAR_COLORS = [
  '#2AABEE',
  '#3B82F6',
  '#0D9488',
  '#6366F1',
  '#D97706',
  '#E11D48',
  '#4F46E5',
  '#0284C7',
];

export function pickColorForId(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

export function formatLastSeen(status?: string, lastSeenAt?: number | null): string {
  if (status === 'online') return 'Hozir onlayn';
  if (status === 'idle') return 'Tarmoqda (kutyapti)';
  if (status === 'dnd') return 'Band (bezovta qilmang)';
  if (!lastSeenAt) return 'Yaqinda kirgan';

  const diffMs = Math.max(0, Date.now() - lastSeenAt);
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Hozirgina kirgan';
  if (diffMin < 60) return `${diffMin} daqiqa oldin kirgan`;

  const date = new Date(lastSeenAt);
  const now = new Date();
  const timeStr = formatTime(lastSeenAt);
  if (sameDay(lastSeenAt, now.getTime())) {
    return `Bugun ${timeStr} da kirgan`;
  }
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (sameDay(lastSeenAt, yesterday.getTime())) {
    return `Kecha ${timeStr} da kirgan`;
  }
  const dateStr = date.toLocaleDateString('uz-UZ', {
    day: 'numeric',
    month: 'short',
    year: date.getFullYear() === now.getFullYear() ? undefined : 'numeric',
  });
  return `${dateStr} ${timeStr} da kirgan`;
}

export function formatJoinDate(ts?: number | null): string {
  if (!ts) return '—';
  return new Date(ts).toLocaleDateString('uz-UZ', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function isGifAsset(url?: string, mimeType?: string): boolean {
  if (mimeType && mimeType.toLowerCase().includes('gif')) return true;
  if (!url) return false;
  return /\.gif($|\?)/i.test(url);
}

const NAME_FONT_MAP: Record<string, string> = {
  default: 'font-display',
  signature: 'nick-font-signature',
  hypik: 'nick-font-hypik',
  gamerock: 'nick-font-gamerock',
  aquiline: 'nick-font-aquiline',
  jagatraya: 'nick-font-jagatraya',
  break: 'nick-font-break',
  byron: 'nick-font-byron',
  blackside: 'nick-font-blackside',
  sigana: 'nick-font-sigana',
  blastimo: 'nick-font-blastimo',
  ghoul: 'nick-font-ghoul',
};

export function getNameFontClass(nameFont?: string): string {
  return (nameFont && NAME_FONT_MAP[nameFont]) || 'font-display';
}

const NAME_EFFECT_MAP: Record<string, string> = {
  solid: '',
  sky: 'name-effect-sky',
  sunset: 'name-effect-sunset',
  aurora: 'name-effect-aurora',
  gold: 'name-effect-gold',
  crimson: 'name-effect-crimson',
  emerald: 'name-effect-emerald',
  cyber: 'name-effect-cyber',
  ghoul_glitch: 'name-effect-ghoul',
};

export function getNameEffectClass(nameEffect?: string): string {
  return (nameEffect && NAME_EFFECT_MAP[nameEffect]) || '';
}

export function getNameStyleClass(nameFont?: string, nameEffect?: string): string {
  const f = getNameFontClass(nameFont);
  const e = getNameEffectClass(nameEffect);
  return e ? `${f} ${e}` : f;
}

