import {
  ArrowRight,
  BadgeCheck,
  Bookmark,
  Crown,
  Hash,
  Mic,
  Palette,
  Radio,
  Search,
  Shield,
  Sparkles,
  Trophy,
  Users,
  Video,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { api } from '../api';
import { HERO_IMAGE_PATH } from '../constants/starterData';
import {
  AVATAR_DECORATIONS,
  NAME_FONTS,
  PROFILE_FRAMES,
  type LeaderboardEntry,
  type PlatformStats,
  type UserProfile,
} from '../types';
import { formatBytes, getNameStyleClass } from '../utils/formatting';
import { Avatar } from './Avatar';
import { ClanBadge } from './ClanBadge';
import { CustomBadgePill, RoleTitlePill } from './CustomBadges';
import { StoriesBar } from './StoriesBar';

interface OverviewViewProps {
  me: UserProfile;
  users: UserProfile[];
  onOpenSaved: () => void;
  onOpenSettings: () => void;
  onOpenPalette: () => void;
  onOpenAdmin: () => void;
  onOpenMyProfile: () => void;
  onSelectServer: (serverId: string) => void;
  onInspectUser: (user: UserProfile) => void;
  onRefreshTrigger?: number;
  storiesRefresh?: number;
}

const PREMIUM_MATRIX = [
  { label: 'Animatsiyali avatar foni', standard: '6 ta asosiy', premium: '10 ta (Galaktika, Kiber, Qirollik)' },
  { label: 'Animatsiyali SVG avatar ramkasi', standard: '10 ta ramka', premium: `${AVATAR_DECORATIONS.length} ta (nümi + Anime + Nitro)` },
  { label: 'Eksklyuziv nik shriftlari', standard: '5 ta shrift', premium: `${NAME_FONTS.length} ta (Signature, Jagatraya, Blackside...)` },
  { label: 'Profil banneri va avatar', standard: '5 ta + GIF yuklash', premium: '9 ta + maxsus GIF / rasm yuklash' },
  { label: 'Steam profil foni (Full-page)', standard: '2 ta fon', premium: '9 ta (Kiber Tokyo, Sakura, Oltin)' },
  { label: 'Profil kartasi mavzusi va ramkasi', standard: '2 ta mavzu', premium: `8 ta mavzu + ${PROFILE_FRAMES.length} ta nurli ramka` },
  { label: 'Avatar shakli', standard: 'Doira', premium: 'Doira, Squircle va Oltiburchak' },
  { label: 'Telegram chat foni', standard: '3 ta fon', premium: '8 ta (Aurora, Shom, Sakura, Kiber)' },
  { label: 'Xabar pufakchalari uslubi', standard: '3 ta uslub', premium: '5 ta (Shisha va Gradient qo‘shilgan)' },
  { label: 'Ism shula effekti', standard: '3 ta effekt', premium: '8 ta (Oltin, Aurora, Yoqut, Kiber)' },
];

export function OverviewView({
  me,
  users,
  onOpenSaved,
  onOpenSettings,
  onOpenPalette,
  onOpenAdmin,
  onOpenMyProfile,
  onSelectServer,
  onInspectUser,
  onRefreshTrigger = 0,
  storiesRefresh = 0,
}: OverviewViewProps) {
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showGuide, setShowGuide] = useState(() => {
    try {
      return localStorage.getItem('teledisc_hide_guide') !== '1';
    } catch {
      return true;
    }
  });

  const dismissGuide = () => {
    setShowGuide(false);
    try {
      localStorage.setItem('teledisc_hide_guide', '1');
    } catch {}
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    api
      .getStats()
      .then((res) => {
        if (!cancelled) setStats(res);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Statistika yuklanmadi');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    api
      .getLeaderboard()
      .then((res) => {
        if (!cancelled) setLeaderboard(res.entries || []);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [onRefreshTrigger, users.length]);

  const myNameStyle = getNameStyleClass(me.nameFont, me.nameEffect);
  const myHasEffect = Boolean(me.nameEffect && me.nameEffect !== 'solid');
  const maxDayCount = Math.max(1, ...(stats?.dailyActivity.map((d) => d.count) || [1]));
  const totalKinds = stats
    ? Math.max(
        1,
        stats.byKind.text +
          stats.byKind.voice +
          stats.byKind.krujok +
          stats.byKind.file +
          stats.byKind.poll,
      )
    : 1;

  const uptimeDate = stats
    ? new Date(stats.serverStartedAt).toLocaleString('uz-UZ', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—';

  const onlineUsers = [...users]
    .sort((a, b) => {
      if (a.status === 'online' && b.status !== 'online') return -1;
      if (b.status === 'online' && a.status !== 'online') return 1;
      return Number(b.isPremium) - Number(a.isPremium);
    })
    .slice(0, 8);

  return (
    <div className="chat-scroll h-full w-full overflow-y-auto bg-[#F8FAFC] text-slate-900 dark:bg-[#0B0716] dark:text-[#F5F3FF]">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-6 sm:px-8 sm:py-8">
        {/* Telegram 24h Stories Ring Bar */}
        <StoriesBar
          me={me}
          refreshTrigger={storiesRefresh}
          onInspectUser={(uid) => {
            const target = users.find((u) => u.uid === uid);
            if (target) onInspectUser(target);
          }}
        />

        {/* 3-Step Uzbek Quick-Start Guide for easy onboarding */}
        {showGuide ? (
          <section className="relative rounded-2xl border border-purple-300/60 bg-gradient-to-r from-purple-50 via-white to-fuchsia-50 p-4 shadow-sm dark:border-purple-500/25 dark:from-[#170E33] dark:via-[#120B26] dark:to-[#22103D]">
            <button
              type="button"
              onClick={dismissGuide}
              title="Yo‘riqnomani yopish"
              aria-label="Yo‘riqnomani yopish"
              className="absolute top-3 right-3 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-black/5 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="mb-3 flex items-center gap-2 pr-8">
              <Sparkles className="h-4 w-4 text-[var(--accent)]" />
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Teledisc’dan qanday foydalanish kerak? (3 oddiy qadam)
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="rounded-xl border border-slate-200/80 bg-white/80 p-3 dark:border-white/10 dark:bg-black/25">
                <div className="text-[11px] font-bold tracking-wide text-[var(--accent)] uppercase">
                  1-qadam · Muloqot
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-purple-100/80">
                  Chap paneldagi server yoki kanallarni tanlang, golosovoy, krujok, fayl va stiker yuboring.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenSettings}
                className="rounded-xl border border-slate-200/80 bg-white/80 p-3 text-left transition-colors hover:border-[var(--accent)]/60 dark:border-white/10 dark:bg-black/25"
              >
                <div className="text-[11px] font-bold tracking-wide text-pink-500 uppercase">
                  2-qadam · Steam Profil
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-purple-100/80">
                  14 ta tayyor uslub (Sakura, Celestial, Monarch, Borealis...; ZXC Ghoul faqat CEO) bilan avatar, banner va vitrinani bezang.
                </p>
              </button>
              <button
                type="button"
                onClick={onOpenMyProfile}
                className="rounded-xl border border-slate-200/80 bg-white/80 p-3 text-left transition-colors hover:border-[var(--accent)]/60 dark:border-white/10 dark:bg-black/25"
              >
                <div className="text-[11px] font-bold tracking-wide text-emerald-500 uppercase">
                  3-qadam · Hikoya va Reyting
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-purple-100/80">
                  24 soatlik hikoya joylang, do‘stlar profiliga +Rep va izoh qoldirib Top Reytingga kiring.
                </p>
              </button>
            </div>
          </section>
        ) : null}

        {/* Hero Welcome Banner */}
        <section className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-[#0E091E] text-white shadow-2xl shadow-purple-950/35 dark:border-purple-500/20">
          <img
            src={HERO_IMAGE_PATH}
            alt="Teledisc asosiy makon"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover opacity-50 mix-blend-luminosity"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#090612]/95 via-[#160D30]/80 to-[#2E1065]/45" />

          <div className="relative z-10 flex flex-col justify-between gap-6 p-7 sm:p-10 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-wide text-purple-300/90">
                Teledisc · Telegram va Discord birlashgan makon
              </p>
              <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
                Xush kelibsiz,{' '}
                <span className={`leading-tight ${myNameStyle} ${myHasEffect ? '' : 'text-white'}`}>{me.displayName}</span>
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-purple-100/80 sm:text-[15px]">
                Golosovoy va dumaloq video krujoklar, fayl almashinuvi, ovozli xonalar,
                so‘rovnomalar hamda chuqur profil bezaklari bilan to‘liq muloqot platformasi.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenSaved}
                  className="btn-violet-glow inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap"
                >
                  <Bookmark className="h-4 w-4" />
                  Saqlangan xabarlar
                </button>
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white whitespace-nowrap backdrop-blur-xs transition-colors hover:bg-white/20"
                >
                  <Palette className="h-4 w-4" />
                  Profilimni bezash
                </button>
                <button
                  type="button"
                  onClick={onOpenPalette}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-black/25 px-4 py-2.5 text-sm font-medium text-slate-200 whitespace-nowrap transition-colors hover:bg-black/40"
                >
                  <Search className="h-4 w-4" />
                  Qidiruv (Ctrl+K)
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenMyProfile}
              title="To‘liq Steam profilni ochish"
              className="flex shrink-0 items-center gap-3.5 rounded-2xl border border-white/10 bg-black/35 p-3.5 text-left backdrop-blur-md transition-colors hover:border-purple-400/50 hover:bg-black/50"
            >
              <Avatar
                name={me.displayName}
                src={me.photoURL}
                animatedPreset={me.animatedAvatar}
                decoration={me.avatarDecoration}
                shape={me.avatarShape}
                size="lg"
                status={me.status}
              />
              <div className="min-w-0 pr-1">
                <div className="flex items-center gap-1.5">
                  <span className={`truncate text-sm font-bold leading-tight ${myNameStyle} ${myHasEffect ? '' : 'text-white'}`}>
                    {me.displayName}
                  </span>
                  {me.isCeo ? (
                    <span className="inline-flex shrink-0 items-center gap-0.5 rounded border border-amber-300/60 bg-amber-500/25 px-1.5 py-0.5 font-mono text-[9px] font-extrabold tracking-wider text-amber-200 uppercase">
                      <Crown className="h-2.5 w-2.5 text-amber-300" />
                      CEO
                    </span>
                  ) : null}
                  {me.clanBadge ? <ClanBadge badgeId={me.clanBadge} size="xs" /> : null}
                  {me.isVerified ? <BadgeCheck className="h-4 w-4 text-purple-300" /> : null}
                  {me.isPremium ? <Crown className="h-3.5 w-3.5 text-amber-400" /> : null}
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-300">
                  <span>@{me.username}</span>
                  {me.customTitle && (!me.isCeo || me.customTitle !== 'Founder & CEO') ? (
                    <RoleTitlePill title={me.customTitle} accent={me.profileAccentColor || me.themeAccent} size="xs" onDark />
                  ) : (
                    <span>· {me.isPremium ? 'Premium faol' : 'Standart hisob'}</span>
                  )}
                </div>
                {me.customBadges && me.customBadges.length > 0 ? (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {me.customBadges.slice(0, 3).map((b) => (
                      <CustomBadgePill key={b.id} badge={b} size="xs" onDark />
                    ))}
                  </div>
                ) : null}
                <div className="mt-1 text-[11px] font-medium text-purple-300">
                  Steam profilni ochish →
                </div>
              </div>
            </button>
          </div>
        </section>

        {/* Live KPI Strip */}
        {error ? (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-5 py-4 text-sm text-rose-600 dark:text-rose-300">
            {error}
          </div>
        ) : (
          <section className="grid grid-cols-2 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white lg:grid-cols-4 lg:divide-x lg:divide-y-0 dark:divide-purple-500/15 dark:border-purple-500/15 dark:bg-[#140E2A]">
            {loading || !stats ? (
              [1, 2, 3, 4].map((i) => (
                <div key={i} className="animate-pulse p-5">
                  <div className="h-3 w-24 rounded bg-slate-200 dark:bg-white/10" />
                  <div className="mt-3 h-7 w-16 rounded bg-slate-200 dark:bg-white/10" />
                  <div className="mt-2 h-3 w-32 rounded bg-slate-100 dark:bg-white/5" />
                </div>
              ))
            ) : (
              <>
                <div className="p-5">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Foydalanuvchilar
                  </div>
                  <div className="mt-1.5 font-mono text-3xl font-bold tracking-tight tabular-nums">
                    {stats.totals.users}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    {stats.totals.online} onlayn · {stats.totals.premium} Premium
                  </div>
                </div>

                <div className="p-5">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Jami xabarlar
                  </div>
                  <div className="mt-1.5 font-mono text-3xl font-bold tracking-tight tabular-nums">
                    {stats.totals.messages}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    {stats.totals.reactions} reaksiya · {stats.byKind.poll} so‘rovnoma
                  </div>
                </div>

                <div className="p-5">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Hamjamiyatlar
                  </div>
                  <div className="mt-1.5 font-mono text-3xl font-bold tracking-tight tabular-nums">
                    {stats.totals.servers + stats.totals.broadcasts}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    {stats.totals.channels} xona · {stats.totals.voiceActive} ovozli suhbatda
                  </div>
                </div>

                <div className="p-5">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Yuklangan media
                  </div>
                  <div className="mt-1.5 font-mono text-3xl font-bold tracking-tight tabular-nums">
                    {stats.totals.files}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    {formatBytes(stats.totals.filesSize)} hajm · {stats.byKind.voice + stats.byKind.krujok} audio/krujok
                  </div>
                </div>
              </>
            )}
          </section>
        )}

        {/* Analytics 2-column split */}
        {stats ? (
          <section className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
            {/* 7-day activity chart */}
            <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-purple-500/15 dark:bg-[#140E2A]">
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <h2 className="font-display text-base font-bold">7 kunlik xabarlar faolligi</h2>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Server va shaxsiy chatlardagi real xabarlar oqimi
                  </p>
                </div>
                <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                  Jami: {stats.totals.messages}
                </span>
              </div>

              <div className="mt-6 flex flex-1 items-end justify-between gap-2 sm:gap-3">
                {stats.dailyActivity.map((day, idx) => {
                  const pct = Math.max(6, Math.round((day.count / maxDayCount) * 100));
                  return (
                    <div
                      key={`${day.label}-${idx}`}
                      title={`${day.label}: ${day.count} ta xabar`}
                      className="flex flex-1 flex-col items-center gap-2"
                    >
                      <span className="font-mono text-[11px] font-medium text-slate-500 tabular-nums dark:text-slate-400">
                        {day.count}
                      </span>
                      <div className="flex h-36 w-full items-end overflow-hidden rounded-xl bg-slate-100 p-1 dark:bg-white/[0.04]">
                        <div
                          style={{ height: `${pct}%` }}
                          className="w-full rounded-lg bg-gradient-to-t from-[#7C3AED] to-[#C026D3] transition-all duration-300"
                        />
                      </div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {day.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Content kind breakdown */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-purple-500/15 dark:bg-[#140E2A]">
              <div>
                <h2 className="font-display text-base font-bold">Xabar turlari taqsimoti</h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Matn, media va interaktiv kontent ulushi
                </p>

                <div className="mt-5 space-y-3.5">
                  {[
                    { label: 'Matnli xabarlar', count: stats.byKind.text, color: 'bg-sky-500' },
                    { label: 'Ovozli xabarlar (golosovoy)', count: stats.byKind.voice, color: 'bg-emerald-500' },
                    { label: 'Video krujoklar', count: stats.byKind.krujok, color: 'bg-violet-500' },
                    { label: 'Fayl va rasmlar', count: stats.byKind.file, color: 'bg-amber-500' },
                    { label: 'So‘rovnomalar', count: stats.byKind.poll, color: 'bg-rose-500' },
                  ].map((row) => {
                    const percent = Math.round((row.count / totalKinds) * 100);
                    return (
                      <div key={row.label}>
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-700 dark:text-slate-200">
                            {row.label}
                          </span>
                          <span className="font-mono text-slate-500 tabular-nums dark:text-slate-400">
                            {row.count} · {percent}%
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/[0.06]">
                          <div
                            style={{ width: `${row.count > 0 ? Math.max(4, percent) : 0}%` }}
                            className={`h-full rounded-full ${row.color} transition-all duration-300`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-3.5 text-xs text-slate-500 dark:border-white/[0.07] dark:text-slate-400">
                <span>Server ishga tushgan vaqti</span>
                <span className="font-mono tabular-nums">{uptimeDate}</span>
              </div>
            </div>
          </section>
        ) : null}

        {/* Communities & Active Members */}
        <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="font-display text-lg font-bold">Ommabop serverlar va kanallar</h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Kirish uchun bosing
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(stats?.topServers || []).map((srv) => (
                <button
                  key={srv.id}
                  type="button"
                  onClick={() => onSelectServer(srv.id)}
                  className="group flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-[var(--accent)]/60 dark:border-purple-500/15 dark:bg-[#140E2A] dark:hover:border-purple-400/50"
                >
                  <Avatar
                    name={srv.name}
                    src={srv.iconUrl}
                    idForColor={srv.id}
                    size="lg"
                    rounded={srv.kind === 'broadcast' ? 'full' : 'xl'}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-1.5 font-display text-sm font-bold">
                        {srv.kind === 'broadcast' ? (
                          <Radio className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                        ) : (
                          <Hash className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        )}
                        <span className="truncate">{srv.name}</span>
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {srv.description}
                    </p>
                    <div className="mt-2 flex items-center gap-2 text-[11.5px] text-slate-500 tabular-nums dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3 w-3" /> {srv.memberCount} a’zo
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{srv.channelCount} xona</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="font-display text-lg font-bold">Hamjamiyat a’zolari</h2>
              <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                {users.length}
              </span>
            </div>
            <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:divide-purple-500/15 dark:border-purple-500/15 dark:bg-[#140E2A]">
              {onlineUsers.map((u) => {
                const eff = getNameStyleClass(u.nameFont, u.nameEffect);
                return (
                  <button
                    key={u.uid}
                    type="button"
                    onClick={() => onInspectUser(u)}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-purple-500/10"
                  >
                    <Avatar
                      name={u.displayName}
                      src={u.photoURL}
                      animatedPreset={u.animatedAvatar}
                      decoration={u.avatarDecoration}
                      shape={u.avatarShape}
                      size="sm"
                      status={u.status}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1 text-sm font-semibold">
                        <span className={`truncate ${eff}`}>{u.displayName}</span>
                        {u.isCeo ? (
                          <span className="inline-flex shrink-0 items-center gap-0.5 rounded border border-amber-400/60 bg-amber-500/20 px-1 py-0.2 font-mono text-[9px] font-extrabold text-amber-600 uppercase dark:text-amber-300">
                            CEO
                          </span>
                        ) : null}
                        {u.clanBadge ? <ClanBadge badgeId={u.clanBadge} size="xs" /> : null}
                        {u.isVerified ? <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#A78BFA]" /> : null}
                        {u.isPremium ? <Crown className="h-3 w-3 shrink-0 text-amber-500" /> : null}
                      </div>
                      <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {u.statusEmoji ? `${u.statusEmoji} ` : ''}
                        {u.customStatus || `@${u.username}`}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Top Rating Leaderboard (+Rep & Level/XP) */}
        {leaderboard.length > 0 ? (
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-purple-500/15 dark:bg-[#140E2A]">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-purple-500/15">
              <div className="flex items-center gap-2.5">
                <Trophy className="h-5 w-5 text-amber-400" />
                <div>
                  <h2 className="font-display text-base font-bold">Top Reyting (+Rep & Daraja)</h2>
                  <p className="text-xs text-slate-500 dark:text-purple-200/60">
                    Reputatsiya va XP bo‘yicha eng faol ishtirokchilar
                  </p>
                </div>
              </div>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                Top {leaderboard.length}
              </span>
            </div>
            <div className="grid grid-cols-1 divide-y divide-slate-100 md:grid-cols-2 md:divide-y-0 dark:divide-white/[0.06]">
              {leaderboard.slice(0, 8).map((entry, idx) => {
                const eff = getNameStyleClass(entry.user.nameFont, entry.user.nameEffect);
                const rankBadge = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
                return (
                  <button
                    key={entry.user.uid}
                    type="button"
                    onClick={() => onInspectUser(entry.user)}
                    className="flex items-center gap-3 px-6 py-3 text-left transition-colors hover:bg-slate-50 dark:border-b dark:border-white/[0.05] dark:hover:bg-purple-500/10"
                  >
                    <span className="w-7 shrink-0 text-center font-mono text-sm font-bold text-slate-500 dark:text-purple-200">
                      {rankBadge}
                    </span>
                    <Avatar
                      name={entry.user.displayName}
                      src={entry.user.photoURL}
                      animatedPreset={entry.user.animatedAvatar}
                      decoration={entry.user.avatarDecoration}
                      shape={entry.user.avatarShape}
                      size="sm"
                      status={entry.user.status}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1 text-sm font-bold">
                        <span className={`truncate ${eff}`}>{entry.user.displayName}</span>
                        {entry.user.isCeo ? (
                          <span className="inline-flex shrink-0 items-center gap-0.5 rounded border border-amber-400/60 bg-amber-500/20 px-1 font-mono text-[9px] font-extrabold text-amber-600 uppercase dark:text-amber-300">
                            CEO
                          </span>
                        ) : null}
                        {entry.user.isVerified ? <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#A78BFA]" /> : null}
                        {entry.user.isPremium ? <Crown className="h-3 w-3 shrink-0 text-amber-500" /> : null}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        LVL {entry.level} · {entry.xp} XP · {entry.messagesCount} xabar
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-lg px-2 py-1 font-mono text-xs font-extrabold ${
                        entry.repScore > 0
                          ? 'bg-emerald-500/15 text-emerald-500 dark:text-emerald-300'
                          : entry.repScore < 0
                            ? 'bg-rose-500/15 text-rose-500 dark:text-rose-300'
                            : 'bg-slate-100 text-slate-500 dark:bg-white/[0.06] dark:text-slate-300'
                      }`}
                    >
                      {entry.repScore > 0 ? `+${entry.repScore}` : entry.repScore} Rep
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* About & Features + Premium Customization Matrix */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-purple-500/15 dark:bg-[#140E2A]">
            <h2 className="font-display text-lg font-bold">Teledisc haqida</h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Teledisc — Telegram’ning tezkor shaxsiy yozishma, translyatsiya kanallari, golosovoy
              va video krujoklari bilan Discord’ning server arxitekturasi, ovozli xonalari va
              boy profil bezaklarini bitta yengil interfeysda birlashtirgan platforma.
            </p>
            <div className="space-y-3 border-t border-slate-200 pt-4 text-sm dark:border-white/[0.07]">
              <div className="flex items-start gap-3">
                <Mic className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                <div>
                  <div className="font-semibold">Golosovoy va ovozli xonalar</div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Tezlikni 1x / 1.5x / 2x o‘zgartirish va jonli mikrofon ko‘rsatkichi.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Video className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                <div>
                  <div className="font-semibold">Video krujok va fayllar</div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Dumaloq video yozish, drag-and-drop fayl tashlash va katta rasm ko‘rish rejimi.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                <div>
                  <div className="font-semibold">
                    {me.isAdmin ? 'Tezkor boshqaruv va Admin Panel' : 'Tezkor boshqaruv va xavfsiz muloqot'}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {me.isAdmin
                      ? 'Oddiy login+parol orqali kirish, Premium berish, moderatsiya va rasmiy e’lonlar.'
                      : 'Oddiy login+parol orqali tezkor kirish, Steam-uslubidagi profil va shaxsiy sozlamalar.'}
                  </p>
                </div>
              </div>
            </div>
            {me.isAdmin ? (
              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold transition-colors hover:bg-slate-100 dark:border-white/15 dark:hover:bg-white/[0.06]"
                >
                  Admin Panelni ochish
                </button>
              </div>
            ) : null}
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white lg:col-span-7 dark:border-purple-500/15 dark:bg-[#140E2A]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4 dark:border-purple-500/15">
              <div>
                <h2 className="font-display text-lg font-bold">Standart va Premium bezaklar</h2>
                <p className="text-xs text-slate-500 dark:text-purple-200/60">
                  {me.isPremium
                    ? 'Sizda Premium faol — barcha bezaklar ochiq'
                    : 'Premium orqali profil va chat ko‘rinishini to‘liq moslashtiring'}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenSettings}
                className="btn-violet-glow rounded-xl px-4 py-2 text-xs font-semibold text-white whitespace-nowrap"
              >
                Bezaklarni ochish
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-500 dark:border-white/[0.07] dark:text-slate-400">
                  <tr>
                    <th className="px-6 py-3 font-medium">Imkoniyat</th>
                    <th className="px-4 py-3 font-medium">Standart</th>
                    <th className="px-6 py-3 font-medium text-amber-600 dark:text-amber-400">
                      Teledisc Premium
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                  {PREMIUM_MATRIX.map((row) => (
                    <tr key={row.label} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02]">
                      <td className="px-6 py-3 font-medium text-slate-800 dark:text-slate-100">
                        {row.label}
                      </td>
                      <td className="px-4 py-3 text-slate-500 tabular-nums dark:text-slate-400">
                        {row.standard}
                      </td>
                      <td className="px-6 py-3 font-semibold text-amber-600 tabular-nums dark:text-amber-400">
                        {row.premium}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 pb-2 text-xs text-slate-500 dark:border-white/[0.07] dark:text-slate-400">
          <span>Teledisc — Shaxsiy va jamoaviy muloqot platformasi</span>
          <span className="font-mono tabular-nums">Buyruqlar: Ctrl+K · /poll · /dice · /confetti</span>
        </footer>
      </div>
    </div>
  );
}
