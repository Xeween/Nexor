import {
  ArrowLeft,
  Award,
  BadgeCheck,
  Calendar,
  Check,
  Clock,
  Copy,
  Crown,
  Gamepad2,
  Hash,
  Image as ImageIcon,
  ImagePlus,
  MapPin,
  MessageCircle,
  Music,
  Palette,
  Pause,
  Pin,
  Play,
  Radio,
  Send,
  Shield,
  Sparkles,
  Star,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  Video,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../api';
import {
  BANNER_PRESETS,
  PROFILE_BACKGROUNDS,
  PROFILE_FRAMES,
  PROFILE_PARTICLES,
  PROFILE_THEMES,
  SHOWCASE_DIVIDERS,
  type ProfileCommentDoc,
  type UserProfile,
  type UserProfileDetail,
} from '../types';
import { formatJoinDate, formatLastSeen, getNameStyleClass, isGifAsset } from '../utils/formatting';
import { Avatar } from './Avatar';
import { ClanBadge, CLAN_BADGES } from './ClanBadge';
import { CustomBadgePill, RoleTitlePill } from './CustomBadges';

interface ProfilePageViewProps {
  userId: string;
  currentUser: UserProfile;
  fallbackUser?: UserProfile | null;
  onBack: () => void;
  onOpenCustomize: () => void;
  onStartDm: (user: UserProfile) => void;
  onSelectServer: (serverId: string) => void;
  refreshTrigger?: number;
}

const PARTICLE_SLOTS = [
  { left: '3%', top: '12%', size: '18px', dur: '7.5s', delay: '0s' },
  { left: '7%', top: '34%', size: '14px', dur: '6.2s', delay: '1.1s' },
  { left: '2%', top: '58%', size: '20px', dur: '8.4s', delay: '0.4s' },
  { left: '8%', top: '78%', size: '15px', dur: '7.0s', delay: '2.0s' },
  { left: '14%', top: '20%', size: '12px', dur: '9.1s', delay: '0.8s' },
  { left: '91%', top: '14%', size: '18px', dur: '7.8s', delay: '0.3s' },
  { left: '95%', top: '36%', size: '16px', dur: '6.6s', delay: '1.5s' },
  { left: '89%', top: '54%', size: '13px', dur: '8.7s', delay: '0.7s' },
  { left: '94%', top: '76%', size: '19px', dur: '7.1s', delay: '1.8s' },
  { left: '84%', top: '86%', size: '14px', dur: '9.0s', delay: '2.4s' },
  { left: '22%', top: '8%', size: '12px', dur: '8.2s', delay: '1.3s' },
  { left: '76%', top: '9%', size: '14px', dur: '7.3s', delay: '0.6s' },
  { left: '46%', top: '4%', size: '11px', dur: '6.9s', delay: '1.9s' },
  { left: '52%', top: '90%', size: '13px', dur: '8.1s', delay: '0.5s' },
];

export function ProfilePageView({
  userId,
  currentUser,
  fallbackUser,
  onBack,
  onOpenCustomize,
  onStartDm,
  onSelectServer,
  refreshTrigger = 0,
}: ProfilePageViewProps) {
  const [detail, setDetail] = useState<UserProfileDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<{ url: string; name: string } | null>(null);
  const [copiedUser, setCopiedUser] = useState(false);
  const [brokenUrls, setBrokenUrls] = useState<Set<string>>(() => new Set());
  const markBroken = useCallback((url: string) => {
    if (!url) return;
    setBrokenUrls((prev) => {
      if (prev.has(url)) return prev;
      const next = new Set(prev);
      next.add(url);
      return next;
    });
  }, []);

  // Steam wall comments
  const [commentText, setCommentText] = useState('');
  const [postingComment, setPostingComment] = useState(false);
  const [repBusy, setRepBusy] = useState(false);
  const [friendBusy, setFriendBusy] = useState(false);

  // Real Audio player state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);

  // Entrance effect & cursor trail
  const [showIntro, setShowIntro] = useState(true);
  const [cursorTrails, setCursorTrails] = useState<
    { id: number; x: number; y: number; glyph: string }[]
  >([]);
  const lastTrailRef = useRef(0);
  const trailSeqRef = useRef(0);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    api
      .getUserProfile(userId)
      .then((res) => {
        if (!cancelled) setDetail(res);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Profil yuklanmadi');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [userId, refreshTrigger, currentUser.updatedAt]);

  useEffect(() => {
    setShowIntro(true);
    setIsPlaying(false);
    setAudioProgress(0);
    setBrokenUrls(new Set());
    const t = window.setTimeout(() => setShowIntro(false), 1200);
    return () => window.clearTimeout(t);
  }, [userId]);

  const user =
    detail?.user ||
    (fallbackUser?.uid === userId ? fallbackUser : currentUser.uid === userId ? currentUser : null);

  const particleSet = useMemo(() => {
    const rawId = user?.profileParticles || 'sakura';
    const id = !user?.isCeo && rawId === 'ghoul' ? 'sakura' : rawId;
    return PROFILE_PARTICLES.find((p) => p.id === id) || PROFILE_PARTICLES[0];
  }, [user?.profileParticles, user?.isCeo]);

  const cursorEffect = user?.profileCursorEffect || 'none';
  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (cursorEffect === 'none') return;
      const now = performance.now();
      if (now - lastTrailRef.current < 55) return;
      lastTrailRef.current = now;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const glyphPool =
        cursorEffect === 'sakura_petals'
          ? ['🌸', '♡', '✧']
          : cursorEffect === 'ghoul_red'
            ? ['†', '死', '✦']
            : cursorEffect === 'neon_ring'
              ? ['○']
              : ['✦', '✧', '⋆'];
      const id = ++trailSeqRef.current;
      const glyph = glyphPool[id % glyphPool.length];
      setCursorTrails((prev) => [...prev.slice(-14), { id, x, y, glyph }]);
      window.setTimeout(() => {
        setCursorTrails((prev) => prev.filter((p) => p.id !== id));
      }, 680);
    },
    [cursorEffect],
  );

  const toggleAudio = () => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  if (!user) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#06040A] text-purple-200">
        {loading ? 'Profil yuklanmoqda...' : error || 'Foydalanuvchi topilmadi'}
      </div>
    );
  }

  const isMe = user.uid === currentUser.uid;
  const allowCeoStyle = Boolean(user.isCeo);
  const isCeoGhoul =
    allowCeoStyle && (user.profileBg === 'ghoul_bg' || user.profileTheme === 'ghoul');
  const accent = user.profileAccentColor || user.themeAccent || '#EC4899';
  const safeBgId = !allowCeoStyle && user.profileBg === 'ghoul_bg' ? 'obsidian' : user.profileBg;
  const safeBannerId = !allowCeoStyle && user.bannerStyle === 'ghoul_banner' ? 'obsidian' : user.bannerStyle;
  const safeThemeId = !allowCeoStyle && user.profileTheme === 'ghoul' ? 'clean' : user.profileTheme;
  const safeFrameId = !allowCeoStyle && user.profileFrame === 'ghoul_card' ? 'none' : user.profileFrame;
  const safeDividerId = !allowCeoStyle && user.showcaseDivider === 'ghoul' ? 'sakura' : user.showcaseDivider;
  const bgObj = PROFILE_BACKGROUNDS.find((b) => b.id === safeBgId) || PROFILE_BACKGROUNDS[0];
  const bannerObj = BANNER_PRESETS.find((b) => b.id === safeBannerId) || BANNER_PRESETS[0];
  const rawBannerImg = user.bannerUrl || bannerObj.image || '';
  const bannerImg = rawBannerImg && !brokenUrls.has(rawBannerImg) ? rawBannerImg : '';
  const nameCls = getNameStyleClass(
    !allowCeoStyle && user.nameFont === 'ghoul' ? 'default' : user.nameFont,
    !allowCeoStyle && user.nameEffect === 'ghoul_glitch' ? 'solid' : user.nameEffect,
  );
  const pTheme = PROFILE_THEMES.find((t) => t.id === safeThemeId) || PROFILE_THEMES[0];
  const pFrame = PROFILE_FRAMES.find((f) => f.id === safeFrameId) || PROFILE_FRAMES[0];
  const dividerObj = SHOWCASE_DIVIDERS.find((d) => d.id === (safeDividerId || 'sakura')) || SHOWCASE_DIVIDERS[0];
  const layout = user.profileLayout || 'showcase';
  const showcases =
    Array.isArray(user.profileShowcases) && user.profileShowcases.length > 0
      ? user.profileShowcases
      : ['artwork', 'items', 'guide', 'stats', 'badges', 'bio', 'servers', 'media'];
  const opacityVal = Math.max(55, Math.min(100, user.profileOpacity ?? 82)) / 100;
  const cardSurfaceStyle: React.CSSProperties = {
    backgroundColor: `rgba(8, 6, 12, ${opacityVal})`,
    borderColor: `${accent}33`,
  };

  const stats = detail?.stats;
  const levelPct = stats
    ? Math.min(100, Math.round((stats.currentLevelXp / Math.max(1, stats.nextLevelXp)) * 100))
    : 0;
  const clanMeta = CLAN_BADGES.find((b) => b.id === user.clanBadge);

  const showArtwork = showcases.includes('artwork');
  const showItems = showcases.includes('items');
  const showGuide = showcases.includes('guide');
  const showStats = showcases.includes('stats');
  const showBadges = showcases.includes('badges');
  const showBio = showcases.includes('bio');
  const showServers = showcases.includes('servers');
  const showMedia = showcases.includes('media');

  const isOnline = user.status === 'online';
  const lastSeenText = formatLastSeen(user.status, user.lastSeenAt);

  const itemsList =
    Array.isArray(user.showcaseItems) && user.showcaseItems.length > 0
      ? user.showcaseItems
      : ['💖', '🌸', '✨', '🌙', '💎'];
  const sideArt = Array.isArray(user.artworkSideUrls)
    ? user.artworkSideUrls.filter((u) => Boolean(u) && !brokenUrls.has(u)).slice(0, 3)
    : [];
  const rawMainArt = user.artworkMainUrl || bannerImg;
  const mainArt = rawMainArt && !brokenUrls.has(rawMainArt) ? rawMainArt : '';
  const totalOwnedCount =
    (stats?.messagesCount ?? 0) +
    (stats?.reactionsReceived ?? 0) * 3 +
    (stats?.fileCount ?? 0) * 5 +
    (stats?.level ?? 1) * 12;

  const achievements = [
    user.isCeo
      ? { label: 'Founder & CEO', icon: Crown, color: 'text-amber-200 bg-amber-500/25 border-amber-400/60 shadow-[0_0_14px_rgba(251,191,36,0.35)]' }
      : null,
    user.isPremium
      ? { label: 'Teledisc Premium', icon: Crown, color: 'text-amber-300 bg-amber-500/15 border-amber-500/30' }
      : null,
    user.isVerified
      ? { label: 'Tasdiqlangan', icon: BadgeCheck, color: 'text-sky-300 bg-sky-500/15 border-sky-500/30' }
      : null,
    user.isAdmin
      ? { label: 'Administrator', icon: Shield, color: 'text-rose-300 bg-rose-500/15 border-rose-500/30' }
      : null,
    stats && stats.messagesCount >= 1
      ? { label: 'Faol suhbatdosh', icon: MessageCircle, color: 'text-purple-200 bg-purple-500/15 border-purple-500/30' }
      : null,
    stats && stats.voiceCount + stats.krujokCount >= 1
      ? { label: 'Media ijodkor', icon: Video, color: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30' }
      : null,
    stats && stats.level >= 2
      ? { label: `${stats.level}-daraja`, icon: Award, color: 'text-fuchsia-300 bg-fuchsia-500/15 border-fuchsia-500/30' }
      : null,
  ].filter(Boolean) as { label: string; icon: typeof Crown; color: string }[];

  const profileAwards = [
    { icon: '🏆', title: 'Steam Profil' },
    { icon: '💎', title: 'Koleksioner' },
    { icon: '⚡', title: 'Tezkor a’zo' },
    { icon: '🌟', title: 'Yulduzli' },
  ];

  const steamStatRows = [
    { label: 'Xabarlar', value: stats?.messagesCount ?? 0 },
    { label: 'Ovozli (Golos)', value: stats?.voiceCount ?? 0 },
    { label: 'Krujoklar', value: stats?.krujokCount ?? 0 },
    { label: 'Fayllar / GIF', value: stats?.fileCount ?? 0 },
    { label: 'So‘rovnomalar', value: stats?.pollCount ?? 0 },
    { label: 'Olingan reaksiya', value: stats?.reactionsReceived ?? 0 },
    { label: 'Berilgan reaksiya', value: stats?.reactionsGiven ?? 0 },
    { label: 'Serverlar', value: stats?.serversCount ?? 0 },
  ];

  const introEffect =
    !allowCeoStyle && user.profileIntroEffect === 'ghoul_glitch' ? 'none' : user.profileIntroEffect || 'none';
  const comments: ProfileCommentDoc[] = detail?.comments || [];
  const sortedComments = [...comments].sort(
    (a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || b.createdAt - a.createdAt,
  );
  const repScore = detail?.repScore ?? 0;
  const repPos = detail?.repPos ?? 0;
  const repNeg = detail?.repNeg ?? 0;
  const myRepVote = detail?.myRepVote ?? 0;
  const friendStatus = detail?.friendStatus ?? 'none';
  const friendsCount = detail?.friendsCount ?? 0;

  const handleVoteRep = async (vote: 1 | -1) => {
    if (isMe || repBusy) return;
    setRepBusy(true);
    try {
      const res = await api.voteRep(user.uid, vote);
      setDetail((prev) =>
        prev
          ? {
              ...prev,
              repScore: res.repScore,
              repPos: res.repPos,
              repNeg: res.repNeg,
              myRepVote: res.myRepVote,
            }
          : prev,
      );
    } finally {
      setRepBusy(false);
    }
  };

  const handleFriendAction = async () => {
    if (isMe || friendBusy) return;
    const action =
      friendStatus === 'incoming'
        ? 'accept'
        : friendStatus === 'friends' || friendStatus === 'outgoing'
          ? 'remove'
          : 'request';
    setFriendBusy(true);
    try {
      const res = await api.friendAction(user.uid, action);
      setDetail((prev) =>
        prev
          ? {
              ...prev,
              friendStatus: res.friendStatus,
              friendsCount: res.friendsCount,
            }
          : prev,
      );
    } finally {
      setFriendBusy(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = commentText.trim();
    if (!clean || postingComment) return;
    setPostingComment(true);
    try {
      const res = await api.addProfileComment(user.uid, clean);
      setDetail((prev) => (prev ? { ...prev, comments: [res.comment, ...(prev.comments || [])] } : prev));
      setCommentText('');
    } finally {
      setPostingComment(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      await api.deleteProfileComment(user.uid, commentId);
      setDetail((prev) =>
        prev ? { ...prev, comments: (prev.comments || []).filter((c) => c.id !== commentId) } : prev,
      );
    } catch {}
  };

  const handleTogglePinComment = async (commentId: string) => {
    try {
      const res = await api.togglePinProfileComment(user.uid, commentId);
      setDetail((prev) =>
        prev
          ? {
              ...prev,
              comments: (prev.comments || []).map((c) => (c.id === commentId ? res.comment : c)),
            }
          : prev,
      );
    } catch {}
  };

  const formatAudioTime = (sec: number) => {
    if (!Number.isFinite(sec) || sec <= 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className={`chat-scroll relative h-full w-full overflow-x-hidden overflow-y-auto text-white ${bgObj.className}`}
    >
      {/* Profile Entrance Effect Overlay (runs once per profile visit) */}
      {showIntro && introEffect !== 'none' ? (
        <div
          className="intro-overlay-fade pointer-events-none fixed inset-0 z-40 overflow-hidden"
          aria-hidden="true"
        >
          {introEffect === 'sakura_bloom' ? (
            <div className="h-full w-full bg-gradient-to-b from-pink-500/25 via-transparent to-purple-900/20">
              {['8%', '22%', '38%', '54%', '69%', '82%', '91%'].map((left, idx) => (
                <span
                  key={left}
                  className="intro-sakura-petal absolute top-0 text-2xl"
                  style={{ left, animationDelay: `${idx * 60}ms` }}
                >
                  {idx % 2 === 0 ? '🌸' : '♡'}
                </span>
              ))}
            </div>
          ) : introEffect === 'ghoul_glitch' ? (
            <div
              className="intro-glitch-layer h-full w-full"
              style={{
                background:
                  'repeating-linear-gradient(0deg, rgba(220,38,38,0.22) 0px, rgba(220,38,38,0.22) 3px, rgba(0,0,0,0.45) 3px, rgba(0,0,0,0.45) 7px)',
              }}
            />
          ) : introEffect === 'scanline' ? (
            <div className="relative h-full w-full bg-black/35">
              <div
                className="intro-scan-beam h-24 w-full"
                style={{
                  background: `linear-gradient(to bottom, transparent, ${accent}66, transparent)`,
                }}
              />
            </div>
          ) : (
            <div
              className="h-full w-full"
              style={{
                background: `radial-gradient(circle at center, ${accent}55, #05030A 80%)`,
              }}
            />
          )}
        </div>
      ) : null}

      {/* Custom Cursor Trail Layer */}
      {cursorTrails.length > 0 ? (
        <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden" aria-hidden="true">
          {cursorTrails.map((pt) =>
            cursorEffect === 'neon_ring' ? (
              <span
                key={pt.id}
                className="cursor-particle-ring absolute h-6 w-6 rounded-full border"
                style={{
                  left: pt.x,
                  top: pt.y,
                  borderColor: accent,
                  boxShadow: `0 0 12px ${accent}`,
                }}
              />
            ) : (
              <span
                key={pt.id}
                className="cursor-particle absolute select-none text-sm font-bold"
                style={{
                  left: pt.x,
                  top: pt.y,
                  color: cursorEffect === 'ghoul_red' ? '#EF4444' : accent,
                  textShadow: `0 0 10px ${cursorEffect === 'ghoul_red' ? '#EF4444' : accent}`,
                }}
              >
                {pt.glyph}
              </span>
            ),
          )}
        </div>
      ) : null}

      {/* Dynamic free-color ambient glow orbs */}
      <div
        className="ambient-orb-1 pointer-events-none absolute -top-24 -left-20 h-80 w-80 rounded-full blur-3xl"
        style={{ backgroundColor: isCeoGhoul ? 'rgba(239,68,68,0.34)' : `${accent}2E` }}
      />
      <div
        className="ambient-orb-2 pointer-events-none absolute right-0 bottom-8 h-96 w-96 rounded-full blur-3xl"
        style={{ backgroundColor: isCeoGhoul ? 'rgba(153,27,27,0.32)' : `${accent}24` }}
      />
      {isCeoGhoul ? (
        <div
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 0%, rgba(239,68,68,0.22), transparent 52%), repeating-linear-gradient(0deg, rgba(255,255,255,0.018) 0px, rgba(255,255,255,0.018) 1px, transparent 1px, transparent 6px)',
          }}
        />
      ) : null}

      {/* Steam-style floating ambient glyphs (sakura, ZXC ghoul, sparkles, stars) */}
      {particleSet.glyphs.length > 0 ? (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {PARTICLE_SLOTS.map((slot, idx) => (
            <span
              key={idx}
              className="steam-glyph absolute select-none font-mono font-bold"
              style={
                {
                  left: slot.left,
                  top: slot.top,
                  fontSize: slot.size,
                  color: accent,
                  textShadow: `0 0 12px ${accent}, 0 0 22px ${accent}88`,
                  '--dur': slot.dur,
                  '--delay': slot.delay,
                } as React.CSSProperties
              }
            >
              {particleSet.glyphs[idx % particleSet.glyphs.length]}
            </span>
          ))}
        </div>
      ) : null}

      <div className="pointer-events-none absolute inset-0 min-h-full bg-gradient-to-b from-black/10 via-black/25 to-black/65" />

      <div className="relative z-10 mx-auto w-full max-w-5xl px-4 py-6 sm:px-7 sm:py-7">
        {/* Top bar */}
        <div className="mb-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-black/45 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/15"
          >
            <ArrowLeft className="h-4 w-4" />
            Orqaga
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {isMe ? (
              <button
                type="button"
                onClick={onOpenCustomize}
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-lg transition-transform hover:scale-[1.02]"
                style={{
                  background: `linear-gradient(135deg, ${accent}, ${accent}AA)`,
                  boxShadow: `0 0 22px ${accent}55`,
                }}
              >
                <Palette className="h-4 w-4" />
                Steam Studiya / Vitrinani bezash
              </button>
            ) : (
              <>
                <button
                  type="button"
                  disabled={friendBusy}
                  onClick={handleFriendAction}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
                    friendStatus === 'friends'
                      ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200 hover:bg-rose-500/20 hover:text-rose-200'
                      : friendStatus === 'incoming'
                        ? 'border-amber-400/50 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
                        : friendStatus === 'outgoing'
                          ? 'border-white/20 bg-white/10 text-white/80 hover:bg-white/15'
                          : 'border-white/20 bg-black/45 text-white hover:bg-white/15'
                  }`}
                >
                  {friendStatus === 'friends' ? (
                    <>
                      <UserCheck className="h-4 w-4" /> Do‘st ✓
                    </>
                  ) : friendStatus === 'incoming' ? (
                    <>
                      <UserPlus className="h-4 w-4" /> Qabul qilish
                    </>
                  ) : friendStatus === 'outgoing' ? (
                    <>
                      <Clock className="h-3.5 w-3.5" /> So‘rov yuborilgan
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4" /> Do‘st qo‘shish
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onStartDm(user)}
                  className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-lg transition-transform hover:scale-[1.02]"
                  style={{
                    background: `linear-gradient(135deg, ${accent}, ${accent}AA)`,
                    boxShadow: `0 0 22px ${accent}55`,
                  }}
                >
                  <MessageCircle className="h-4 w-4" />
                  Xabar yozish
                </button>
              </>
            )}
          </div>
        </div>

        {/* Steam Main Translucent Canvas */}
        <div
          className={`overflow-hidden rounded-3xl border p-5 backdrop-blur-xl sm:p-7 ${pFrame.className}`}
          style={{
            backgroundColor: `rgba(6, 4, 10, ${opacityVal})`,
            borderColor: isCeoGhoul
              ? 'rgba(248, 113, 113, 0.85)'
              : user.isCeo
                ? 'rgba(251, 191, 36, 0.72)'
                : `${accent}44`,
            boxShadow: isCeoGhoul
              ? '0 0 56px rgba(239, 68, 68, 0.36), inset 0 0 36px rgba(185, 28, 28, 0.22)'
              : user.isCeo
                ? '0 0 42px rgba(251, 191, 36, 0.24), inset 0 0 28px rgba(245, 158, 11, 0.12)'
                : undefined,
          }}
        >
          {/* Exclusive Founder & CEO Golden Ribbon */}
          {user.isCeo ? (
            <div
              className={`relative z-10 -mx-5 -mt-5 mb-5 flex flex-wrap items-center justify-between gap-2 border-b px-5 py-2.5 sm:-mx-7 sm:-mt-7 sm:px-7 ${
                isCeoGhoul
                  ? 'border-red-500/55 bg-gradient-to-r from-[#1A0305]/95 via-[#7F1D1D]/85 to-[#1A0305]/95'
                  : 'border-amber-400/45 bg-gradient-to-r from-[#2D1A03]/95 via-[#78350F]/85 to-[#2D1A03]/95'
              }`}
            >
              <div
                className={`flex items-center gap-2 text-xs font-extrabold tracking-[0.18em] uppercase ${
                  isCeoGhoul ? 'text-red-100' : 'text-amber-200'
                }`}
              >
                <Crown
                  className={`h-4 w-4 ${
                    isCeoGhoul
                      ? 'text-red-400 drop-shadow-[0_0_8px_rgba(239,68,68,0.95)]'
                      : 'text-amber-300 drop-shadow-[0_0_8px_rgba(251,191,36,0.9)]'
                  }`}
                />
                <span>{user.customTitle || 'Founder & CEO'}</span>
              </div>
              <span
                className={`rounded-md border px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider uppercase ${
                  isCeoGhoul
                    ? 'border-red-400/55 bg-red-500/20 text-red-100'
                    : 'border-amber-300/40 bg-amber-400/15 text-amber-200'
                }`}
              >
                {isCeoGhoul ? 'CEO · ZXC GHOUL 1000-7' : 'Teledisc Asoschisi'}
              </span>
            </div>
          ) : null}

          {/* Optional thin profile banner strip when custom banner is uploaded */}
          <div className={`relative -mx-5 ${user.isCeo ? 'mt-0' : '-mt-5'} mb-5 h-32 overflow-hidden sm:-mx-7 ${user.isCeo ? 'sm:mt-0' : 'sm:-mt-7'} sm:h-44 ${bannerObj.className}`}>
            {bannerImg ? (
              <img
                src={bannerImg}
                alt="Profil banneri"
                referrerPolicy="no-referrer"
                onError={() => markBroken(bannerImg)}
                className="h-full w-full object-cover"
              />
            ) : null}
            <div className="absolute inset-0 bg-gradient-to-t from-[#06040A] via-black/35 to-transparent" />
            {isGifAsset(bannerImg) ? (
              <span
                className="absolute top-3 left-4 rounded px-2 py-0.5 font-mono text-[10px] font-bold backdrop-blur-xs"
                style={{ backgroundColor: 'rgba(0,0,0,0.65)', color: accent }}
              >
                GIF BANNER
              </span>
            ) : null}
          </div>

          {/* Steam Header Row: Avatar + Name/Divider + Level Octagon */}
          <div
            className={`relative -mt-14 flex flex-col gap-5 border-b pb-6 sm:-mt-16 ${
              layout === 'centered'
                ? 'items-center text-center'
                : 'lg:flex-row lg:items-end lg:justify-between'
            }`}
            style={{ borderColor: `${accent}28` }}
          >
            <div
              className={`flex flex-col gap-4 ${
                layout === 'centered' ? 'items-center' : 'sm:flex-row sm:items-end'
              }`}
            >
              <div
                className="relative shrink-0 rounded-full bg-[#06040A] p-1.5 shadow-2xl"
                style={{ boxShadow: `0 0 28px ${accent}40` }}
              >
                <Avatar
                  name={user.displayName}
                  src={user.photoURL}
                  idForColor={user.uid}
                  animatedPreset={user.animatedAvatar}
                  decoration={user.avatarDecoration}
                  shape={user.avatarShape}
                  size="3xl"
                  status={user.status}
                />
                {isGifAsset(user.photoURL) ? (
                  <span
                    className="absolute top-1 left-1 z-20 rounded px-1.5 py-0.5 font-mono text-[9px] font-bold"
                    style={{ backgroundColor: 'rgba(0,0,0,0.8)', color: accent }}
                  >
                    GIF
                  </span>
                ) : null}
              </div>

              <div className="min-w-0 pb-1">
                <div
                  className={`flex flex-wrap items-center gap-2 ${
                    layout === 'centered' ? 'justify-center' : ''
                  }`}
                >
                  <h1 className={`text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl ${nameCls}`}>
                    {user.displayName}
                  </h1>
                  {user.isCeo ? (
                    <span className="inline-flex items-center gap-1 rounded-md border border-amber-300/60 bg-gradient-to-r from-amber-500/30 to-yellow-400/20 px-2 py-0.5 font-mono text-[10px] font-extrabold tracking-wider text-amber-200 uppercase shadow-[0_0_12px_rgba(251,191,36,0.45)]">
                      <Crown className="h-3 w-3 text-amber-300" />
                      CEO
                    </span>
                  ) : null}
                  {user.customTitle && (!user.isCeo || user.customTitle !== 'Founder & CEO') ? (
                    <RoleTitlePill title={user.customTitle} accent={accent} size="sm" onDark />
                  ) : null}
                  {user.clanBadge ? (
                    <ClanBadge badgeId={user.clanBadge} badgeTag={user.badgeTag} size="md" showLabel />
                  ) : null}
                  {user.isVerified ? <BadgeCheck className="h-5 w-5 text-sky-400" /> : null}
                  {user.isPremium ? <Crown className="h-5 w-5 text-amber-400" /> : null}
                  {user.isAdmin ? <Shield className="h-5 w-5 text-rose-400" /> : null}
                </div>

                <div
                  className={`mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-white/75 ${
                    layout === 'centered' ? 'justify-center' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(`@${user.username}`).catch(() => {});
                      setCopiedUser(true);
                      setTimeout(() => setCopiedUser(false), 1800);
                    }}
                    title="@username nusxalash"
                    className="inline-flex items-center gap-1 rounded-md px-1 py-0.5 font-mono transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <span>@{user.username}</span>
                    {copiedUser ? (
                      <Check className="h-3 w-3 text-emerald-400" />
                    ) : (
                      <Copy className="h-3 w-3 opacity-60" />
                    )}
                  </button>
                  {copiedUser ? <span className="text-[11px] text-emerald-400">Nusxalandi!</span> : null}
                  {user.pronouns ? <span>· {user.pronouns}</span> : null}
                  {user.location ? (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" style={{ color: accent }} />
                      {user.location}
                    </span>
                  ) : null}
                </div>

                {/* Steam-style decorative divider + custom status */}
                {dividerObj.text ? (
                  <p
                    className="mt-2 select-none font-mono text-[11px] tracking-wider opacity-90"
                    style={{ color: accent, textShadow: `0 0 10px ${accent}88` }}
                  >
                    {dividerObj.text}
                  </p>
                ) : null}

                {(user.customStatus || user.statusEmoji || user.favoriteActivity) ? (
                  <div
                    className={`mt-2 flex flex-wrap items-center gap-2 text-xs ${
                      layout === 'centered' ? 'justify-center' : ''
                    }`}
                  >
                    {user.customStatus || user.statusEmoji ? (
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1 font-medium text-white/90">
                        {user.statusEmoji ? <span>{user.statusEmoji}</span> : null}
                        <span>{user.customStatus}</span>
                      </span>
                    ) : null}
                    {user.favoriteActivity ? (
                      <span
                        className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-white/90"
                        style={{ borderColor: `${accent}44`, backgroundColor: `${accent}18` }}
                      >
                        <Gamepad2 className="h-3.5 w-3.5" style={{ color: accent }} />
                        {user.favoriteActivity}
                      </span>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </div>

            {/* Steam Octagon Level Badge + Featured XP */}
            <div className="flex shrink-0 flex-col items-start gap-2.5 lg:items-end">
              <div className="flex items-center gap-2.5">
                <span className="font-display text-lg font-medium tracking-wide text-white/90">Level</span>
                <div
                  className="flex h-11 min-w-11 items-center justify-center rounded-full border-2 px-2 font-mono text-base font-extrabold text-white"
                  style={{
                    borderColor: accent,
                    backgroundColor: `${accent}20`,
                    boxShadow: `0 0 18px ${accent}66`,
                  }}
                >
                  {stats?.level ?? 1}
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2">
                {user.clanBadge ? (
                  <ClanBadge badgeId={user.clanBadge} size="md" />
                ) : (
                  <span className="text-xl">⚡</span>
                )}
                <div className="min-w-[112px]">
                  <div className="flex justify-between text-[11px] font-semibold">
                    <span className="truncate text-white/90">{clanMeta?.label || 'Faol a’zo'}</span>
                    <span className="font-mono tabular-nums" style={{ color: accent }}>
                      {stats?.xp ?? 0} XP
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      style={{
                        width: `${Math.max(5, levelPct)}%`,
                        backgroundColor: accent,
                        boxShadow: `0 0 10px ${accent}`,
                      }}
                      className="h-full rounded-full transition-all duration-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Two-Column Steam Showcase Grid */}
          <div
            className={`mt-6 grid grid-cols-1 gap-6 ${
              layout === 'showcase' ? 'lg:grid-cols-12' : ''
            }`}
          >
            {/* Left Main Showcase Column */}
            <div className={`space-y-5 ${layout === 'showcase' ? 'lg:col-span-8' : ''}`}>
              {/* 1. ARTWORK SHOWCASE (Matches wide anime eyes image in reference!) */}
              {showArtwork ? (
                <section className="overflow-hidden rounded-2xl border p-3.5" style={cardSurfaceStyle}>
                  <div className="mb-2.5 flex items-center justify-between">
                    <h2 className="flex items-center gap-2 text-xs font-semibold tracking-wider text-white/90 uppercase">
                      <ImagePlus className="h-3.5 w-3.5" style={{ color: accent }} />
                      Artwork vitrinasi
                    </h2>
                    {isMe ? (
                      <button
                        type="button"
                        onClick={onOpenCustomize}
                        className="text-[11px] font-semibold transition-opacity hover:opacity-80"
                        style={{ color: accent }}
                      >
                        Rasm / GIF almashtirish →
                      </button>
                    ) : null}
                  </div>

                  {mainArt ? (
                    <div
                      className={`grid gap-2 ${
                        sideArt.length > 0 ? 'grid-cols-1 sm:h-64 sm:grid-cols-12' : 'grid-cols-1'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setLightbox({ url: mainArt, name: `${user.displayName} — Artwork` })}
                        className={`group relative overflow-hidden rounded-xl border bg-black/50 ${
                          sideArt.length > 0 ? 'h-52 sm:col-span-9 sm:h-full' : 'h-52 w-full sm:h-64'
                        }`}
                        style={{ borderColor: `${accent}44` }}
                      >
                        <img
                          src={mainArt}
                          alt="Artwork Showcase"
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() => markBroken(mainArt)}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        {isGifAsset(mainArt) ? (
                          <span className="absolute right-2 bottom-2 rounded bg-black/75 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-white">
                            GIF
                          </span>
                        ) : null}
                      </button>

                      {sideArt.length > 0 ? (
                        <div className="grid grid-cols-3 gap-2 sm:col-span-3 sm:h-full sm:grid-cols-1 sm:grid-rows-3">
                          {sideArt.map((url, idx) => (
                            <button
                              key={url + idx}
                              type="button"
                              onClick={() => setLightbox({ url, name: `Artwork #${idx + 1}` })}
                              className="group relative h-20 min-h-0 overflow-hidden rounded-xl border bg-black/50 sm:h-full"
                              style={{ borderColor: `${accent}33` }}
                            >
                              <img
                                src={url}
                                alt={`Artwork ${idx + 1}`}
                                loading="lazy"
                                decoding="async"
                                referrerPolicy="no-referrer"
                                onError={() => markBroken(url)}
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                              />
                              {isGifAsset(url) ? (
                                <span className="absolute right-1 bottom-1 rounded bg-black/75 px-1 py-0.2 font-mono text-[8.5px] font-bold text-cyan-200">
                                  GIF
                                </span>
                              ) : null}
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => isMe && onOpenCustomize()}
                      className="flex h-36 w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed text-center text-xs text-white/60 transition-colors hover:bg-white/[0.03]"
                      style={{ borderColor: `${accent}44` }}
                    >
                      <ImagePlus className="h-6 w-6 opacity-75" style={{ color: accent }} />
                      <span>
                        {isMe
                          ? 'Vitrina rasmi yoki GIF yuklash uchun Steam Studiyani oching'
                          : 'Artwork vitrinasi hali bo‘sh'}
                      </span>
                    </button>
                  )}

                  {dividerObj.text ? (
                    <div
                      className="mt-3 text-center font-mono text-[10.5px] tracking-widest opacity-80"
                      style={{ color: accent }}
                    >
                      {dividerObj.text}
                    </div>
                  ) : null}
                </section>
              ) : null}

              {/* 2. ITEM SHOWCASE (Matches 5 glowing icons + big counter in reference!) */}
              {showItems ? (
                <section className="rounded-2xl border p-5" style={cardSurfaceStyle}>
                  <h2 className="mb-4 text-xs font-semibold tracking-wider text-white/85 uppercase">
                    Item Showcase
                  </h2>
                  <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                    <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
                      {itemsList.slice(0, 5).map((item, idx) => (
                        <div
                          key={idx}
                          className="flex h-14 w-14 items-center justify-center rounded-2xl border bg-black/50 text-2xl transition-transform hover:scale-110"
                          style={{
                            borderColor: `${accent}55`,
                            boxShadow: `0 0 18px ${accent}33, inset 0 0 12px ${accent}1A`,
                          }}
                        >
                          {item}
                        </div>
                      ))}
                    </div>
                    <div className="shrink-0 text-center sm:text-right">
                      <div className="font-mono text-3xl font-extrabold tabular-nums text-white" style={{ textShadow: `0 0 16px ${accent}66` }}>
                        {totalOwnedCount.toLocaleString('en-US')}
                      </div>
                      <div className="text-[11px] font-medium text-white/60">To‘plangan ochko</div>
                    </div>
                  </div>
                </section>
              ) : null}

              {/* 3. FAVORITE GUIDE / QUOTE CARD */}
              {showGuide && (user.featuredGuideTitle || user.featuredGuideNote || isMe) ? (
                <section className="rounded-2xl border p-5" style={cardSurfaceStyle}>
                  <h2 className="mb-3 text-xs font-semibold tracking-wider text-white/85 uppercase">
                    Sevimli karta / Iqtibos
                  </h2>
                  <div className="flex items-center gap-4">
                    <div
                      className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border bg-black/60 text-3xl"
                      style={{
                        borderColor: `${accent}66`,
                        boxShadow: `0 0 24px ${accent}44`,
                      }}
                    >
                      {isCeoGhoul ? '†' : user.isCeo ? '👑' : itemsList[0] || '🌙'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-display text-base font-bold text-white">
                        {user.featuredGuideTitle || 'Sevimli iqtibos yoki anime nomi'}
                      </div>
                      <div className="mt-0.5 text-xs text-white/70">
                        {user.featuredGuideNote ||
                          (isMe ? 'Steam Studiyadan o‘zingizning shioringiz yoki sevimli qo‘llanmangizni yozing!' : `@${user.username}`)}
                      </div>
                      <div className="mt-2 flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            className="h-3.5 w-3.5 fill-current"
                            style={{ color: accent }}
                          />
                        ))}
                        <span className="ml-1.5 font-mono text-[11px] text-white/60">
                          {stats?.reactionsReceived ?? 0} baho
                        </span>
                      </div>
                    </div>
                  </div>
                </section>
              ) : null}

              {/* 4. BIO & TAGS */}
              {showBio ? (
                <section className="rounded-2xl border p-5" style={cardSurfaceStyle}>
                  <h2 className="mb-2.5 text-xs font-semibold tracking-wider text-white/85 uppercase">
                    Haqida
                  </h2>
                  <p className="text-sm leading-relaxed text-white/85">
                    {user.bio || 'Bu foydalanuvchi hali o‘zi haqida ma’lumot yozmagan.'}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-white/65">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" style={{ color: accent }} />
                      Qo‘shilgan: <span className="font-mono text-white/85">{formatJoinDate(user.createdAt)}</span>
                    </span>
                    {user.lastSeenAt ? (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" style={{ color: accent }} />
                        {lastSeenText}
                      </span>
                    ) : null}
                  </div>
                  {user.profileTags && user.profileTags.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {user.profileTags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-lg border px-2.5 py-1 text-xs font-semibold"
                          style={{
                            borderColor: `${accent}44`,
                            backgroundColor: `${accent}18`,
                            color: '#FFFFFF',
                          }}
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </section>
              ) : null}

              {/* 5. MEDIA GALLERY */}
              {showMedia ? (
                <section className="rounded-2xl border p-5" style={cardSurfaceStyle}>
                  <h2 className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-wider text-white/85 uppercase">
                    <ImageIcon className="h-3.5 w-3.5" style={{ color: accent }} />
                    Chat rasmlari va GIF galereyasi
                  </h2>
                  {detail && detail.recentMedia.filter((m) => !brokenUrls.has(m.url)).length > 0 ? (
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {detail.recentMedia
                        .filter((m) => !brokenUrls.has(m.url))
                        .map((m) => (
                          <button
                            key={m.messageId}
                            type="button"
                            onClick={() => setLightbox({ url: m.url, name: m.name })}
                            className="group relative aspect-square overflow-hidden rounded-xl border border-white/10 bg-black/50"
                          >
                            <img
                              src={m.url}
                              alt={m.name}
                              loading="lazy"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              onError={() => markBroken(m.url)}
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                            {isGifAsset(m.url, m.mimeType) ? (
                              <span className="absolute right-1.5 bottom-1.5 rounded bg-black/75 px-1.5 py-0.5 font-mono text-[9px] font-bold text-cyan-300">
                                GIF
                              </span>
                            ) : null}
                          </button>
                        ))}
                    </div>
                  ) : (
                    <p className="text-xs text-white/55">
                      Hali ulashilgan rasm yoki GIF topilmadi. Chatga media tashlasangiz shu yerda ko‘rinadi!
                    </p>
                  )}
                </section>
              ) : null}
              {/* 6. STEAM PROFILE WALL (Comments / Izohlar) */}
              <section className="rounded-2xl border p-5" style={cardSurfaceStyle}>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-xs font-semibold tracking-wider text-white/90 uppercase">
                    <MessageCircle className="h-3.5 w-3.5" style={{ color: accent }} />
                    Profil devori / Izohlar
                  </h2>
                  <span className="font-mono text-xs text-white/60">{comments.length} ta izoh</span>
                </div>

                <form onSubmit={handleAddComment} className="mb-4 flex gap-2">
                  <input
                    type="text"
                    maxLength={400}
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="+Rep yoki profilga izoh qoldiring..."
                    className="min-w-0 flex-1 rounded-xl border border-white/15 bg-black/45 px-3.5 py-2 text-xs text-white placeholder:text-white/40 focus:border-white/40 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={postingComment || !commentText.trim()}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white transition-transform hover:scale-[1.02] disabled:opacity-40"
                    style={{ background: `linear-gradient(135deg, ${accent}, ${accent}AA)` }}
                  >
                    <Send className="h-3.5 w-3.5" />
                    Yuborish
                  </button>
                </form>

                {sortedComments.length > 0 ? (
                  <div className="space-y-2.5">
                    {sortedComments.map((c) => {
                      const canPin = isMe || currentUser.isAdmin;
                      const canDelete = c.authorId === currentUser.uid || isMe || currentUser.isAdmin;
                      const cNameStyle = getNameStyleClass(c.authorNameFont, c.authorNameEffect);
                      return (
                        <div
                          key={c.id}
                          className="rounded-xl border border-white/10 bg-black/40 p-3"
                          style={c.pinned ? { borderColor: `${accent}77` } : undefined}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-2.5">
                              <Avatar
                                name={c.authorName}
                                src={c.authorAvatar}
                                animatedPreset={c.authorPreset}
                                decoration={c.authorDecoration}
                                size="sm"
                              />
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className={`truncate text-xs font-bold ${cNameStyle}`}>
                                    {c.authorName}
                                  </span>
                                  {c.pinned ? (
                                    <span
                                      className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[9.5px] font-bold"
                                      style={{ backgroundColor: `${accent}25`, color: accent }}
                                    >
                                      <Pin className="h-2.5 w-2.5" /> Qadalgan
                                    </span>
                                  ) : null}
                                </div>
                                <div className="font-mono text-[10px] text-white/45">
                                  @{c.authorUsername} ·{' '}
                                  {new Date(c.createdAt).toLocaleString('uz-UZ', {
                                    day: 'numeric',
                                    month: 'short',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </div>
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-1">
                              {canPin ? (
                                <button
                                  type="button"
                                  title={c.pinned ? 'Qadashni olish' : 'Izohni qadash'}
                                  onClick={() => handleTogglePinComment(c.id)}
                                  className={`rounded-lg p-1.5 transition-colors hover:bg-white/10 ${
                                    c.pinned ? 'text-amber-300' : 'text-white/50 hover:text-white'
                                  }`}
                                >
                                  <Pin className="h-3.5 w-3.5" />
                                </button>
                              ) : null}
                              {canDelete ? (
                                <button
                                  type="button"
                                  title="Izohni o‘chirish"
                                  onClick={() => handleDeleteComment(c.id)}
                                  className="rounded-lg p-1.5 text-white/50 transition-colors hover:bg-rose-500/20 hover:text-rose-300"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              ) : null}
                            </div>
                          </div>
                          <p className="mt-2 whitespace-pre-wrap break-words text-xs leading-relaxed text-white/90">
                            {c.text}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-white/50">
                    Hali izohlar yo‘q. Birinchi bo‘lib devorga fikr yoki +rep yozib qoldiring!
                  </p>
                )}
              </section>
            </div>

            {/* Right Sidebar Rail (Exact Steam vibe!) */}
            <div className={`space-y-4 ${layout === 'showcase' ? 'lg:col-span-4' : ''}`}>
              {/* Currently Online status + Reputation & Friends */}
              <section className="rounded-2xl border p-4" style={cardSurfaceStyle}>
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="text-base font-bold"
                    style={{
                      color: isOnline ? accent : '#A1A1AA',
                      textShadow: isOnline ? `0 0 12px ${accent}66` : undefined,
                    }}
                  >
                    {isOnline ? 'Hozir onlayn' : lastSeenText}
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.05] px-2 py-0.5 font-mono text-[11px] text-white/80">
                    <Users className="h-3 w-3" style={{ color: accent }} /> {friendsCount}
                  </span>
                </div>

                {/* Reputation (+Rep / -Rep) */}
                <div className="mt-3 rounded-xl border border-white/10 bg-black/40 p-2.5">
                  <div className="mb-2 flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-white/75">Reputatsiya</span>
                    <span
                      className={`font-mono text-sm font-extrabold ${
                        repScore > 0 ? 'text-emerald-400' : repScore < 0 ? 'text-rose-400' : 'text-white/80'
                      }`}
                    >
                      {repScore > 0 ? `+${repScore}` : repScore}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      disabled={isMe || repBusy}
                      onClick={() => handleVoteRep(1)}
                      className={`flex items-center justify-center gap-1 rounded-lg border py-1.5 text-[11px] font-bold transition-colors disabled:opacity-55 ${
                        myRepVote === 1
                          ? 'border-emerald-400/70 bg-emerald-500/25 text-emerald-200'
                          : 'border-white/10 bg-white/[0.04] text-emerald-300 hover:bg-emerald-500/15'
                      }`}
                    >
                      <ThumbsUp className="h-3 w-3" /> +Rep ({repPos})
                    </button>
                    <button
                      type="button"
                      disabled={isMe || repBusy}
                      onClick={() => handleVoteRep(-1)}
                      className={`flex items-center justify-center gap-1 rounded-lg border py-1.5 text-[11px] font-bold transition-colors disabled:opacity-55 ${
                        myRepVote === -1
                          ? 'border-rose-400/70 bg-rose-500/25 text-rose-200'
                          : 'border-white/10 bg-white/[0.04] text-rose-300 hover:bg-rose-500/15'
                      }`}
                    >
                      <ThumbsDown className="h-3 w-3" /> -Rep ({repNeg})
                    </button>
                  </div>
                </div>

                {/* Real Music / Audio Player + Equalizer widget */}
                {user.profileSong || user.profileSongUrl ? (
                  <div className="mt-3 rounded-xl border border-white/10 bg-black/45 px-3 py-2.5">
                    {user.profileSongUrl ? (
                      <audio
                        ref={audioRef}
                        src={user.profileSongUrl}
                        loop
                        preload="metadata"
                        onLoadedMetadata={(e) => setAudioDuration(e.currentTarget.duration || 0)}
                        onTimeUpdate={(e) => {
                          const dur = e.currentTarget.duration || 0;
                          if (dur > 0) setAudioProgress((e.currentTarget.currentTime / dur) * 100);
                        }}
                        onPause={() => setIsPlaying(false)}
                        onPlay={() => setIsPlaying(true)}
                      />
                    ) : null}
                    <div className="flex items-center gap-2.5">
                      {user.profileSongUrl ? (
                        <button
                          type="button"
                          onClick={toggleAudio}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white transition-transform hover:scale-105"
                          style={{ backgroundColor: accent }}
                          title={isPlaying ? 'Pauza' : 'Ijro etish'}
                        >
                          {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 pl-0.5" />}
                        </button>
                      ) : (
                        <Music className="h-3.5 w-3.5 shrink-0" style={{ color: accent }} />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[11.5px] font-medium text-white/90">
                          {user.profileSong || 'Profil musiqasi'}
                        </div>
                        {user.profileSongUrl && audioDuration > 0 ? (
                          <div className="mt-1 flex items-center gap-1.5">
                            <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/15">
                              <div
                                className="h-full rounded-full transition-all duration-150"
                                style={{ width: `${audioProgress}%`, backgroundColor: accent }}
                              />
                            </div>
                            <span className="font-mono text-[9.5px] text-white/50 tabular-nums">
                              {formatAudioTime(audioDuration)}
                            </span>
                          </div>
                        ) : null}
                      </div>
                      <div className="flex h-3.5 items-end gap-0.5" aria-hidden="true">
                        {[1, 2, 3, 4].map((i) => (
                          <span
                            key={i}
                            className={`h-full w-[2.5px] rounded-full ${
                              user.profileSongUrl ? (isPlaying ? 'eq-bar' : 'scale-y-30 opacity-40') : 'eq-bar'
                            }`}
                            style={{ backgroundColor: accent }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                ) : null}

                {/* Profile Awards */}
                <div className="mt-4">
                  <div className="mb-2 flex items-baseline justify-between text-xs">
                    <span className="text-white/70">Profil mukofotlari</span>
                    <span className="font-mono text-sm font-bold text-white">{profileAwards.length}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {profileAwards.map((aw) => (
                      <div
                        key={aw.title}
                        title={aw.title}
                        className="flex h-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-lg transition-transform hover:scale-110"
                      >
                        {aw.icon}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Badges */}
                {showBadges ? (
                  <div className="mt-4">
                    <div className="mb-2 flex items-baseline justify-between text-xs">
                      <span className="text-white/70">Badges</span>
                      <span className="font-mono text-sm font-bold text-white">
                        {achievements.length + (clanMeta ? 1 : 0) + (user.customBadges?.length ?? 0)}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {clanMeta ? (
                        <div
                          className="flex h-10 w-10 items-center justify-center rounded-xl border bg-black/50"
                          style={{ borderColor: `${accent}55` }}
                          title={clanMeta.label}
                        >
                          <ClanBadge badgeId={user.clanBadge} size="md" />
                        </div>
                      ) : null}
                      {achievements.map((ach) => {
                        const Icon = ach.icon;
                        return (
                          <div
                            key={ach.label}
                            title={ach.label}
                            className={`flex h-10 w-10 items-center justify-center rounded-xl border ${ach.color}`}
                          >
                            <Icon className="h-4.5 w-4.5" />
                          </div>
                        );
                      })}
                    </div>
                    {user.customBadges && user.customBadges.length > 0 ? (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {user.customBadges.map((b) => (
                          <CustomBadgePill key={b.id} badge={b} size="xs" onDark />
                        ))}
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </section>

              {/* Steam Vertical Stats List */}
              {showStats ? (
                <section className="rounded-2xl border p-4" style={cardSurfaceStyle}>
                  <div className="space-y-1.5">
                    {steamStatRows.map((row) => (
                      <div
                        key={row.label}
                        className="flex items-baseline justify-between border-b border-white/[0.05] pb-1.5 text-xs last:border-b-0 last:pb-0"
                      >
                        <span className="text-white/70">{row.label}</span>
                        <span className="font-mono text-sm font-semibold tabular-nums text-white">
                          {row.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* Steam Groups (Servers) */}
              {showServers ? (
                <section className="rounded-2xl border p-4" style={cardSurfaceStyle}>
                  <div className="mb-3 flex items-baseline justify-between">
                    <h2 className="text-xs font-semibold tracking-wider text-white/80 uppercase">
                      Groups / Serverlar
                    </h2>
                    <span className="font-mono text-sm font-bold text-white">
                      {detail?.servers.length ?? 0}
                    </span>
                  </div>
                  {detail && detail.servers.length > 0 ? (
                    <div className="space-y-2">
                      {detail.servers.map((srv) => (
                        <button
                          key={srv.id}
                          type="button"
                          onClick={() => onSelectServer(srv.id)}
                          className="flex w-full items-center gap-2.5 rounded-xl border border-white/10 bg-black/40 p-2 text-left transition-colors hover:border-white/30"
                        >
                          <Avatar
                            name={srv.name}
                            src={srv.iconUrl}
                            idForColor={srv.id}
                            size="sm"
                            rounded={srv.kind === 'broadcast' ? 'full' : 'xl'}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1 truncate text-xs font-bold text-white">
                              {srv.kind === 'broadcast' ? (
                                <Radio className="h-3 w-3 shrink-0" style={{ color: accent }} />
                              ) : (
                                <Hash className="h-3 w-3 shrink-0 text-white/50" />
                              )}
                              <span className="truncate">{srv.name}</span>
                            </div>
                            <div className="text-[10.5px] text-white/55 tabular-nums">
                              {srv.memberCount} a’zo
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-white/55">Serverlar ro‘yxati bo‘sh.</p>
                  )}
                </section>
              ) : null}

              {/* Active Style Summary Chip */}
              <section className="rounded-2xl border p-4 text-[11.5px] text-white/70" style={cardSurfaceStyle}>
                <div className="flex justify-between">
                  <span>Fon</span>
                  <span className="font-semibold text-white">{bgObj.label}</span>
                </div>
                <div className="mt-1.5 flex justify-between">
                  <span>Ramka</span>
                  <span className="font-semibold text-white">{pFrame.label}</span>
                </div>
                <div className="mt-1.5 flex justify-between">
                  <span>Mavzu</span>
                  <span className="font-semibold text-white">{pTheme.label}</span>
                </div>
                <div className="mt-1.5 flex items-center justify-between">
                  <span>Maxsus rang</span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-white">
                    <span
                      className="h-3 w-3 rounded-full border border-white/30"
                      style={{ backgroundColor: accent }}
                    />
                    {accent.toUpperCase()}
                  </span>
                </div>
                <div className="mt-1.5 flex justify-between">
                  <span>Animatsiya</span>
                  <span className="font-semibold text-white">{particleSet.label}</span>
                </div>
                {isMe ? (
                  <button
                    type="button"
                    onClick={onOpenCustomize}
                    className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-white/15"
                  >
                    <Sparkles className="h-3 w-3" style={{ color: accent }} />
                    Uslubni o‘zgartirish
                  </button>
                ) : null}
              </section>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {lightbox ? (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/92 p-6 backdrop-blur-sm"
          onClick={() => setLightbox(null)}
        >
          <div className="mb-3 flex w-full max-w-4xl items-center justify-between text-white">
            <span className="truncate text-sm font-medium">{lightbox.name}</span>
            <button
              type="button"
              onClick={() => setLightbox(null)}
              className="rounded-lg bg-white/15 p-1.5 hover:bg-white/25"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <img
            src={lightbox.url}
            alt={lightbox.name}
            referrerPolicy="no-referrer"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82vh] max-w-full rounded-2xl object-contain"
          />
        </div>
      ) : null}
    </div>
  );
}
