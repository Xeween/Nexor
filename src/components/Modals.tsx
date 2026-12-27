import {
  Bookmark,
  Crown,
  ExternalLink,
  Hash,
  ImagePlus,
  LayoutGrid,
  Lock,
  LogOut,
  MapPin,
  MessageSquare,
  Music,
  Plus,
  Radio,
  Search,
  Sparkles,
  Upload,
  User,
  Volume2,
  X,
} from 'lucide-react';
import React, { useRef, useState } from 'react';
import { api } from '../api';
import { GAMING_ICON_PRESET, STARTER_SERVERS } from '../constants/starterData';
import {
  ANIMATED_AVATAR_PRESETS,
  AVATAR_DECORATIONS,
  AVATAR_SHAPES,
  BANNER_PRESETS,
  BUBBLE_STYLES,
  CHAT_WALLPAPERS,
  CUSTOM_BADGE_COLORS,
  CUSTOM_BADGE_ICONS,
  CUSTOM_BADGE_PRESETS,
  FREE_COLOR_SWATCHES,
  NAME_EFFECTS,
  NAME_FONTS,
  PROFILE_BACKGROUNDS,
  PROFILE_CURSOR_EFFECTS,
  PROFILE_FRAMES,
  PROFILE_INTRO_EFFECTS,
  PROFILE_LAYOUTS,
  PROFILE_PARTICLES,
  PROFILE_THEMES,
  ROLE_TITLE_PRESETS,
  SHOWCASE_DIVIDERS,
  SHOWCASE_ITEM_PRESETS,
  SHOWCASE_OPTIONS,
  STATUS_EMOJIS,
  THEME_ACCENTS,
  type ChannelDoc,
  type ChannelType,
  type CustomAchievementBadge,
  type ServerDoc,
  type ServerKind,
  type UserPresence,
  type UserProfile,
} from '../types';
import { getNameStyleClass, isGifAsset } from '../utils/formatting';
import { Avatar } from './Avatar';
import { AvatarFrame } from './AvatarFrame';
import { ClanBadge } from './ClanBadge';
import { CustomBadgePill, RoleTitlePill } from './CustomBadges';

const ICON_PRESETS = [
  ...STARTER_SERVERS.map((s) => ({ label: s.name, url: s.iconUrl })),
  { label: 'O‘yin Klub', url: GAMING_ICON_PRESET },
];

function ModalShell({
  title,
  onClose,
  wide = false,
  children,
}: {
  title: string;
  onClose: () => void;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className={`max-h-[90vh] w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl chat-scroll dark:border-purple-500/20 dark:bg-[#120C24] dark:text-[#F5F3FF] ${wide ? 'max-w-lg' : 'max-w-md'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-lg font-bold tracking-tight">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-black/5 dark:hover:bg-white/10"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function CreateServerModal({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (params: {
    name: string;
    description: string;
    kind: ServerKind;
    isPublic: boolean;
    iconUrl: string;
  }) => Promise<void>;
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [kind, setKind] = useState<ServerKind>('server');
  const [iconUrl, setIconUrl] = useState(ICON_PRESETS[0].url);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || submitting) return;
    setSubmitting(true);
    try {
      await onCreate({ name, description, kind, isPublic: true, iconUrl });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalShell title="Yangi server yoki kanal yaratish" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1 dark:bg-[#0F1115]">
          <button
            type="button"
            onClick={() => setKind('server')}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold ${kind === 'server' ? 'bg-white text-slate-900 shadow-sm dark:bg-[#222733] dark:text-white' : 'text-slate-500'}`}
          >
            <Hash className="h-3.5 w-3.5" /> Discord server
          </button>
          <button
            type="button"
            onClick={() => setKind('broadcast')}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold ${kind === 'broadcast' ? 'bg-white text-slate-900 shadow-sm dark:bg-[#222733] dark:text-white' : 'text-slate-500'}`}
          >
            <Radio className="h-3.5 w-3.5" /> Telegram kanal
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          {ICON_PRESETS.map((preset) => (
            <button
              key={preset.url}
              type="button"
              onClick={() => setIconUrl(preset.url)}
              className={`h-11 w-11 overflow-hidden rounded-xl border-2 transition-all ${iconUrl === preset.url ? 'scale-105 border-[var(--accent)]' : 'border-transparent opacity-70 hover:opacity-100'}`}
            >
              <img src={preset.url} alt={preset.label} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>

        <input
          type="text"
          required
          maxLength={60}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nomi..."
          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-[var(--accent)] focus:outline-none dark:border-white/10 dark:bg-[#0F1115]"
        />
        <textarea
          rows={2}
          maxLength={240}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Tavsif..."
          className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-[var(--accent)] focus:outline-none dark:border-white/10 dark:bg-[#0F1115]"
        />

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm text-slate-500">Bekor qilish</button>
          <button type="submit" disabled={!name.trim() || submitting} className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white">
            {submitting ? 'Yaratilmoqda...' : 'Yaratish'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function CreateChannelModal({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (params: { name: string; topic: string; type: ChannelType; category: string }) => Promise<void>;
}) {
  const [name, setName] = useState('');
  const [topic, setTopic] = useState('');
  const [type, setType] = useState<ChannelType>('text');
  const [category, setCategory] = useState('Matn kanallari');
  const [submitting, setSubmitting] = useState(false);

  const pickType = (next: ChannelType) => {
    setType(next);
    setCategory(next === 'text' ? 'Matn kanallari' : next === 'announcement' ? 'Translyatsiya' : 'Ovozli xonalar');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || submitting) return;
    setSubmitting(true);
    try {
      await onCreate({ name, topic, type, category });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalShell title="Yangi xona yaratish" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          {[
            { id: 'text' as const, label: 'Matn kanali', desc: 'Hamma yozishi mumkin', icon: Hash },
            { id: 'announcement' as const, label: 'E‘lon kanali', desc: 'Faqat admin yozadi', icon: Radio },
            { id: 'voice' as const, label: 'Ovozli xona', desc: 'Jonli audio muloqot', icon: Volume2 },
          ].map((opt) => {
            const Icon = opt.icon;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => pickType(opt.id)}
                className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left ${type === opt.id ? 'border-[var(--accent)] bg-[var(--accent)]/10' : 'border-slate-200 dark:border-white/10'}`}
              >
                <Icon className="h-4.5 w-4.5 text-[var(--accent)]" />
                <div>
                  <div className="text-sm font-semibold">{opt.label}</div>
                  <div className="text-xs text-slate-500">{opt.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Xona nomi"
          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-[#0F1115]"
        />
        <input
          type="text"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="Kategoriya"
          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-[#0F1115]"
        />
        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Mavzu (ixtiyoriy)"
          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-[#0F1115]"
        />
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm text-slate-500">Bekor qilish</button>
          <button type="submit" disabled={submitting} className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white">Qo‘shish</button>
        </div>
      </form>
    </ModalShell>
  );
}

export function ProfileSettingsModal({
  profile,
  onClose,
  onSave,
  onSignOut,
  onOpenFullProfile,
}: {
  profile: UserProfile;
  onClose: () => void;
  onSave: (updates: Partial<UserProfile>) => Promise<void>;
  onSignOut: () => void;
  onOpenFullProfile?: () => void;
}) {
  const canUsePremium = Boolean(profile.isPremium || profile.isAdmin);
  const canUseCeo = Boolean(profile.isCeo);
  const [tab, setTab] = useState<'profile' | 'steam' | 'premium' | 'chat'>('profile');

  const [displayName, setDisplayName] = useState(profile.displayName);
  const [bio, setBio] = useState(profile.bio);
  const [pronouns, setPronouns] = useState(profile.pronouns || '');
  const [customTitle, setCustomTitle] = useState(profile.customTitle || '');
  const [customBadges, setCustomBadges] = useState<CustomAchievementBadge[]>(
    Array.isArray(profile.customBadges) ? profile.customBadges.slice(0, 6) : [],
  );
  const [badgeLabelInput, setBadgeLabelInput] = useState('');
  const [badgeIconInput, setBadgeIconInput] = useState('🏆');
  const [badgeColorInput, setBadgeColorInput] = useState<string>('amber');
  const [statusEmoji, setStatusEmoji] = useState(profile.statusEmoji || '');
  const [customStatus, setCustomStatus] = useState(profile.customStatus);
  const [status, setStatus] = useState<UserPresence>(profile.status);
  const [photoURL, setPhotoURL] = useState(profile.photoURL);
  const [bannerUrl, setBannerUrl] = useState(profile.bannerUrl || '');
  const [animatedAvatar, setAnimatedAvatar] = useState(profile.animatedAvatar || 'aurora');
  const [avatarDecoration, setAvatarDecoration] = useState(profile.avatarDecoration || 'none');
  const [avatarShape, setAvatarShape] = useState(profile.avatarShape || 'circle');
  const [bannerStyle, setBannerStyle] = useState(profile.bannerStyle || 'cobalt');
  const [nameEffect, setNameEffect] = useState(profile.nameEffect || 'solid');
  const [nameFont, setNameFont] = useState(profile.nameFont || 'default');
  const [profileTheme, setProfileTheme] = useState(profile.profileTheme || 'clean');
  const [profileFrame, setProfileFrame] = useState(profile.profileFrame || 'none');
  const [chatWallpaper, setChatWallpaper] = useState(profile.chatWallpaper || 'none');
  const [bubbleStyle, setBubbleStyle] = useState(profile.bubbleStyle || 'rounded');
  const [fontSize, setFontSize] = useState(profile.fontSize || 'md');
  const [compactMode, setCompactMode] = useState(Boolean(profile.compactMode));
  const [themeAccent, setThemeAccent] = useState(profile.themeAccent || '#8B5CF6');

  // Steam-style profile customization fields
  const [location, setLocation] = useState(profile.location || '');
  const [favoriteActivity, setFavoriteActivity] = useState(profile.favoriteActivity || '');
  const [profileBg, setProfileBg] = useState(profile.profileBg || 'obsidian');
  const [profileLayout, setProfileLayout] = useState(profile.profileLayout || 'showcase');
  const [profileShowcases, setProfileShowcases] = useState<string[]>(
    Array.isArray(profile.profileShowcases) && profile.profileShowcases.length > 0
      ? profile.profileShowcases
      : ['artwork', 'items', 'guide', 'stats', 'badges', 'bio', 'servers', 'media'],
  );
  const [profileTags, setProfileTags] = useState<string[]>(
    Array.isArray(profile.profileTags) ? profile.profileTags : [],
  );
  const [tagInput, setTagInput] = useState('');
  const [profileOpacity, setProfileOpacity] = useState<number>(profile.profileOpacity ?? 82);
  const [profileAccentColor, setProfileAccentColor] = useState(profile.profileAccentColor || '');
  const [profileParticles, setProfileParticles] = useState(profile.profileParticles || 'sakura');
  const [showcaseDivider, setShowcaseDivider] = useState(profile.showcaseDivider || 'sakura');
  const [showcaseItems, setShowcaseItems] = useState<string[]>(
    Array.isArray(profile.showcaseItems) && profile.showcaseItems.length > 0
      ? profile.showcaseItems
      : ['💖', '🌸', '✨', '🌙', '💎'],
  );
  const [artworkMainUrl, setArtworkMainUrl] = useState(profile.artworkMainUrl || '');
  const [artworkSideUrls, setArtworkSideUrls] = useState<string[]>(
    Array.isArray(profile.artworkSideUrls) ? profile.artworkSideUrls : [],
  );
  const [profileSong, setProfileSong] = useState(profile.profileSong || '');
  const [profileSongUrl, setProfileSongUrl] = useState(profile.profileSongUrl || '');
  const [profileIntroEffect, setProfileIntroEffect] = useState(profile.profileIntroEffect || 'none');
  const [profileCursorEffect, setProfileCursorEffect] = useState(profile.profileCursorEffect || 'none');
  const [featuredGuideTitle, setFeaturedGuideTitle] = useState(profile.featuredGuideTitle || '');
  const [featuredGuideNote, setFeaturedGuideNote] = useState(profile.featuredGuideNote || '');

  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [uploadingArtMain, setUploadingArtMain] = useState(false);
  const [uploadingArtSide, setUploadingArtSide] = useState(false);
  const [uploadingSong, setUploadingSong] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const bannerFileRef = useRef<HTMLInputElement | null>(null);
  const artMainFileRef = useRef<HTMLInputElement | null>(null);
  const artSideFileRef = useRef<HTMLInputElement | null>(null);
  const songFileRef = useRef<HTMLInputElement | null>(null);

  const nameCls = getNameStyleClass(nameFont, nameEffect);
  const bannerObj = BANNER_PRESETS.find((b) => b.id === bannerStyle) || BANNER_PRESETS[0];
  const bannerImg = bannerUrl || bannerObj.image || '';
  const pTheme = PROFILE_THEMES.find((t) => t.id === profileTheme) || PROFILE_THEMES[0];
  const pFrame = PROFILE_FRAMES.find((f) => f.id === profileFrame) || PROFILE_FRAMES[0];
  const wpClass = CHAT_WALLPAPERS.find((w) => w.id === chatWallpaper)?.className || 'bg-white dark:bg-[#110C22]';

  const notifyLocked = (label: string) => {
    setHint(`“${label}” — Teledisc Premium bezagi. Faqat Premium hisoblarda saqlash mumkin.`);
    setTimeout(() => setHint(null), 3200);
  };

  const notifyCeoLocked = (label: string) => {
    setHint(`“${label}” — Eksklyuziv ZXC Ghoul bezagi. Faqat CEO roli borlar ishlata oladi!`);
    setTimeout(() => setHint(null), 3600);
  };

  const handlePhotoUpload = async (file: File) => {
    setUploadError(null);
    setUploadingPhoto(true);
    try {
      const att = await api.uploadFile(file);
      setPhotoURL(att.url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Avatar yuklashda xatolik yuz berdi');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleBannerUpload = async (file: File) => {
    setUploadError(null);
    setUploadingBanner(true);
    try {
      const att = await api.uploadFile(file);
      setBannerUrl(att.url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Banner yuklashda xatolik yuz berdi');
    } finally {
      setUploadingBanner(false);
    }
  };

  const handleArtMainUpload = async (file: File) => {
    setUploadError(null);
    setUploadingArtMain(true);
    try {
      const att = await api.uploadFile(file);
      setArtworkMainUrl(att.url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Artwork yuklashda xatolik');
    } finally {
      setUploadingArtMain(false);
    }
  };

  const handleArtSideUpload = async (file: File) => {
    if (artworkSideUrls.length >= 3) return;
    setUploadError(null);
    setUploadingArtSide(true);
    try {
      const att = await api.uploadFile(file);
      setArtworkSideUrls((prev) => [...prev, att.url].slice(0, 3));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Rasm yuklashda xatolik');
    } finally {
      setUploadingArtSide(false);
    }
  };

  const applyStylePreset = (
    preset:
      | 'ghoul'
      | 'sakura'
      | 'imperial'
      | 'cyberpunk'
      | 'bloodmoon'
      | 'phantom'
      | 'vaporwave'
      | 'abyssal'
      | 'celestial'
      | 'monarch'
      | 'eclipse_style'
      | 'toxic'
      | 'velvet'
      | 'borealis',
  ) => {
    if (preset === 'ghoul') {
      if (!canUseCeo) return notifyCeoLocked('ZXC Ghoul');
      setProfileBg('ghoul_bg');
      setProfileTheme('ghoul');
      setProfileFrame('ghoul_card');
      setBannerStyle('ghoul_banner');
      setAvatarDecoration('zxc_ghoul');
      setNameFont('ghoul');
      setNameEffect('ghoul_glitch');
      setProfileParticles('ghoul');
      setShowcaseDivider('ghoul');
      setProfileAccentColor('#EF4444');
      setChatWallpaper('ghoul_wp');
      setProfileIntroEffect('ghoul_glitch');
      setProfileCursorEffect('ghoul_red');
      setShowcaseItems(['💀', '⚔️', '🩸', '🖤', '🗡️']);
      setHint('ZXC Ghoul (CEO Exclusive) uslubi qo‘llandi — saqlash uchun «Saqlash» tugmasini bosing!');
    } else if (preset === 'sakura') {
      setProfileBg('steam_sakura');
      setProfileTheme('steam_pink');
      setProfileFrame('steam_pink_card');
      setBannerStyle('steam_pink');
      setAvatarDecoration('numi_neko');
      setNameFont('signature');
      setNameEffect('solid');
      setProfileParticles('sakura');
      setShowcaseDivider('sakura');
      setProfileAccentColor('#EC4899');
      setChatWallpaper('sakura');
      setProfileIntroEffect('sakura_bloom');
      setProfileCursorEffect('sakura_petals');
      setShowcaseItems(['💖', '🌸', '✨', '🌙', '💎']);
      setHint('Steam Sakura uslubi qo‘llandi!');
    } else if (preset === 'imperial') {
      setProfileBg('imperial_bg');
      setProfileTheme('imperial');
      setProfileFrame('imperial_card');
      setBannerStyle('imperial_banner');
      setAvatarDecoration('numi_sovereign');
      setNameFont('blackside');
      setNameEffect('gold');
      setProfileParticles('imperial');
      setShowcaseDivider('imperial');
      setProfileAccentColor('#F59E0B');
      setChatWallpaper('imperial_wp');
      setProfileIntroEffect('fade_glow');
      setProfileCursorEffect('sparkles');
      setShowcaseItems(['👑', '💎', '⚡', '🏆', '🔥']);
      setHint('Imperial CEO Gold uslubi qo‘llandi!');
    } else if (preset === 'cyberpunk') {
      setProfileBg('cyberpunk_bg');
      setProfileTheme('cyberpunk');
      setProfileFrame('cyberpunk_card');
      setBannerStyle('cyberpunk_banner');
      setAvatarDecoration('cyber');
      setNameFont('break');
      setNameEffect('cyber');
      setProfileParticles('cyberpunk');
      setShowcaseDivider('cyberpunk');
      setProfileAccentColor('#06B6D4');
      setChatWallpaper('cyber');
      setProfileIntroEffect('scanline');
      setProfileCursorEffect('neon_ring');
      setShowcaseItems(['⚡', '🎮', '💎', '👁️', '🔥']);
      setHint('Cyberpunk Netrunner uslubi qo‘llandi!');
    } else if (preset === 'bloodmoon') {
      setProfileBg('bloodmoon_bg');
      setProfileTheme('bloodmoon');
      setProfileFrame('bloodmoon_card');
      setBannerStyle('bloodmoon_banner');
      setAvatarDecoration('eclipse');
      setNameFont('jagatraya');
      setNameEffect('crimson');
      setProfileParticles('bloodmoon');
      setShowcaseDivider('bloodmoon');
      setProfileAccentColor('#DC2626');
      setChatWallpaper('bloodmoon_wp');
      setProfileIntroEffect('fade_glow');
      setProfileCursorEffect('sparkles');
      setShowcaseItems(['🥀', '🩸', '🌙', '⚔️', '💀']);
      setHint('Blood Moon uslubi qo‘llandi!');
    } else if (preset === 'phantom') {
      setProfileBg('phantom_bg');
      setProfileTheme('phantom');
      setProfileFrame('phantom_card');
      setBannerStyle('phantom_banner');
      setAvatarDecoration('numi_citadel');
      setNameFont('hypik');
      setNameEffect('emerald');
      setProfileParticles('phantom');
      setShowcaseDivider('phantom');
      setProfileAccentColor('#10B981');
      setChatWallpaper('phantom_wp');
      setProfileIntroEffect('scanline');
      setProfileCursorEffect('sparkles');
      setShowcaseItems(['👁️', '⚡', '🎮', '💎', '🖤']);
      setHint('Emerald Phantom Matrix uslubi qo‘llandi!');
    } else if (preset === 'vaporwave') {
      setProfileBg('vaporwave_bg');
      setProfileTheme('vaporwave');
      setProfileFrame('vaporwave_card');
      setBannerStyle('vaporwave_banner');
      setAvatarDecoration('holo');
      setNameFont('blastimo');
      setNameEffect('sunset');
      setProfileParticles('vaporwave');
      setShowcaseDivider('vaporwave');
      setProfileAccentColor('#E879F9');
      setChatWallpaper('vaporwave_wp');
      setProfileIntroEffect('fade_glow');
      setProfileCursorEffect('neon_ring');
      setShowcaseItems(['🦋', '✨', '🌙', '💖', '⚡']);
      setHint('Vaporwave Synthwave uslubi qo‘llandi!');
    } else if (preset === 'abyssal') {
      setProfileBg('abyssal_bg');
      setProfileTheme('abyssal');
      setProfileFrame('abyssal_card');
      setBannerStyle('abyssal_banner');
      setAvatarDecoration('frost');
      setNameFont('gamerock');
      setNameEffect('sky');
      setProfileParticles('abyssal');
      setShowcaseDivider('abyssal');
      setProfileAccentColor('#38BDF8');
      setChatWallpaper('abyssal_wp');
      setProfileIntroEffect('fade_glow');
      setProfileCursorEffect('sparkles');
      setShowcaseItems(['❄️', '🌙', '💎', '✨', '⚔️']);
      setHint('Abyssal Frost uslubi qo‘llandi!');
    } else if (preset === 'celestial') {
      setProfileBg('celestial_bg');
      setProfileTheme('celestial');
      setProfileFrame('celestial_card');
      setBannerStyle('celestial_banner');
      setAvatarDecoration('angel');
      setNameFont('aquiline');
      setNameEffect('gold');
      setProfileParticles('celestial');
      setShowcaseDivider('celestial');
      setProfileAccentColor('#FDE68A');
      setChatWallpaper('celestial_wp');
      setProfileIntroEffect('fade_glow');
      setProfileCursorEffect('sparkles');
      setShowcaseItems(['🪽', '✨', '👑', '💎', '🌙']);
      setHint('Celestial Angel uslubi qo‘llandi!');
    } else if (preset === 'monarch') {
      setProfileBg('monarch_bg');
      setProfileTheme('monarch');
      setProfileFrame('monarch_card');
      setBannerStyle('monarch_banner');
      setAvatarDecoration('cursed_chains');
      setNameFont('blackside');
      setNameEffect('sky');
      setProfileParticles('monarch');
      setShowcaseDivider('monarch');
      setProfileAccentColor('#818CF8');
      setChatWallpaper('monarch_wp');
      setProfileIntroEffect('scanline');
      setProfileCursorEffect('neon_ring');
      setShowcaseItems(['👑', '⚔️', '🔮', '🦇', '⚡']);
      setHint('Shadow Monarch uslubi qo‘llandi!');
    } else if (preset === 'eclipse_style') {
      setProfileBg('eclipse_bg');
      setProfileTheme('eclipse_style');
      setProfileFrame('eclipse_style_card');
      setBannerStyle('eclipse_banner');
      setAvatarDecoration('fire');
      setNameFont('sigana');
      setNameEffect('sunset');
      setProfileParticles('eclipse_style');
      setShowcaseDivider('eclipse_style');
      setProfileAccentColor('#F97316');
      setChatWallpaper('eclipse_wp');
      setProfileIntroEffect('fade_glow');
      setProfileCursorEffect('sparkles');
      setShowcaseItems(['🔥', '☄️', '⚔️', '🌙', '💎']);
      setHint('Solar Eclipse uslubi qo‘llandi!');
    } else if (preset === 'toxic') {
      setProfileBg('toxic_bg');
      setProfileTheme('toxic');
      setProfileFrame('toxic_card');
      setBannerStyle('toxic_banner');
      setAvatarDecoration('lightning');
      setNameFont('hypik');
      setNameEffect('emerald');
      setProfileParticles('toxic');
      setShowcaseDivider('toxic');
      setProfileAccentColor('#84CC16');
      setChatWallpaper('toxic_wp');
      setProfileIntroEffect('scanline');
      setProfileCursorEffect('neon_ring');
      setShowcaseItems(['☢️', '⚡', '💀', '🎮', '🔥']);
      setHint('Toxic Acid uslubi qo‘llandi!');
    } else if (preset === 'velvet') {
      setProfileBg('velvet_bg');
      setProfileTheme('velvet');
      setProfileFrame('velvet_card');
      setBannerStyle('velvet_banner');
      setAvatarDecoration('lotus');
      setNameFont('byron');
      setNameEffect('crimson');
      setProfileParticles('velvet');
      setShowcaseDivider('velvet');
      setProfileAccentColor('#FB7185');
      setChatWallpaper('velvet_wp');
      setProfileIntroEffect('sakura_bloom');
      setProfileCursorEffect('sakura_petals');
      setShowcaseItems(['🥀', '🎭', '💖', '💎', '🌙']);
      setHint('Velvet Noir uslubi qo‘llandi!');
    } else {
      setProfileBg('borealis_bg');
      setProfileTheme('borealis');
      setProfileFrame('borealis_card');
      setBannerStyle('borealis_banner');
      setAvatarDecoration('aurora');
      setNameFont('signature');
      setNameEffect('aurora');
      setProfileParticles('borealis');
      setShowcaseDivider('borealis');
      setProfileAccentColor('#2DD4BF');
      setChatWallpaper('borealis_wp');
      setProfileIntroEffect('fade_glow');
      setProfileCursorEffect('sparkles');
      setShowcaseItems(['❄️', '✨', '🦋', '💎', '🌙']);
      setHint('Aurora Borealis uslubi qo‘llandi!');
    }
    setTimeout(() => setHint(null), 3200);
  };

  const toggleShowcaseItem = (emoji: string) => {
    setShowcaseItems((prev) =>
      prev.includes(emoji)
        ? prev.length > 1
          ? prev.filter((x) => x !== emoji)
          : prev
        : prev.length < 5
          ? [...prev, emoji]
          : [...prev.slice(1), emoji],
    );
  };

  const toggleShowcase = (id: string) => {
    setProfileShowcases((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((x) => x !== id)
          : prev
        : [...prev, id],
    );
  };

  const handleAddTag = () => {
    const clean = tagInput.trim().replace(/^#/, '').slice(0, 20);
    if (!clean || profileTags.length >= 4) return;
    if (!profileTags.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      setProfileTags((prev) => [...prev, clean]);
    }
    setTagInput('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);
    setSaving(true);
    try {
      await onSave({
        displayName,
        bio,
        pronouns,
        customTitle: customTitle.trim(),
        customBadges,
        statusEmoji,
        customStatus,
        status,
        photoURL,
        bannerUrl,
        animatedAvatar,
        avatarDecoration,
        avatarShape,
        bannerStyle,
        nameEffect,
        nameFont,
        profileTheme,
        profileFrame,
        chatWallpaper,
        bubbleStyle,
        fontSize,
        compactMode,
        themeAccent,
        location,
        favoriteActivity,
        profileBg,
        profileLayout,
        profileShowcases,
        profileTags,
        profileOpacity,
        profileAccentColor,
        profileParticles,
        showcaseDivider,
        showcaseItems,
        artworkMainUrl,
        artworkSideUrls,
        profileSong,
        profileSongUrl,
        profileIntroEffect,
        profileCursorEffect,
        featuredGuideTitle,
        featuredGuideNote,
      });
      onClose();
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Saqlashda xatolik yuz berdi');
    } finally {
      setSaving(false);
    }
  };

  const previewBubbleOwn =
    bubbleStyle === 'sharp'
      ? 'rounded-lg rounded-br-none bg-[var(--accent)] text-white'
      : bubbleStyle === 'soft'
        ? 'rounded-3xl rounded-br-lg bg-[var(--accent)]/90 text-white'
        : bubbleStyle === 'glass'
          ? 'rounded-2xl rounded-br-md border border-white/25 bg-white/15 text-white backdrop-blur-md'
          : bubbleStyle === 'gradient'
            ? 'rounded-2xl rounded-br-md bg-gradient-to-r from-[var(--accent)] to-indigo-500 text-white'
            : 'rounded-2xl rounded-br-md bg-[var(--accent)] text-white';

  const previewBubbleOther =
    bubbleStyle === 'sharp'
      ? 'rounded-lg rounded-bl-none bg-slate-200 text-slate-900 dark:bg-[#232938] dark:text-slate-100'
      : bubbleStyle === 'glass'
        ? 'rounded-2xl rounded-bl-md border border-white/15 bg-black/30 text-white backdrop-blur-md'
        : 'rounded-2xl rounded-bl-md bg-slate-200 text-slate-900 dark:bg-[#232938] dark:text-slate-100';

  return (
    <ModalShell title="Profil va Premium bezak studiyasi" onClose={onClose} wide>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Tabs */}
        <div className="grid grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-[#0A0716]">
          {([
            { id: 'profile', label: 'Asosiy', icon: User },
            { id: 'steam', label: 'Steam', icon: LayoutGrid },
            { id: 'premium', label: 'Bezak', icon: Sparkles },
            { id: 'chat', label: 'Chat', icon: MessageSquare },
          ] as const).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-[#231747] dark:text-white'
                    : 'text-slate-500 hover:text-slate-800 dark:text-purple-200/60 dark:hover:text-purple-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Live Status Banner */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-100/80 px-3.5 py-2 text-xs dark:bg-white/[0.04]">
          <span className="flex items-center gap-1.5 font-medium">
            <Crown className={`h-3.5 w-3.5 shrink-0 ${canUsePremium ? 'text-amber-500' : 'text-slate-400'}`} />
            {canUsePremium
              ? 'Premium faol — barcha bezaklar ochiq'
              : 'GIF avatar/banner bepul · qulflangan bezaklar Premium bilan'}
          </span>
          {onOpenFullProfile ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenFullProfile();
              }}
              className="inline-flex items-center gap-1 font-semibold text-[var(--accent)] hover:underline"
            >
              <ExternalLink className="h-3 w-3" />
              To‘liq profil
            </button>
          ) : canUsePremium ? (
            <span className="font-mono text-[11px] font-semibold text-amber-500">PREMIUM</span>
          ) : null}
        </div>

        {hint ? (
          <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
            {hint}
          </div>
        ) : null}

        {uploadError ? (
          <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
            {uploadError}
          </div>
        ) : null}

        {/* Hidden file inputs for Avatar & Banner (GIF supported for all users) */}
        <input
          ref={fileRef}
          type="file"
          accept="image/gif,image/png,image/jpeg,image/webp,.gif"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) handlePhotoUpload(f);
          }}
        />
        <input
          ref={bannerFileRef}
          type="file"
          accept="image/gif,image/png,image/jpeg,image/webp,.gif"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) handleBannerUpload(f);
          }}
        />
        <input
          ref={artMainFileRef}
          type="file"
          accept="image/gif,image/png,image/jpeg,image/webp,.gif"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) handleArtMainUpload(f);
          }}
        />
        <input
          ref={artSideFileRef}
          type="file"
          accept="image/gif,image/png,image/jpeg,image/webp,.gif"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) handleArtSideUpload(f);
          }}
        />

        {/* Live Preview (Profile Card for profile/steam/premium tabs, Chat preview for chat tab) */}
        {tab === 'chat' ? (
          <div className={`overflow-hidden rounded-2xl border border-slate-200 p-4 dark:border-white/10 ${wpClass}`}>
            <div className="space-y-2.5">
              <div className="flex justify-start">
                <div className={`max-w-[78%] px-3.5 py-2 ${fontSize === 'sm' ? 'text-xs' : fontSize === 'lg' ? 'text-base' : 'text-sm'} ${previewBubbleOther}`}>
                  <div className="font-semibold opacity-75">Aziza</div>
                  Salom! Yangi chat fonlari zo‘r ekan.
                </div>
              </div>
              <div className="flex justify-end">
                <div className={`max-w-[78%] px-3.5 py-2 ${fontSize === 'sm' ? 'text-xs' : fontSize === 'lg' ? 'text-base' : 'text-sm'} ${previewBubbleOwn}`}>
                  Ha, pufakcha va shrift o‘lchami ham darhol o‘zgardi!
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className={`overflow-hidden rounded-2xl ${pTheme.cardClass} ${pFrame.className}`}>
            <div className={`relative h-28 w-full overflow-hidden rounded-t-2xl ${bannerObj.className}`}>
              {bannerImg ? (
                <img
                  src={bannerImg}
                  alt="Banner oldindan ko‘rish"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : null}
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15" />

              {isGifAsset(bannerImg) ? (
                <span className="absolute top-2.5 left-2.5 rounded-md bg-black/65 px-2 py-0.5 font-mono text-[10px] font-bold text-fuchsia-300 backdrop-blur-xs">
                  GIF
                </span>
              ) : null}

              {/* Upload buttons positioned cleanly inside top-right of banner */}
              <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={uploadingPhoto}
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded-lg bg-black/55 px-2.5 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md transition-colors hover:bg-black/75"
                >
                  <Upload className="h-3 w-3" />
                  {uploadingPhoto ? '...' : 'Avatar / GIF'}
                </button>
                <button
                  type="button"
                  disabled={uploadingBanner}
                  onClick={() => bannerFileRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)]/85 px-2.5 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md transition-colors hover:bg-[var(--accent)]"
                >
                  <ImagePlus className="h-3 w-3" />
                  {uploadingBanner ? '...' : 'Banner / GIF'}
                </button>
              </div>
            </div>

            <div className="flex items-end gap-4 px-5 pb-4 pt-1">
              <div className="relative -mt-10 shrink-0 rounded-full bg-[#120C24] p-1.5 shadow-xl">
                <Avatar
                  name={displayName || profile.displayName}
                  src={photoURL}
                  animatedPreset={animatedAvatar}
                  decoration={avatarDecoration}
                  shape={avatarShape}
                  size="xl"
                  status={status}
                />
                {isGifAsset(photoURL) ? (
                  <span className="absolute top-0 left-0 z-20 rounded bg-black/80 px-1 py-0.5 font-mono text-[9px] font-bold text-cyan-300">
                    GIF
                  </span>
                ) : null}
              </div>
              <div className="min-w-0 flex-1 pb-0.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className={`truncate text-base font-bold leading-tight ${nameCls}`}>{displayName}</span>
                  <RoleTitlePill
                    title={customTitle.trim()}
                    isCeo={profile.isCeo}
                    accent={profileAccentColor || themeAccent}
                    size="xs"
                    onDark={pTheme.id !== 'clean'}
                  />
                  {profile.clanBadge ? (
                    <ClanBadge badgeId={profile.clanBadge} badgeTag={profile.badgeTag} size="sm" showLabel />
                  ) : null}
                </div>
                <div className={`truncate text-xs ${pTheme.id === 'clean' ? 'text-slate-500 dark:text-purple-200/70' : 'text-white/75'}`}>
                  @{profile.username}
                  {pronouns ? ` · ${pronouns}` : ''}
                  {location ? ` · ${location}` : ''}
                </div>
                {statusEmoji || customStatus ? (
                  <div className={`mt-0.5 truncate text-xs ${pTheme.id === 'clean' ? 'text-slate-600 dark:text-purple-100/80' : 'text-white/85'}`}>
                    {statusEmoji ? `${statusEmoji} ` : ''}
                    {customStatus}
                  </div>
                ) : (
                  <div className={`mt-0.5 truncate text-[11px] ${pTheme.id === 'clean' ? 'text-slate-400 dark:text-purple-200/50' : 'text-white/55'}`}>
                    Rol unvoni va yutuq badgelaringiz shu yerda ko‘rinadi
                  </div>
                )}
                {customBadges.length > 0 ? (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {customBadges.map((b) => (
                      <CustomBadgePill key={b.id} badge={b} size="xs" onDark={pTheme.id !== 'clean'} />
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        )}

        {/* Tab 1: Basic Profile */}
        {tab === 'profile' ? (
          <div className="space-y-3.5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-500">Ism</label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-[#0F1115]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-500">Rol / Pronouns</label>
                <input
                  type="text"
                  maxLength={32}
                  value={pronouns}
                  onChange={(e) => setPronouns(e.target.value)}
                  placeholder="Masalan: dasturchi"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-[#0F1115]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">Status matni va emojisi</label>
              <input
                type="text"
                maxLength={80}
                value={customStatus}
                onChange={(e) => setCustomStatus(e.target.value)}
                placeholder="Masalan: Yangi loyiha ustida ishlayapman"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-[#0F1115]"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setStatusEmoji('')}
                  className={`rounded-lg px-2 py-1 text-xs ${!statusEmoji ? 'bg-[var(--accent)] text-white' : 'bg-slate-100 text-slate-500 dark:bg-[#0F1115]'}`}
                >
                  Yo‘q
                </button>
                {STATUS_EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setStatusEmoji(em)}
                    className={`flex h-7 w-7 items-center justify-center rounded-lg text-sm ${statusEmoji === em ? 'bg-[var(--accent)]/25 ring-1 ring-[var(--accent)]' : 'bg-slate-100 hover:bg-slate-200 dark:bg-[#0F1115] dark:hover:bg-white/10'}`}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-500">Holat</label>
              <div className="grid grid-cols-4 gap-1.5">
                {([
                  { id: 'online', label: 'Faol' },
                  { id: 'idle', label: 'Kutyapti' },
                  { id: 'dnd', label: 'Band' },
                  { id: 'offline', label: 'Ko‘rinmas' },
                ] as const).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStatus(opt.id)}
                    className={`rounded-lg py-1.5 text-xs font-medium ${status === opt.id ? 'bg-[var(--accent)] text-white' : 'bg-slate-100 text-slate-600 dark:bg-[#0F1115] dark:text-slate-400'}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">O‘zingiz haqingizda</label>
              <textarea
                rows={2}
                maxLength={220}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-[#0F1115]"
              />
            </div>

            {/* Role Title (Custom Role Title displayed on profile cards) */}
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-purple-500/20 dark:bg-[#0A0716]/70">
              <div className="mb-1.5 flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-purple-100">
                  <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
                  Rol unvoni (Profile kartada)
                </label>
                {customTitle ? (
                  <button
                    type="button"
                    onClick={() => setCustomTitle('')}
                    className="text-[11px] font-medium text-rose-500 hover:underline dark:text-rose-400"
                  >
                    Tozalash
                  </button>
                ) : null}
              </div>
              <input
                type="text"
                maxLength={32}
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="Masalan: Senior Dasturchi, Pro Gamer..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm dark:border-white/10 dark:bg-[#130D28]"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {ROLE_TITLE_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setCustomTitle(preset)}
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                      customTitle === preset
                        ? 'border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--accent)]'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:bg-[#130D28] dark:text-purple-200/80 dark:hover:bg-white/10'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
              {!canUseCeo ? (
                <p className="mt-1.5 text-[10.5px] text-slate-400 dark:text-purple-200/50">
                  Eslatma: CEO / Founder / Asoschi unvonlari faqat CEO roli borlar uchun.
                </p>
              ) : null}
            </div>

            {/* Custom Achievement Badges Builder */}
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-purple-500/20 dark:bg-[#0A0716]/70">
              <div className="mb-2 flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-purple-100">
                  <Crown className="h-3.5 w-3.5 text-amber-400" />
                  Maxsus yutuq badgelari
                </label>
                <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-purple-200/70">
                  {customBadges.length}/6
                </span>
              </div>

              {/* Active Equipped Badges */}
              {customBadges.length > 0 ? (
                <div className="mb-2.5 flex flex-wrap gap-1.5 rounded-lg border border-white/5 bg-black/15 p-2">
                  {customBadges.map((b) => (
                    <CustomBadgePill
                      key={b.id}
                      badge={b}
                      size="sm"
                      onRemove={() => setCustomBadges((prev) => prev.filter((x) => x.id !== b.id))}
                    />
                  ))}
                </div>
              ) : (
                <p className="mb-2.5 text-[11px] text-slate-400 dark:text-purple-200/55">
                  Hozircha yutuq badgelari qo‘shilmagan. Pastdan tayyorini tanlang yoki o‘zingiz yarating.
                </p>
              )}

              {/* One-click Presets */}
              <div className="mb-2.5 flex flex-wrap gap-1.5">
                {CUSTOM_BADGE_PRESETS.map((preset) => {
                  const active = customBadges.some(
                    (b) => b.label.toLowerCase() === preset.label.toLowerCase(),
                  );
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        if (active) {
                          setCustomBadges((prev) =>
                            prev.filter((b) => b.label.toLowerCase() !== preset.label.toLowerCase()),
                          );
                          return;
                        }
                        if (customBadges.length >= 6) {
                          setHint('Maksimal 6 ta yutuq badgesi qo‘shish mumkin.');
                          setTimeout(() => setHint(null), 2600);
                          return;
                        }
                        setCustomBadges((prev) => [
                          ...prev,
                          { ...preset, id: `${preset.id}_${Date.now().toString(36)}` },
                        ]);
                      }}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors ${
                        active
                          ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-700 dark:text-emerald-200'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:bg-[#130D28] dark:text-purple-200/80 dark:hover:bg-white/10'
                      }`}
                    >
                      <span>{preset.icon}</span>
                      <span>{preset.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Create Custom Badge */}
              <div className="space-y-2 border-t border-slate-200/70 pt-2.5 dark:border-white/10">
                <div className="flex flex-wrap gap-1">
                  {CUSTOM_BADGE_ICONS.map((ic) => (
                    <button
                      key={ic}
                      type="button"
                      onClick={() => setBadgeIconInput(ic)}
                      className={`flex h-6.5 w-6.5 items-center justify-center rounded-md text-xs transition-colors ${
                        badgeIconInput === ic
                          ? 'bg-[var(--accent)]/25 ring-1 ring-[var(--accent)]'
                          : 'bg-white hover:bg-slate-100 dark:bg-[#130D28] dark:hover:bg-white/10'
                      }`}
                    >
                      {ic}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex flex-wrap items-center gap-1">
                    {CUSTOM_BADGE_COLORS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        title={c.label}
                        onClick={() => setBadgeColorInput(c.id)}
                        className={`h-5 w-5 rounded-full transition-transform ${
                          badgeColorInput === c.id ? 'scale-110 ring-2 ring-white ring-offset-1 ring-offset-[#0A0716]' : 'opacity-75 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: c.dot }}
                      />
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={24}
                    value={badgeLabelInput}
                    onChange={(e) => setBadgeLabelInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const lbl = badgeLabelInput.trim();
                        if (!lbl) return;
                        if (customBadges.length >= 6) {
                          setHint('Maksimal 6 ta yutuq badgesi qo‘shish mumkin.');
                          setTimeout(() => setHint(null), 2600);
                          return;
                        }
                        if (!canUseCeo && /\b(founder|ceo|asoschi)\b/i.test(lbl)) {
                          notifyCeoLocked(lbl);
                          return;
                        }
                        setCustomBadges((prev) => [
                          ...prev,
                          {
                            id: `cb_${Date.now().toString(36)}`,
                            label: lbl,
                            icon: badgeIconInput || '⭐',
                            color: badgeColorInput,
                          },
                        ]);
                        setBadgeLabelInput('');
                      }
                    }}
                    placeholder="Yangi badge nomi (masalan: Turnir g‘olibi)"
                    className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-white/10 dark:bg-[#130D28]"
                  />
                  <button
                    type="button"
                    disabled={!badgeLabelInput.trim() || customBadges.length >= 6}
                    onClick={() => {
                      const lbl = badgeLabelInput.trim();
                      if (!lbl || customBadges.length >= 6) return;
                      if (!canUseCeo && /\b(founder|ceo|asoschi)\b/i.test(lbl)) {
                        notifyCeoLocked(lbl);
                        return;
                      }
                      setCustomBadges((prev) => [
                        ...prev,
                        {
                          id: `cb_${Date.now().toString(36)}`,
                          label: lbl,
                          icon: badgeIconInput || '⭐',
                          color: badgeColorInput,
                        },
                      ]);
                      setBadgeLabelInput('');
                    }}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-45"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Qo‘shish
                  </button>
                </div>
              </div>
            </div>

            {(photoURL || bannerUrl) ? (
              <div className="flex flex-wrap gap-2">
                {photoURL ? (
                  <button
                    type="button"
                    onClick={() => setPhotoURL('')}
                    className="rounded-lg bg-slate-200/70 px-3 py-1.5 text-xs dark:bg-white/10"
                  >
                    Avatar rasmini olib tashlash
                  </button>
                ) : null}
                {bannerUrl ? (
                  <button
                    type="button"
                    onClick={() => setBannerUrl('')}
                    className="rounded-lg bg-slate-200/70 px-3 py-1.5 text-xs dark:bg-white/10"
                  >
                    Banner rasmini olib tashlash
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Tab 2: Steam-style Full Profile Customization */}
        {tab === 'steam' ? (
          <div className="space-y-4">
            {/* One-click Style Presets */}
            <div>
              <div className="mb-1.5 text-[11px] font-semibold text-slate-500 dark:text-purple-200/75">
                Tayyor uslublar — 14 ta (1 bosishda hammasi o‘zgaradi)
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { id: 'sakura' as const, label: '🌸 Sakura', tag: 'PINK', cls: 'border-pink-500/40 from-[#1A071E] to-[#3B0A32] text-pink-100' },
                  { id: 'ghoul' as const, label: '† ZXC Ghoul', tag: 'CEO ONLY', ceoOnly: true, cls: 'border-red-500/65 from-[#090204] to-[#5C0A0A] text-red-50 shadow-[0_0_16px_rgba(239,68,68,0.28)]' },
                  { id: 'imperial' as const, label: '👑 Imperial CEO', tag: 'GOLD', cls: 'border-amber-400/50 from-[#0C0903] to-[#3B2A06] text-amber-100' },
                  { id: 'cyberpunk' as const, label: '⚡ Cyberpunk', tag: 'CYAN', cls: 'border-cyan-400/45 from-[#040B14] to-[#0E3A4C] text-cyan-100' },
                  { id: 'bloodmoon' as const, label: '🥀 Blood Moon', tag: 'CRIMSON', cls: 'border-rose-500/45 from-[#0A0305] to-[#450A14] text-rose-100' },
                  { id: 'phantom' as const, label: '01 Phantom', tag: 'MATRIX', cls: 'border-emerald-400/45 from-[#020A06] to-[#064E3B] text-emerald-100' },
                  { id: 'vaporwave' as const, label: '▲ Vaporwave', tag: 'RETRO', cls: 'border-fuchsia-400/45 from-[#120526] to-[#581C87] text-fuchsia-100' },
                  { id: 'abyssal' as const, label: '❄ Abyssal', tag: 'FROST', cls: 'border-sky-400/45 from-[#030A18] to-[#0C4A6E] text-sky-100' },
                  { id: 'celestial' as const, label: '🪽 Celestial', tag: 'ANGEL', cls: 'border-amber-200/45 from-[#0D0E20] to-[#312E6B] text-amber-50' },
                  { id: 'monarch' as const, label: '⚔ Monarch', tag: 'SHADOW', cls: 'border-indigo-400/50 from-[#050210] to-[#271764] text-indigo-100' },
                  { id: 'eclipse_style' as const, label: '◐ Eclipse', tag: 'SOLAR', cls: 'border-orange-500/50 from-[#080301] to-[#6B2308] text-orange-100' },
                  { id: 'toxic' as const, label: '☢ Toxic Acid', tag: 'LIME', cls: 'border-lime-400/45 from-[#040802] to-[#264207] text-lime-100' },
                  { id: 'velvet' as const, label: '♦ Velvet Noir', tag: 'WINE', cls: 'border-rose-300/45 from-[#11030A] to-[#4C0D26] text-rose-100' },
                  { id: 'borealis' as const, label: '⋆ Borealis', tag: 'AURORA', cls: 'border-teal-300/45 from-[#030C14] to-[#0F4A4A] text-teal-50' },
                ].map((p) => {
                  const ceoLocked = Boolean(p.ceoOnly && !canUseCeo);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyStylePreset(p.id)}
                      className={`relative flex flex-col items-start gap-0.5 rounded-xl border bg-gradient-to-br px-3 py-2 text-left text-[11px] font-bold transition-transform hover:scale-[1.02] ${p.cls} ${ceoLocked ? 'opacity-75' : ''}`}
                    >
                      <span className="w-full truncate pr-4">{p.label}</span>
                      <span className="font-mono text-[9px] opacity-80">{p.tag}</span>
                      {ceoLocked ? (
                        <Lock className="absolute top-2 right-2 h-3 w-3 text-amber-300" />
                      ) : p.ceoOnly ? (
                        <Crown className="absolute top-2 right-2 h-3 w-3 text-amber-300" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Free Custom Color Picker */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-[#0A0716]">
              <div className="mb-2 flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Profil maxsus rangi (erkin tanlash)
                </label>
                <span className="font-mono text-[11px] text-[var(--accent)]">
                  {(profileAccentColor || themeAccent).toUpperCase()}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:border-white/20 dark:bg-[#171128] dark:text-white">
                  <input
                    type="color"
                    value={profileAccentColor || themeAccent}
                    onChange={(e) => setProfileAccentColor(e.target.value)}
                    className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  Palitra
                </label>
                {FREE_COLOR_SWATCHES.map((sw) => (
                  <button
                    key={sw.color}
                    type="button"
                    title={sw.label}
                    onClick={() => setProfileAccentColor(sw.color)}
                    style={{ backgroundColor: sw.color }}
                    className={`h-6 w-6 rounded-full border border-white/25 transition-transform hover:scale-110 ${
                      (profileAccentColor || '').toLowerCase() === sw.color.toLowerCase()
                        ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0A0716]'
                        : ''
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Artwork Showcase Image / GIF Uploader */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-[#0A0716]">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <ImagePlus className="h-3.5 w-3.5 text-[var(--accent)]" />
                  Artwork vitrinasi (Rasm / GIF)
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={uploadingArtMain}
                    onClick={() => artMainFileRef.current?.click()}
                    className="rounded-lg bg-[var(--accent)] px-2.5 py-1 text-[11px] font-semibold text-white disabled:opacity-50"
                  >
                    {uploadingArtMain ? 'Yuklanmoqda...' : 'Asosiy rasm/GIF'}
                  </button>
                  <button
                    type="button"
                    disabled={uploadingArtSide || artworkSideUrls.length >= 3}
                    onClick={() => artSideFileRef.current?.click()}
                    className="rounded-lg border border-slate-300 px-2.5 py-1 text-[11px] font-semibold text-slate-700 disabled:opacity-40 dark:border-white/15 dark:text-white"
                  >
                    {uploadingArtSide ? '...' : `+ Yon (${artworkSideUrls.length}/3)`}
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {artworkMainUrl ? (
                  <div className="relative h-14 w-28 overflow-hidden rounded-lg border border-white/15 bg-black/40">
                    <img
                      src={artworkMainUrl}
                      alt="Artwork"
                      onError={(e) => {
                        e.currentTarget.style.opacity = '0.25';
                      }}
                      className="h-full w-full object-cover"
                    />
                    {isGifAsset(artworkMainUrl) ? (
                      <span className="absolute bottom-1 left-1 rounded bg-black/80 px-1 font-mono text-[8.5px] font-bold text-cyan-300">
                        GIF
                      </span>
                    ) : null}
                    <button
                      type="button"
                      title="Asosiy rasmni olib tashlash"
                      onClick={() => setArtworkMainUrl('')}
                      className="absolute top-1 right-1 rounded-full bg-black/75 p-0.5 text-white hover:bg-rose-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ) : (
                  <span className="text-[11px] text-slate-400">Asosiy rasm yuklanmagan (banner ko‘rinadi)</span>
                )}
                {artworkSideUrls.map((url, idx) => (
                  <div key={url + idx} className="relative h-14 w-14 overflow-hidden rounded-lg border border-white/15 bg-black/40">
                    <img
                      src={url}
                      alt={`Yon ${idx + 1}`}
                      onError={(e) => {
                        e.currentTarget.style.opacity = '0.25';
                      }}
                      className="h-full w-full object-cover"
                    />
                    {isGifAsset(url) ? (
                      <span className="absolute bottom-0.5 left-0.5 rounded bg-black/80 px-1 font-mono text-[8px] font-bold text-cyan-300">
                        GIF
                      </span>
                    ) : null}
                    <button
                      type="button"
                      title="Yon rasmni o‘chirish"
                      onClick={() => setArtworkSideUrls((prev) => prev.filter((_, i) => i !== idx))}
                      className="absolute top-1 right-1 rounded-full bg-black/75 p-0.5 text-white hover:bg-rose-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                {(artworkMainUrl || artworkSideUrls.length > 0) ? (
                  <button
                    type="button"
                    onClick={() => {
                      setArtworkMainUrl('');
                      setArtworkSideUrls([]);
                    }}
                    className="rounded-lg border border-rose-500/35 px-2 py-1 text-[10.5px] font-semibold text-rose-500 hover:bg-rose-500/10"
                  >
                    Tozalash
                  </button>
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 flex items-center gap-1 text-xs font-medium text-slate-500">
                  <MapPin className="h-3 w-3" /> Manzil / Shahar
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Masalan: Toshkent, O‘zbekiston"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-purple-500/20 dark:bg-[#0A0716]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-500">Sevimli mashg‘ulot / O‘yin</label>
                <input
                  type="text"
                  maxLength={60}
                  value={favoriteActivity}
                  onChange={(e) => setFavoriteActivity(e.target.value)}
                  placeholder="Masalan: CS2, Kod yozish, Dizayn"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-purple-500/20 dark:bg-[#0A0716]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-500">
                Profil teglari (4 tagacha)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={20}
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddTag();
                    }
                  }}
                  placeholder="Teg qo‘shing (masalan: developer)"
                  className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm dark:border-purple-500/20 dark:bg-[#0A0716]"
                />
                <button
                  type="button"
                  onClick={handleAddTag}
                  disabled={profileTags.length >= 4 || !tagInput.trim()}
                  className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
                >
                  Qo‘shish
                </button>
              </div>
              {profileTags.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {profileTags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-lg border border-purple-500/30 bg-purple-500/10 px-2.5 py-1 text-xs font-semibold text-purple-700 dark:text-purple-200"
                    >
                      #{tag}
                      <button
                        type="button"
                        onClick={() => setProfileTags((prev) => prev.filter((t) => t !== tag))}
                        className="text-purple-400 hover:text-rose-400"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              ) : null}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-500">
                To‘liq profil sahifasi foni (Steam Background)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {PROFILE_BACKGROUNDS.map((bg) => {
                  const ceoLocked = Boolean(bg.ceoOnly && !canUseCeo);
                  const locked = bg.premium && !canUsePremium;
                  return (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => {
                        if (ceoLocked) return notifyCeoLocked(bg.label);
                        if (locked) return notifyLocked(bg.label);
                        setProfileBg(bg.id);
                      }}
                      className={`relative flex h-12 items-center justify-center overflow-hidden rounded-xl border text-[11px] font-semibold text-white ${bg.className} ${
                        profileBg === bg.id
                          ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/60'
                          : 'border-white/15 opacity-85 hover:opacity-100'
                      }`}
                    >
                      <span className="rounded bg-black/55 px-1.5 py-0.5">{bg.label}</span>
                      {ceoLocked ? (
                        <span className="absolute top-1 right-1 flex items-center gap-0.5 rounded bg-amber-500/90 px-1 font-mono text-[8px] font-extrabold text-black">
                          CEO
                        </span>
                      ) : locked ? (
                        <Lock className="absolute top-1 right-1 h-3 w-3 text-amber-300" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-500">Profil joylashuvi (Layout)</label>
              <div className="grid grid-cols-3 gap-2">
                {PROFILE_LAYOUTS.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setProfileLayout(l.id)}
                    className={`rounded-xl border p-2.5 text-left transition-colors ${
                      profileLayout === l.id
                        ? 'border-[var(--accent)] bg-[var(--accent)]/15'
                        : 'border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-[#0A0716]'
                    }`}
                  >
                    <div className="text-xs font-bold">{l.label}</div>
                    <div className="mt-0.5 text-[10.5px] text-slate-500 dark:text-purple-200/60">{l.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-500">
                Vitrinada ko‘rsatiladigan bo‘limlar
              </label>
              <div className="flex flex-wrap gap-1.5">
                {SHOWCASE_OPTIONS.map((opt) => {
                  const active = profileShowcases.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleShowcase(opt.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[var(--accent)] text-white'
                          : 'bg-slate-100 text-slate-600 dark:bg-[#0A0716] dark:text-purple-200/60'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Floating Particles & Divider */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-500">
                Uchuvchi animatsiyali zarrachalar (Steam effekti)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {PROFILE_PARTICLES.map((pt) => {
                  const ceoLocked = Boolean(pt.ceoOnly && !canUseCeo);
                  return (
                    <button
                      key={pt.id}
                      type="button"
                      onClick={() => {
                        if (ceoLocked) return notifyCeoLocked(pt.label);
                        setProfileParticles(pt.id);
                      }}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                        profileParticles === pt.id
                          ? 'bg-[var(--accent)] text-white'
                          : 'bg-slate-100 text-slate-600 dark:bg-[#0A0716] dark:text-purple-200/70'
                      }`}
                    >
                      {ceoLocked ? <Lock className="h-3 w-3 text-amber-400" /> : null}
                      {pt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-500">
                Bezovchi ajratkich (Divider)
              </label>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {SHOWCASE_DIVIDERS.map((dv) => {
                  const ceoLocked = Boolean(dv.ceoOnly && !canUseCeo);
                  return (
                    <button
                      key={dv.id}
                      type="button"
                      onClick={() => {
                        if (ceoLocked) return notifyCeoLocked(dv.label);
                        setShowcaseDivider(dv.id);
                      }}
                      className={`inline-flex items-center justify-center gap-1 truncate rounded-lg border px-2.5 py-1.5 text-center text-[11px] font-medium transition-colors ${
                        showcaseDivider === dv.id
                          ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-white/10 dark:bg-[#0A0716] dark:text-purple-200/70'
                      }`}
                    >
                      {ceoLocked ? <Lock className="h-3 w-3 shrink-0 text-amber-400" /> : null}
                      <span className="truncate">{dv.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Item Showcase 5-slot Emoji Picker */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-medium text-slate-500">
                  Item Showcase belgilari (5 tagacha)
                </label>
                <span className="text-sm">{showcaseItems.join(' ')}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SHOWCASE_ITEM_PRESETS.map((em) => {
                  const active = showcaseItems.includes(em);
                  return (
                    <button
                      key={em}
                      type="button"
                      onClick={() => toggleShowcaseItem(em)}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg border text-base transition-transform hover:scale-110 ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent)]/20 ring-1 ring-[var(--accent)]'
                          : 'border-slate-200 bg-slate-100 dark:border-white/10 dark:bg-[#0A0716]'
                      }`}
                    >
                      {em}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Music Track & Favorite Quote/Guide Card */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="flex items-center gap-1 text-xs font-medium text-slate-500">
                  <Music className="h-3 w-3" /> Sevimli qo‘shiq + Haqiqiy MP3
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={profileSong}
                  onChange={(e) => setProfileSong(e.target.value)}
                  placeholder="Masalan: TK — Unravel (Acoustic)"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-purple-500/20 dark:bg-[#0A0716]"
                />
                <input
                  ref={songFileRef}
                  type="file"
                  accept="audio/mpeg,audio/wav,audio/ogg,audio/mp4,audio/webm,.mp3,.m4a,.ogg,.wav"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    if (!f) return;
                    setUploadError(null);
                    setUploadingSong(true);
                    try {
                      const att = await api.uploadFile(f);
                      setProfileSongUrl(att.url);
                      if (!profileSong.trim()) {
                        setProfileSong(f.name.replace(/\.[^.]+$/, '').slice(0, 80));
                      }
                      setHint('Musiqa yuklandi! Saqlash uchun «Saqlash» tugmasini bosing.');
                      setTimeout(() => setHint(null), 3000);
                    } catch (err) {
                      setUploadError(err instanceof Error ? err.message : 'Audio yuklanmadi');
                    } finally {
                      setUploadingSong(false);
                    }
                  }}
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={uploadingSong}
                    onClick={() => songFileRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-purple-500/35 bg-purple-500/10 px-2.5 py-1 text-[11px] font-semibold text-purple-600 hover:bg-purple-500/20 disabled:opacity-50 dark:text-purple-200"
                  >
                    <Upload className="h-3 w-3" />
                    {uploadingSong ? 'Yuklanmoqda...' : profileSongUrl ? 'MP3 almashtirish' : 'MP3 / Audio yuklash'}
                  </button>
                  {profileSongUrl ? (
                    <button
                      type="button"
                      onClick={() => setProfileSongUrl('')}
                      className="rounded-lg border border-rose-500/30 px-2 py-1 text-[11px] font-semibold text-rose-500 hover:bg-rose-500/10"
                    >
                      Olib tashlash
                    </button>
                  ) : null}
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-500">Sevimli karta / Sarlavha</label>
                <input
                  type="text"
                  maxLength={64}
                  value={featuredGuideTitle}
                  onChange={(e) => setFeaturedGuideTitle(e.target.value)}
                  placeholder="Masalan: Tokyo Ghoul"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-purple-500/20 dark:bg-[#0A0716]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">Sevimli karta izohi / Iqtibos</label>
              <input
                type="text"
                maxLength={140}
                value={featuredGuideNote}
                onChange={(e) => setFeaturedGuideNote(e.target.value)}
                placeholder="Qisqa iqtibos yoki eslatma..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-purple-500/20 dark:bg-[#0A0716]"
              />
            </div>

            {/* Entrance Effect & Cursor Trail */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-500">
                  Profil kirish effekti
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {PROFILE_INTRO_EFFECTS.map((ef) => {
                    const ceoLocked = Boolean(ef.ceoOnly && !canUseCeo);
                    return (
                      <button
                        key={ef.id}
                        type="button"
                        onClick={() => {
                          if (ceoLocked) return notifyCeoLocked(ef.label);
                          setProfileIntroEffect(ef.id);
                        }}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          profileIntroEffect === ef.id
                            ? 'border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--accent)]'
                            : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:bg-[#0A0716] dark:text-slate-300'
                        }`}
                      >
                        {ceoLocked ? <Lock className="h-3 w-3 text-amber-400" /> : null}
                        {ef.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-500">
                  Kursor izi effekti
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {PROFILE_CURSOR_EFFECTS.map((cf) => {
                    const ceoLocked = Boolean(cf.ceoOnly && !canUseCeo);
                    return (
                      <button
                        key={cf.id}
                        type="button"
                        onClick={() => {
                          if (ceoLocked) return notifyCeoLocked(cf.label);
                          setProfileCursorEffect(cf.id);
                        }}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          profileCursorEffect === cf.id
                            ? 'border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--accent)]'
                            : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:bg-[#0A0716] dark:text-slate-300'
                        }`}
                      >
                        {ceoLocked ? <Lock className="h-3 w-3 text-amber-400" /> : null}
                        {cf.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-xs font-medium text-slate-500">
                <span>Bloklar shaffofligi</span>
                <span className="font-mono text-[var(--accent)]">{profileOpacity}%</span>
              </div>
              <input
                type="range"
                min={55}
                max={100}
                value={profileOpacity}
                onChange={(e) => setProfileOpacity(Number(e.target.value))}
                className="w-full accent-[var(--accent)]"
              />
            </div>
          </div>
        ) : null}

        {/* Tab 3: Premium Appearance */}
        {tab === 'premium' ? (
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-500">Animatsiyali avatar foni</label>
              <div className="flex flex-wrap gap-2">
                {ANIMATED_AVATAR_PRESETS.map((p) => {
                  const locked = p.premium && !canUsePremium;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        if (locked) return notifyLocked(p.label);
                        setAnimatedAvatar(p.id);
                        setPhotoURL('');
                      }}
                      style={{ backgroundImage: p.bg }}
                      title={locked ? `${p.label} (Premium)` : p.label}
                      className={`animated-avatar-bg relative h-9 w-9 rounded-full ${animatedAvatar === p.id && !photoURL ? 'ring-2 ring-[var(--accent)] ring-offset-2 dark:ring-offset-[#1A1E27]' : ''} ${locked ? 'opacity-65' : ''}`}
                    >
                      {locked ? (
                        <Lock className="mx-auto h-3.5 w-3.5 text-white drop-shadow" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-500">Avatar shakli</label>
              <div className="flex flex-wrap gap-1.5">
                {AVATAR_SHAPES.map((s) => {
                  const locked = s.premium && !canUsePremium;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        if (locked) return notifyLocked(s.label);
                        setAvatarShape(s.id);
                      }}
                      className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium ${avatarShape === s.id ? 'bg-[var(--accent)] text-white' : 'bg-slate-100 text-slate-600 dark:bg-[#0F1115] dark:text-slate-300'}`}
                    >
                      {locked ? <Lock className="h-3 w-3 text-amber-500" /> : null}
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-medium text-slate-500">
                  Avatar ramkalari (animatsiyali SVG — {AVATAR_DECORATIONS.length} ta)
                </label>
                <span className="font-mono text-[10px] text-purple-400">
                  {AVATAR_DECORATIONS.find((x) => x.id === avatarDecoration)?.label || 'Yo‘q'}
                </span>
              </div>
              <div className="chat-scroll grid max-h-60 grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-5">
                {AVATAR_DECORATIONS.map((d) => {
                  const ceoLocked = Boolean(d.ceoOnly && !canUseCeo);
                  const locked = d.premium && !canUsePremium;
                  const active = avatarDecoration === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {
                        if (ceoLocked) return notifyCeoLocked(d.label);
                        if (locked) return notifyLocked(d.label);
                        setAvatarDecoration(d.id);
                      }}
                      title={ceoLocked ? `${d.label} (Faqat CEO)` : locked ? `${d.label} (Premium)` : d.label}
                      className={`group relative flex flex-col items-center gap-1.5 rounded-xl border p-2 text-center transition-all ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent)]/15 ring-1 ring-[var(--accent)]'
                          : 'border-slate-200/80 bg-slate-100/70 hover:border-[var(--accent)]/50 dark:border-white/[0.08] dark:bg-[#0D081B]'
                      }`}
                    >
                      <div className="relative flex h-11 w-11 items-center justify-center">
                        <div className="h-7 w-7 rounded-full bg-gradient-to-br from-[#231942] to-[#0E091E] ring-1 ring-white/10" />
                        <div className="pointer-events-none absolute inset-[8px]">
                          <AvatarFrame decoration={d.id} shape={avatarShape} />
                        </div>
                      </div>
                      <span className="w-full truncate text-[10px] font-medium leading-tight text-slate-700 dark:text-purple-100/85">
                        {d.label}
                      </span>
                      {ceoLocked ? (
                        <span className="absolute top-1 right-1 rounded bg-amber-500/90 px-1 font-mono text-[7.5px] font-extrabold text-black">
                          CEO
                        </span>
                      ) : locked ? (
                        <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-black/65">
                          <Lock className="h-2.5 w-2.5 text-amber-300" />
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-500">Profil banneri</label>
              <div className="flex flex-wrap gap-2">
                {BANNER_PRESETS.map((b) => {
                  const ceoLocked = Boolean(b.ceoOnly && !canUseCeo);
                  const locked = b.premium && !canUsePremium;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        if (ceoLocked) return notifyCeoLocked(b.label);
                        if (locked) return notifyLocked(b.label);
                        setBannerStyle(b.id);
                        setBannerUrl('');
                      }}
                      title={ceoLocked ? `${b.label} (Faqat CEO)` : locked ? `${b.label} (Premium)` : b.label}
                      className={`relative h-9 w-16 overflow-hidden rounded-lg ${b.className} ${bannerStyle === b.id && !bannerUrl ? 'ring-2 ring-[var(--accent)] ring-offset-2 dark:ring-offset-[#1A1E27]' : ''}`}
                    >
                      {b.image ? (
                        <img src={b.image} alt={b.label} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                      ) : null}
                      {ceoLocked ? (
                        <span className="absolute inset-0 flex items-center justify-center bg-black/55 font-mono text-[8px] font-extrabold text-amber-300">
                          CEO
                        </span>
                      ) : locked ? (
                        <span className="absolute inset-0 flex items-center justify-center bg-black/45">
                          <Lock className="h-3.5 w-3.5 text-amber-300" />
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-500">Profil kartasi mavzusi</label>
              <div className="flex flex-wrap gap-1.5">
                {PROFILE_THEMES.map((pt) => {
                  const ceoLocked = Boolean(pt.ceoOnly && !canUseCeo);
                  const locked = pt.premium && !canUsePremium;
                  return (
                    <button
                      key={pt.id}
                      type="button"
                      onClick={() => {
                        if (ceoLocked) return notifyCeoLocked(pt.label);
                        if (locked) return notifyLocked(pt.label);
                        setProfileTheme(pt.id);
                      }}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium ${profileTheme === pt.id ? 'bg-[var(--accent)] text-white' : 'bg-slate-100 text-slate-600 dark:bg-[#0F1115] dark:text-slate-300'}`}
                    >
                      {ceoLocked ? <Crown className="h-3 w-3 text-amber-400" /> : locked ? <Lock className="h-3 w-3 text-amber-500" /> : null}
                      {pt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-500">Profil ramkasi (card glow)</label>
              <div className="flex flex-wrap gap-1.5">
                {PROFILE_FRAMES.map((pf) => {
                  const ceoLocked = Boolean(pf.ceoOnly && !canUseCeo);
                  const locked = pf.premium && !canUsePremium;
                  return (
                    <button
                      key={pf.id}
                      type="button"
                      onClick={() => {
                        if (ceoLocked) return notifyCeoLocked(pf.label);
                        if (locked) return notifyLocked(pf.label);
                        setProfileFrame(pf.id);
                      }}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium ${profileFrame === pf.id ? 'bg-[var(--accent)] text-white' : 'bg-slate-100 text-slate-600 dark:bg-[#0F1115] dark:text-slate-300'}`}
                    >
                      {ceoLocked ? <Crown className="h-3 w-3 text-amber-400" /> : locked ? <Lock className="h-3 w-3 text-amber-500" /> : null}
                      {pf.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-500">Ism shula effekti</label>
              <div className="flex flex-wrap gap-1.5">
                {NAME_EFFECTS.map((ne) => {
                  const ceoLocked = Boolean(ne.ceoOnly && !canUseCeo);
                  const locked = ne.premium && !canUsePremium;
                  return (
                    <button
                      key={ne.id}
                      type="button"
                      onClick={() => {
                        if (ceoLocked) return notifyCeoLocked(ne.label);
                        if (locked) return notifyLocked(ne.label);
                        setNameEffect(ne.id);
                      }}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${nameEffect === ne.id ? 'bg-[var(--accent)]/20 ring-1 ring-[var(--accent)]' : 'bg-slate-100 dark:bg-[#0F1115]'}`}
                    >
                      {ceoLocked ? <Crown className="h-3 w-3 text-amber-400" /> : locked ? <Lock className="h-3 w-3 text-amber-500" /> : null}
                      <span className={ne.className}>{ne.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-medium text-slate-500">
                  Nik shrifti ({NAME_FONTS.length} ta eksklyuziv shrift)
                </label>
                <span className="font-mono text-[10px] text-purple-400">
                  {NAME_FONTS.find((f) => f.id === nameFont)?.label || 'Oddiy'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {NAME_FONTS.map((nf) => {
                  const ceoLocked = Boolean(nf.ceoOnly && !canUseCeo);
                  const locked = nf.premium && !canUsePremium;
                  const active = nameFont === nf.id;
                  return (
                    <button
                      key={nf.id}
                      type="button"
                      onClick={() => {
                        if (ceoLocked) return notifyCeoLocked(nf.label);
                        if (locked) return notifyLocked(nf.label);
                        setNameFont(nf.id);
                      }}
                      className={`relative flex min-h-[60px] flex-col items-center justify-center overflow-hidden rounded-xl border px-2 py-2.5 text-center transition-all ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent)]/15 ring-1 ring-[var(--accent)]'
                          : 'border-slate-200/80 bg-slate-100/70 hover:border-[var(--accent)]/50 dark:border-white/[0.08] dark:bg-[#0D081B]'
                      }`}
                    >
                      <span className={`max-w-full truncate text-lg leading-tight text-slate-900 dark:text-white ${nf.className}`}>
                        {displayName.trim() || 'Teledisc'}
                      </span>
                      <span className="mt-1 font-mono text-[9.5px] uppercase tracking-wider text-slate-500 dark:text-purple-200/60">
                        {nf.label}
                      </span>
                      {ceoLocked ? (
                        <span className="absolute top-1.5 right-1.5 rounded bg-amber-500/90 px-1 font-mono text-[7.5px] font-extrabold text-black">
                          CEO
                        </span>
                      ) : locked ? (
                        <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-black/60">
                          <Lock className="h-2.5 w-2.5 text-amber-300" />
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : null}

        {/* Tab 3: Chat Appearance */}
        {tab === 'chat' ? (
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-500">Telegram chat foni</label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {CHAT_WALLPAPERS.map((wp) => {
                  const ceoLocked = Boolean(wp.ceoOnly && !canUseCeo);
                  const locked = wp.premium && !canUsePremium;
                  return (
                    <button
                      key={wp.id}
                      type="button"
                      onClick={() => {
                        if (ceoLocked) return notifyCeoLocked(wp.label);
                        if (locked) return notifyLocked(wp.label);
                        setChatWallpaper(wp.id);
                      }}
                      className={`relative flex h-12 items-center justify-center overflow-hidden rounded-xl border text-xs font-semibold ${wp.className} ${chatWallpaper === wp.id ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/50' : 'border-slate-200 dark:border-white/10'}`}
                    >
                      <span className="rounded bg-black/45 px-1.5 py-0.5 text-[10.5px] text-white">
                        {wp.label}
                      </span>
                      {ceoLocked ? (
                        <span className="absolute top-1 right-1 rounded bg-amber-500/90 px-1 font-mono text-[7.5px] font-extrabold text-black">
                          CEO
                        </span>
                      ) : locked ? (
                        <Lock className="absolute top-1 right-1 h-3 w-3 text-amber-300" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-500">Xabar pufakchalari uslubi</label>
              <div className="flex flex-wrap gap-1.5">
                {BUBBLE_STYLES.map((bs) => {
                  const locked = bs.premium && !canUsePremium;
                  return (
                    <button
                      key={bs.id}
                      type="button"
                      onClick={() => {
                        if (locked) return notifyLocked(bs.label);
                        setBubbleStyle(bs.id);
                      }}
                      className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium ${bubbleStyle === bs.id ? 'bg-[var(--accent)] text-white' : 'bg-slate-100 text-slate-600 dark:bg-[#0F1115] dark:text-slate-300'}`}
                    >
                      {locked ? <Lock className="h-3 w-3 text-amber-500" /> : null}
                      {bs.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-500">
                Ilova urg‘u rangi (erkin tanlash)
              </label>
              <div className="flex flex-wrap items-center gap-2.5">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:border-white/20 dark:bg-[#171128] dark:text-white">
                  <input
                    type="color"
                    value={themeAccent}
                    onChange={(e) => setThemeAccent(e.target.value)}
                    className="h-5 w-5 cursor-pointer rounded-full border-0 bg-transparent p-0"
                  />
                  {themeAccent.toUpperCase()}
                </label>
                {THEME_ACCENTS.map((a) => {
                  const locked = a.premium && !canUsePremium;
                  return (
                    <button
                      key={a.color}
                      type="button"
                      onClick={() => {
                        if (locked) return notifyLocked(a.label);
                        setThemeAccent(a.color);
                      }}
                      style={{ backgroundColor: a.color }}
                      title={locked ? `${a.label} (Premium)` : a.label}
                      className={`flex h-8 w-8 items-center justify-center rounded-full ${themeAccent.toLowerCase() === a.color.toLowerCase() ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-900' : ''}`}
                    >
                      {locked ? <Lock className="h-3.5 w-3.5 text-white drop-shadow" /> : null}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-500">Shrift o‘lchami</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {([
                    { id: 'sm', label: 'Kichik' },
                    { id: 'md', label: 'O‘rtacha' },
                    { id: 'lg', label: 'Katta' },
                  ] as const).map((sz) => (
                    <button
                      key={sz.id}
                      type="button"
                      onClick={() => setFontSize(sz.id)}
                      className={`rounded-lg py-1.5 text-xs font-medium ${fontSize === sz.id ? 'bg-[var(--accent)] text-white' : 'bg-slate-100 text-slate-600 dark:bg-[#0F1115] dark:text-slate-300'}`}
                    >
                      {sz.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-medium dark:border-white/10">
                <span>Ixcham Discord rejimi</span>
                <input
                  type="checkbox"
                  checked={compactMode}
                  onChange={(e) => setCompactMode(e.target.checked)}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
              </label>
            </div>
          </div>
        ) : null}

        <div className="flex items-center justify-between border-t border-slate-200 pt-3 dark:border-white/10">
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-500/10"
          >
            <LogOut className="h-3.5 w-3.5" /> Chiqish
          </button>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="rounded-lg px-3 py-2 text-xs font-medium text-slate-500">
              Bekor qilish
            </button>
            <button type="submit" disabled={saving} className="btn-violet-glow rounded-lg px-4 py-2 text-xs font-semibold text-white">
              {saving ? 'Saqlanmoqda...' : 'Saqlash'}
            </button>
          </div>
        </div>
      </form>
    </ModalShell>
  );
}

export function NewDmModal({
  users,
  currentUserId,
  onClose,
  onSelectUser,
}: {
  users: UserProfile[];
  currentUserId: string;
  onClose: () => void;
  onSelectUser: (user: UserProfile) => void;
}) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const filtered = users
    .filter((u) => u.uid !== currentUserId)
    .filter((u) => !q || u.displayName.toLowerCase().includes(q) || u.username.toLowerCase().includes(q));

  return (
    <ModalShell title="Yangi shaxsiy chat" onClose={onClose}>
      <div className="relative mb-3">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ism yoki @login bo‘yicha..."
          className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm dark:border-white/10 dark:bg-[#0F1115]"
        />
      </div>
      <div className="chat-scroll max-h-72 space-y-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-500">Foydalanuvchilar topilmadi.</p>
        ) : (
          filtered.map((u) => (
            <button
              key={u.uid}
              type="button"
              onClick={() => {
                onSelectUser(u);
                onClose();
              }}
              className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left hover:bg-slate-100 dark:hover:bg-white/[0.06]"
            >
              <Avatar name={u.displayName} src={u.photoURL} animatedPreset={u.animatedAvatar} decoration={u.avatarDecoration} shape={u.avatarShape} size="sm" status={u.status} />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 truncate text-sm font-semibold">
                  <span className="truncate">{u.displayName}</span>
                  {u.clanBadge ? <ClanBadge badgeId={u.clanBadge} size="xs" /> : null}
                </div>
                <div className="truncate text-xs text-slate-500">@{u.username}</div>
              </div>
            </button>
          ))
        )}
      </div>
    </ModalShell>
  );
}

export function CreatePollModal({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (question: string, options: string[], multiple: boolean) => Promise<void>;
}) {
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [multiple, setMultiple] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanOpts = options.map((o) => o.trim()).filter(Boolean);
    if (!question.trim() || cleanOpts.length < 2) return;
    await onCreate(question.trim(), cleanOpts, multiple);
    onClose();
  };

  return (
    <ModalShell title="So‘rovnoma yaratish" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="text"
          required
          maxLength={160}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Savolingizni yozing..."
          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-[#0F1115]"
        />
        <div className="space-y-2">
          {options.map((opt, idx) => (
            <input
              key={idx}
              type="text"
              maxLength={80}
              value={opt}
              onChange={(e) => setOptions((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)))}
              placeholder={`Variant ${idx + 1}`}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-[#0F1115]"
            />
          ))}
        </div>
        {options.length < 6 ? (
          <button
            type="button"
            onClick={() => setOptions((prev) => [...prev, ''])}
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)]"
          >
            <Plus className="h-3.5 w-3.5" /> Variant qo‘shish
          </button>
        ) : null}
        <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <input type="checkbox" checked={multiple} onChange={(e) => setMultiple(e.target.checked)} />
          Bir nechta javob tanlashga ruxsat berish
        </label>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-xs text-slate-500">Bekor qilish</button>
          <button type="submit" className="rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white">Yuborish</button>
        </div>
      </form>
    </ModalShell>
  );
}

export function ForwardMessageModal({
  servers,
  channels,
  onClose,
  onForwardToSaved,
  onForwardToChannel,
}: {
  servers: ServerDoc[];
  channels: ChannelDoc[];
  onClose: () => void;
  onForwardToSaved: () => void;
  onForwardToChannel: (channelId: string) => void;
}) {
  return (
    <ModalShell title="Xabarni uzatish" onClose={onClose}>
      <div className="chat-scroll max-h-80 space-y-1 overflow-y-auto">
        <button
          type="button"
          onClick={() => {
            onForwardToSaved();
            onClose();
          }}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium hover:bg-slate-100 dark:hover:bg-white/[0.06]"
        >
          <Bookmark className="h-4 w-4 text-[var(--accent)]" />
          Saqlangan xabarlar
        </button>
        {channels
          .filter((c) => c.type !== 'voice')
          .map((c) => {
            const srv = servers.find((s) => s.id === c.serverId);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  onForwardToChannel(c.id);
                  onClose();
                }}
                className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-white/[0.06]"
              >
                <span className="flex items-center gap-2 truncate">
                  <Hash className="h-4 w-4 text-slate-400" />
                  {c.name}
                </span>
                <span className="truncate text-xs text-slate-400">{srv?.name}</span>
              </button>
            );
          })}
      </div>
    </ModalShell>
  );
}
