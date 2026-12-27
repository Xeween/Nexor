export type UserPresence = 'online' | 'idle' | 'dnd' | 'offline';
export type ServerKind = 'server' | 'broadcast';
export type ChannelType = 'text' | 'announcement' | 'voice';
export type ReactionKey = 'like' | 'love' | 'fire' | 'laugh' | 'clap' | 'eyes';
export type ChatViewMode = 'telegram' | 'discord';
export type HomeFolder = 'all' | 'dm' | 'broadcast' | 'saved';
export type MessageKind = 'text' | 'voice' | 'krujok' | 'file' | 'poll' | 'system' | 'sticker';

export interface ProfileStatOverrides {
  messagesCount?: number | null;
  voiceCount?: number | null;
  krujokCount?: number | null;
  fileCount?: number | null;
  pollCount?: number | null;
  reactionsReceived?: number | null;
  reactionsGiven?: number | null;
  serversCount?: number | null;
  xp?: number | null;
  level?: number | null;
  repScore?: number | null;
  friendsCount?: number | null;
}

export interface CustomAchievementBadge {
  id: string;
  label: string;
  icon: string;
  color: string;
}

export interface UserProfile {
  uid: string;
  username: string;
  displayName: string;
  photoURL: string;
  animatedAvatar: string;
  avatarDecoration: string;
  bannerStyle: string;
  bannerUrl?: string;
  nameEffect: string;
  nameFont?: string;
  bio: string;
  pronouns?: string;
  status: UserPresence;
  statusEmoji?: string;
  customStatus: string;
  profileTheme?: string;
  profileFrame?: string;
  avatarShape?: string;
  chatWallpaper?: string;
  bubbleStyle?: string;
  fontSize?: string;
  compactMode?: boolean;
  isPremium: boolean;
  isVerified: boolean;
  isAdmin: boolean;
  isCeo?: boolean;
  customTitle?: string;
  customBadges?: CustomAchievementBadge[];
  isBanned?: boolean;
  clanBadge?: string;
  badgeTag?: string;
  statOverrides?: ProfileStatOverrides;
  themeAccent: string;
  location?: string;
  favoriteActivity?: string;
  profileBg?: string;
  profileLayout?: string;
  profileShowcases?: string[];
  profileTags?: string[];
  profileOpacity?: number;
  profileAccentColor?: string;
  profileParticles?: string;
  showcaseDivider?: string;
  showcaseItems?: string[];
  artworkMainUrl?: string;
  artworkSideUrls?: string[];
  profileSong?: string;
  profileSongUrl?: string;
  profileIntroEffect?: string;
  profileCursorEffect?: string;
  featuredGuideTitle?: string;
  featuredGuideNote?: string;
  lastSeenAt?: number;
  createdAt: number;
  updatedAt: number;
}

export interface ProfileCommentDoc {
  id: string;
  profileUserId: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  authorAvatar: string;
  authorPreset: string;
  authorDecoration: string;
  authorNameFont?: string;
  authorNameEffect?: string;
  text: string;
  pinned?: boolean;
  createdAt: number;
}

export interface StoryDoc {
  id: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  authorAvatar: string;
  authorPreset: string;
  authorDecoration: string;
  mediaUrl: string;
  mediaType: 'image' | 'video' | 'text';
  caption: string;
  bgGradient: string;
  viewerIds: string[];
  reactions: Record<string, string>; // userId -> emoji
  createdAt: number;
  expiresAt: number;
}

export interface StickerDoc {
  id: string;
  name: string;
  url: string;
  fileId: string;
  mimeType: string;
  uploaderId: string;
  createdAt: number;
}

export interface LeaderboardEntry {
  user: UserProfile;
  repScore: number;
  xp: number;
  level: number;
  messagesCount: number;
}

export type FriendStatus = 'none' | 'friends' | 'outgoing' | 'incoming';

export interface UserProfileDetail {
  user: UserProfile;
  stats: {
    messagesCount: number;
    voiceCount: number;
    krujokCount: number;
    fileCount: number;
    pollCount: number;
    reactionsReceived: number;
    reactionsGiven: number;
    serversCount: number;
    xp: number;
    level: number;
    currentLevelXp: number;
    nextLevelXp: number;
  };
  servers: {
    id: string;
    name: string;
    iconUrl: string;
    iconColor: string;
    kind: ServerKind;
    memberCount: number;
  }[];
  recentMedia: {
    messageId: string;
    url: string;
    name: string;
    mimeType: string;
    createdAt: number;
  }[];
  comments: ProfileCommentDoc[];
  repScore: number;
  repPos: number;
  repNeg: number;
  myRepVote: -1 | 0 | 1;
  friendStatus: FriendStatus;
  friendsCount: number;
}

export interface ServerDoc {
  id: string;
  name: string;
  description: string;
  iconUrl: string;
  iconColor: string;
  ownerId: string;
  inviteCode: string;
  isPublic: boolean;
  kind: ServerKind;
  memberIds: string[];
  createdAt: number;
  updatedAt: number;
}

export interface ChannelDoc {
  id: string;
  serverId: string;
  name: string;
  topic: string;
  type: ChannelType;
  category: string;
  position: number;
  createdBy: string;
  createdAt: number;
}

export interface AttachmentDoc {
  fileId: string;
  url: string;
  name: string;
  mimeType: string;
  size: number;
  duration?: number;
}

export interface PollOption {
  id: string;
  text: string;
  voterIds: string[];
}

export interface PollDoc {
  question: string;
  options: PollOption[];
  multiple: boolean;
}

export interface MessageDoc {
  id: string;
  scopeType: 'channel' | 'dm';
  scopeId: string;
  serverId?: string;
  kind: MessageKind;
  text: string;
  authorId: string;
  replyToId: string;
  replyToAuthor: string;
  replyToText: string;
  forwardedFrom?: string;
  pinned: boolean;
  edited: boolean;
  reactions: Partial<Record<ReactionKey, string[]>>;
  attachment?: AttachmentDoc;
  poll?: PollDoc;
  createdAt: number;
  updatedAt: number;
}

export interface DmThread {
  id: string;
  type: 'dm' | 'saved';
  participantIds: string[];
  lastMessageText: string;
  lastMessageSenderId: string;
  lastMessageAt: number;
  createdAt: number;
}

export interface VoiceParticipant {
  uid: string;
  displayName: string;
  photoURL: string;
  animatedAvatar: string;
  avatarDecoration: string;
  muted: boolean;
  deafened: boolean;
  joinedAt: number;
}

export interface PlatformStats {
  serverStartedAt: number;
  totals: {
    users: number;
    online: number;
    premium: number;
    verified: number;
    servers: number;
    broadcasts: number;
    channels: number;
    messages: number;
    reactions: number;
    files: number;
    filesSize: number;
    voiceActive: number;
  };
  byKind: {
    text: number;
    voice: number;
    krujok: number;
    file: number;
    poll: number;
    system: number;
  };
  dailyActivity: { label: string; count: number }[];
  topServers: {
    id: string;
    name: string;
    description: string;
    iconUrl: string;
    iconColor: string;
    kind: ServerKind;
    memberCount: number;
    channelCount: number;
  }[];
}

export type ActiveLocation =
  | { mode: 'home'; dmThreadId: string | null }
  | { mode: 'server'; serverId: string; channelId: string | null }
  | { mode: 'profile'; userId: string };

export const REACTION_OPTIONS: { key: ReactionKey; emoji: string; label: string }[] = [
  { key: 'like', emoji: '👍', label: 'Ajoyib' },
  { key: 'love', emoji: '❤️', label: 'Yoqdi' },
  { key: 'fire', emoji: '🔥', label: 'Zo‘r' },
  { key: 'laugh', emoji: '😂', label: 'Kulgi' },
  { key: 'clap', emoji: '👏', label: 'Barakalla' },
  { key: 'eyes', emoji: '👀', label: 'Ko‘rdim' },
];

export const ANIMATED_AVATAR_PRESETS = [
  { id: 'aurora', label: 'Aurora', bg: 'linear-gradient(135deg, #2AABEE, #6366F1, #14B8A6)', premium: false },
  { id: 'plasma', label: 'Plazma', bg: 'linear-gradient(135deg, #3B82F6, #EC4899, #8B5CF6)', premium: false },
  { id: 'nebula', label: 'Tumanlik', bg: 'linear-gradient(135deg, #0EA5E9, #1E3A8A, #38BDF8)', premium: false },
  { id: 'emerald', label: 'Zumrad', bg: 'linear-gradient(135deg, #10B981, #047857, #2DD4BF)', premium: false },
  { id: 'solar', label: 'Quyosh', bg: 'linear-gradient(135deg, #F59E0B, #EF4444, #FB923C)', premium: false },
  { id: 'sakura', label: 'Sakura', bg: 'linear-gradient(135deg, #F472B6, #C084FC, #FDA4AF)', premium: false },
  { id: 'galaxy', label: 'Galaktika', bg: 'linear-gradient(135deg, #0F172A, #4F46E5, #06B6D4, #EC4899)', premium: true },
  { id: 'cyber', label: 'Kiber', bg: 'linear-gradient(135deg, #06B6D4, #3B82F6, #A855F7, #22D3EE)', premium: true },
  { id: 'gold', label: 'Qirollik', bg: 'linear-gradient(135deg, #B45309, #FBBF24, #FEF08A, #D97706)', premium: true },
  { id: 'ice', label: 'Muzlik', bg: 'linear-gradient(135deg, #E0F2FE, #38BDF8, #0284C7, #6366F1)', premium: true },
];

export const AVATAR_DECORATIONS: { id: string; label: string; premium: boolean; ceoOnly?: boolean }[] = [
  { id: 'none', label: 'Yo‘q', premium: false },
  { id: 'zxc_ghoul', label: 'ZXC Ghoul', premium: false, ceoOnly: true },
  { id: 'kagune_cross', label: 'Ghoul Xoch', premium: false, ceoOnly: true },
  { id: 'numi_gold', label: 'Oltin halqa', premium: false },
  { id: 'numi_silver', label: 'Kumush halqa', premium: false },
  { id: 'numi_solar', label: 'Quyosh yoyi', premium: false },
  { id: 'numi_wave', label: 'Moviy to‘lqin', premium: false },
  { id: 'numi_blades', label: 'Samoviy tig‘', premium: true },
  { id: 'numi_wings', label: 'Valkiriya qanoti', premium: true },
  { id: 'numi_crest', label: 'Kristal qalqon', premium: true },
  { id: 'numi_sovereign', label: 'Qirol zirhi', premium: true },
  { id: 'numi_neko', label: 'Mushukcha lenti', premium: true },
  { id: 'numi_citadel', label: 'Muz qal’asi', premium: true },
  { id: 'numi_fang', label: 'Plazma tish', premium: true },
  { id: 'numi_arc', label: 'Chaqmoq yoyi', premium: true },
  { id: 'cosmic', label: 'Kosmik portal', premium: false },
  { id: 'aurora', label: 'Shimoliy yog‘du', premium: false },
  { id: 'fire', label: 'Olovli halqa', premium: false },
  { id: 'sakura', label: 'Sakura gul', premium: false },
  { id: 'mooncat', label: 'Oy mushukchasi', premium: false },
  { id: 'lightning', label: 'Chaqmoq', premium: false },
  { id: 'crown', label: 'Oltin toj', premium: true },
  { id: 'cyber', label: 'Kiber HUD', premium: true },
  { id: 'holo', label: 'Gologramma', premium: true },
  { id: 'frost', label: 'Muz kristali', premium: true },
  { id: 'ember', label: 'Cho‘g‘li aura', premium: true },
  { id: 'royal', label: 'Qirollik', premium: true },
  { id: 'shadow', label: 'Qora tuynuk', premium: true },
  { id: 'angel', label: 'Farishta qanoti', premium: true },
  { id: 'dragon', label: 'Ajdaho zarbasi', premium: true },
  { id: 'cursed_chains', label: 'Zanjirli muhr', premium: true },
  { id: 'kitsune', label: 'Kitsune niqobi', premium: true },
  { id: 'torii', label: 'Torii darvozasi', premium: true },
  { id: 'lotus', label: 'Neon lotus', premium: true },
  { id: 'shattered', label: 'Singan shisha', premium: true },
  { id: 'eclipse', label: 'Qora quyosh', premium: true },
];

export const PREMIUM_BANNER_IMAGES: Record<string, string> = {
  aurora_art: '/src/assets/images/premium_banner_aurora_1797955309117.jpg',
  gold_art: '/src/assets/images/premium_banner_gold_1797955309191.jpg',
  hero: '/src/assets/images/teledisc_hero_workspace_1797953261124.jpg',
};

export const BANNER_PRESETS: { id: string; label: string; className: string; image?: string; premium: boolean; ceoOnly?: boolean }[] = [
  { id: 'cobalt', label: 'Kobalt', className: 'bg-gradient-to-r from-[#0C4A6E] via-[#1D4ED8] to-[#0F172A]', premium: false },
  { id: 'aurora', label: 'Aurora', className: 'bg-gradient-to-r from-[#0F766E] via-[#0284C7] to-[#4F46E5]', premium: false },
  { id: 'sunset', label: 'Shom', className: 'bg-gradient-to-r from-[#9A3412] via-[#DB2777] to-[#4C1D95]', premium: false },
  { id: 'emerald', label: 'Zumrad', className: 'bg-gradient-to-r from-[#064E3B] via-[#059669] to-[#0D9488]', premium: false },
  { id: 'hero', label: 'Studiya', className: 'bg-[#0F172A]', image: PREMIUM_BANNER_IMAGES.hero, premium: false },
  { id: 'sakura', label: 'Sakura', className: 'bg-gradient-to-r from-[#831843] via-[#BE185D] to-[#6366F1]', premium: true },
  { id: 'obsidian', label: 'Obsidian', className: 'bg-gradient-to-r from-[#09090B] via-[#1E293B] to-[#0F172A]', premium: true },
  { id: 'aurora_art', label: 'Aurora Art', className: 'bg-[#061522]', image: PREMIUM_BANNER_IMAGES.aurora_art, premium: true },
  { id: 'gold_art', label: 'Oltin Tosh', className: 'bg-[#0F0E0C]', image: PREMIUM_BANNER_IMAGES.gold_art, premium: true },
  { id: 'ghoul_banner', label: 'ZXC Ghoul', className: 'banner-ghoul', premium: false, ceoOnly: true },
  { id: 'steam_pink', label: 'Steam Sakura', className: 'banner-steam-pink', premium: false },
  { id: 'cyberpunk_banner', label: 'Cyberpunk', className: 'banner-cyberpunk', premium: false },
  { id: 'bloodmoon_banner', label: 'Blood Moon', className: 'banner-bloodmoon', premium: false },
  { id: 'phantom_banner', label: 'Emerald Phantom', className: 'banner-phantom', premium: false },
  { id: 'imperial_banner', label: 'Imperial CEO', className: 'banner-imperial', premium: false },
  { id: 'vaporwave_banner', label: 'Vaporwave', className: 'banner-vaporwave', premium: false },
  { id: 'abyssal_banner', label: 'Abyssal Frost', className: 'banner-abyssal', premium: false },
  { id: 'celestial_banner', label: 'Celestial Angel', className: 'banner-celestial', premium: false },
  { id: 'monarch_banner', label: 'Shadow Monarch', className: 'banner-monarch', premium: false },
  { id: 'eclipse_banner', label: 'Solar Eclipse', className: 'banner-eclipse', premium: false },
  { id: 'toxic_banner', label: 'Toxic Acid', className: 'banner-toxic', premium: false },
  { id: 'velvet_banner', label: 'Velvet Noir', className: 'banner-velvet', premium: false },
  { id: 'borealis_banner', label: 'Aurora Borealis', className: 'banner-borealis', premium: false },
];

export const NAME_EFFECTS: { id: string; label: string; className: string; premium: boolean; ceoOnly?: boolean }[] = [
  { id: 'solid', label: 'Oddiy', className: '', premium: false },
  { id: 'ghoul_glitch', label: 'Ghoul Glitch', className: 'name-effect-ghoul', premium: false, ceoOnly: true },
  { id: 'sky', label: 'Moviy nur', className: 'name-effect-sky', premium: false },
  { id: 'sunset', label: 'Shom', className: 'name-effect-sunset', premium: false },
  { id: 'aurora', label: 'Aurora', className: 'name-effect-aurora', premium: true },
  { id: 'gold', label: 'Premium Oltin', className: 'name-effect-gold', premium: true },
  { id: 'crimson', label: 'Yoqut', className: 'name-effect-crimson', premium: true },
  { id: 'emerald', label: 'Zumrad nur', className: 'name-effect-emerald', premium: true },
  { id: 'cyber', label: 'Kiber shula', className: 'name-effect-cyber', premium: true },
];

export const NAME_FONTS: { id: string; label: string; className: string; premium: boolean; ceoOnly?: boolean }[] = [
  { id: 'default', label: 'Oddiy', className: 'font-display', premium: false },
  { id: 'signature', label: 'Signature', className: 'nick-font-signature', premium: false },
  { id: 'hypik', label: 'Hypik', className: 'nick-font-hypik', premium: false },
  { id: 'gamerock', label: 'Gamerock', className: 'nick-font-gamerock', premium: false },
  { id: 'aquiline', label: 'Aquiline Two', className: 'nick-font-aquiline', premium: false },
  { id: 'jagatraya', label: 'Jagatraya', className: 'nick-font-jagatraya', premium: true },
  { id: 'break', label: 'Break', className: 'nick-font-break', premium: true },
  { id: 'byron', label: 'Byrontrial', className: 'nick-font-byron', premium: true },
  { id: 'blackside', label: 'Blackside', className: 'nick-font-blackside', premium: true },
  { id: 'sigana', label: 'Sigana Condensed', className: 'nick-font-sigana', premium: true },
  { id: 'blastimo', label: 'Blastimo Sans', className: 'nick-font-blastimo', premium: true },
  { id: 'ghoul', label: 'ZXC Ghoul', className: 'nick-font-ghoul', premium: false, ceoOnly: true },
];

export const PROFILE_THEMES: { id: string; label: string; cardClass: string; innerClass: string; premium: boolean; ceoOnly?: boolean }[] = [
  { id: 'clean', label: 'Obsidian', cardClass: 'bg-white dark:bg-[#140E2A]', innerClass: 'bg-slate-50 dark:bg-[#0D091D]', premium: false },
  { id: 'ghoul', label: 'ZXC Ghoul', cardClass: 'bg-[#050203] text-zinc-100', innerClass: 'bg-[#120406]/95 text-zinc-100 border border-red-600/35', premium: false, ceoOnly: true },
  { id: 'steam_pink', label: 'Steam Sakura', cardClass: 'bg-[#0A050D] text-pink-50', innerClass: 'bg-[#150819]/90 text-pink-50 border border-pink-500/25', premium: false },
  { id: 'midnight', label: 'Tun', cardClass: 'bg-[#0B0917] text-slate-100', innerClass: 'bg-[#151128]/90 text-slate-100', premium: false },
  { id: 'glass', label: 'Shisha', cardClass: 'bg-slate-950/75 text-white backdrop-blur-xl', innerClass: 'bg-white/[0.06] text-white', premium: true },
  { id: 'aurora', label: 'Aurora', cardClass: 'bg-gradient-to-br from-[#082F49] via-[#1E1B4B] to-[#042F2E] text-white', innerClass: 'bg-black/30 text-white', premium: true },
  { id: 'sunset', label: 'Shom', cardClass: 'bg-gradient-to-br from-[#431407] via-[#500724] to-[#2E1065] text-white', innerClass: 'bg-black/30 text-white', premium: true },
  { id: 'gold', label: 'Shampan', cardClass: 'bg-gradient-to-br from-[#1C1917] via-[#292524] to-[#451A03] text-amber-50', innerClass: 'bg-black/35 text-amber-50', premium: true },
  { id: 'emerald', label: 'Zumrad', cardClass: 'bg-gradient-to-br from-[#022C22] via-[#064E3B] to-[#0F172A] text-emerald-50', innerClass: 'bg-black/30 text-emerald-50', premium: true },
  { id: 'sakura', label: 'Sakura', cardClass: 'bg-gradient-to-br from-[#4A044E] via-[#831843] to-[#1E1B4B] text-pink-50', innerClass: 'bg-black/30 text-pink-50', premium: true },
  { id: 'cyberpunk', label: 'Cyberpunk', cardClass: 'bg-[#040B14] text-cyan-50', innerClass: 'bg-[#081A2B]/90 text-cyan-50 border border-cyan-500/25', premium: false },
  { id: 'bloodmoon', label: 'Blood Moon', cardClass: 'bg-[#0C0406] text-rose-50', innerClass: 'bg-[#1A080C]/90 text-rose-50 border border-rose-500/25', premium: false },
  { id: 'phantom', label: 'Phantom Matrix', cardClass: 'bg-[#030B08] text-emerald-50', innerClass: 'bg-[#071A12]/90 text-emerald-50 border border-emerald-500/25', premium: false },
  { id: 'imperial', label: 'Imperial CEO', cardClass: 'bg-[#0A0805] text-amber-50', innerClass: 'bg-[#181207]/90 text-amber-50 border border-amber-500/35', premium: false },
  { id: 'vaporwave', label: 'Vaporwave', cardClass: 'bg-[#140724] text-fuchsia-50', innerClass: 'bg-[#220C3B]/90 text-fuchsia-50 border border-fuchsia-500/25', premium: false },
  { id: 'abyssal', label: 'Abyssal Frost', cardClass: 'bg-[#040B16] text-sky-50', innerClass: 'bg-[#0A182D]/90 text-sky-50 border border-sky-400/25', premium: false },
  { id: 'celestial', label: 'Celestial Angel', cardClass: 'bg-[#0F1021] text-amber-50', innerClass: 'bg-[#1C1B36]/90 text-amber-50 border border-amber-200/35', premium: false },
  { id: 'monarch', label: 'Shadow Monarch', cardClass: 'bg-[#05030F] text-indigo-50', innerClass: 'bg-[#11092B]/90 text-indigo-50 border border-indigo-500/35', premium: false },
  { id: 'eclipse_style', label: 'Solar Eclipse', cardClass: 'bg-[#0A0503] text-orange-50', innerClass: 'bg-[#1C0D05]/90 text-orange-50 border border-orange-500/35', premium: false },
  { id: 'toxic', label: 'Toxic Acid', cardClass: 'bg-[#050903] text-lime-50', innerClass: 'bg-[#0F1B06]/90 text-lime-50 border border-lime-400/35', premium: false },
  { id: 'velvet', label: 'Velvet Noir', cardClass: 'bg-[#11040B] text-rose-50', innerClass: 'bg-[#220815]/90 text-rose-50 border border-rose-300/30', premium: false },
  { id: 'borealis', label: 'Aurora Borealis', cardClass: 'bg-[#030D14] text-teal-50', innerClass: 'bg-[#071E29]/90 text-teal-50 border border-teal-400/30', premium: false },
];

export const PROFILE_FRAMES: { id: string; label: string; className: string; premium: boolean; ceoOnly?: boolean }[] = [
  { id: 'none', label: 'Yo‘q', className: 'border border-slate-200 dark:border-purple-500/20', premium: false },
  { id: 'subtle', label: 'Mayin chiziq', className: 'border border-[var(--accent)]/60 shadow-xl', premium: false },
  { id: 'neon', label: 'Neon nur', className: 'profile-frame-neon', premium: true },
  { id: 'gold', label: 'Oltin gardish', className: 'profile-frame-gold', premium: true },
  { id: 'prism', label: 'Prizma', className: 'profile-frame-prism', premium: true },
  { id: 'cyber_hud', label: 'Kiber HUD', className: 'profile-frame-cyber', premium: true },
  { id: 'crimson_void', label: 'Qirmizi Bo‘shliq', className: 'profile-frame-crimson', premium: true },
  { id: 'sakura_glow', label: 'Sakura Nuri', className: 'profile-frame-sakura', premium: true },
  { id: 'eclipse_card', label: 'Qora Quyosh', className: 'profile-frame-eclipse', premium: true },
  { id: 'kitsune_card', label: 'Kitsune', className: 'profile-frame-kitsune', premium: true },
  { id: 'thunder_card', label: 'Chaqmoq', className: 'profile-frame-thunder', premium: true },
  { id: 'obsidian_gold', label: 'Obsidian Oltin', className: 'profile-frame-obs-gold', premium: true },
  { id: 'ghoul_card', label: 'ZXC Ghoul', className: 'profile-frame-ghoul', premium: false, ceoOnly: true },
  { id: 'steam_pink_card', label: 'Steam Pink', className: 'profile-frame-steam-pink', premium: false },
  { id: 'cyberpunk_card', label: 'Cyberpunk', className: 'profile-frame-cyberpunk', premium: false },
  { id: 'bloodmoon_card', label: 'Blood Moon', className: 'profile-frame-bloodmoon', premium: false },
  { id: 'phantom_card', label: 'Phantom', className: 'profile-frame-phantom', premium: false },
  { id: 'imperial_card', label: 'Imperial CEO', className: 'profile-frame-imperial', premium: false },
  { id: 'vaporwave_card', label: 'Vaporwave', className: 'profile-frame-vaporwave', premium: false },
  { id: 'abyssal_card', label: 'Abyssal Frost', className: 'profile-frame-abyssal', premium: false },
  { id: 'celestial_card', label: 'Celestial Angel', className: 'profile-frame-celestial', premium: false },
  { id: 'monarch_card', label: 'Shadow Monarch', className: 'profile-frame-monarch', premium: false },
  { id: 'eclipse_style_card', label: 'Solar Eclipse', className: 'profile-frame-eclipse-style', premium: false },
  { id: 'toxic_card', label: 'Toxic Acid', className: 'profile-frame-toxic', premium: false },
  { id: 'velvet_card', label: 'Velvet Noir', className: 'profile-frame-velvet', premium: false },
  { id: 'borealis_card', label: 'Aurora Borealis', className: 'profile-frame-borealis', premium: false },
];

export const PROFILE_BACKGROUNDS: { id: string; label: string; className: string; premium: boolean; ceoOnly?: boolean }[] = [
  { id: 'obsidian', label: 'Obsidian Violet', className: 'steam-bg-obsidian', premium: false },
  { id: 'ghoul_bg', label: 'ZXC Ghoul', className: 'steam-bg-ghoul', premium: false, ceoOnly: true },
  { id: 'steam_sakura', label: 'Steam Sakura', className: 'steam-bg-steam-sakura', premium: false },
  { id: 'cyberpunk_bg', label: 'Cyberpunk', className: 'steam-bg-cyberpunk', premium: false },
  { id: 'bloodmoon_bg', label: 'Blood Moon', className: 'steam-bg-bloodmoon', premium: false },
  { id: 'phantom_bg', label: 'Emerald Phantom', className: 'steam-bg-phantom', premium: false },
  { id: 'imperial_bg', label: 'Imperial CEO', className: 'steam-bg-imperial', premium: false },
  { id: 'vaporwave_bg', label: 'Vaporwave', className: 'steam-bg-vaporwave', premium: false },
  { id: 'abyssal_bg', label: 'Abyssal Frost', className: 'steam-bg-abyssal', premium: false },
  { id: 'celestial_bg', label: 'Celestial Angel', className: 'steam-bg-celestial', premium: false },
  { id: 'monarch_bg', label: 'Shadow Monarch', className: 'steam-bg-monarch', premium: false },
  { id: 'eclipse_bg', label: 'Solar Eclipse', className: 'steam-bg-eclipse', premium: false },
  { id: 'toxic_bg', label: 'Toxic Acid', className: 'steam-bg-toxic', premium: false },
  { id: 'velvet_bg', label: 'Velvet Noir', className: 'steam-bg-velvet', premium: false },
  { id: 'borealis_bg', label: 'Aurora Borealis', className: 'steam-bg-borealis', premium: false },
  { id: 'midnight', label: 'Tungi osmon', className: 'steam-bg-midnight', premium: false },
  { id: 'aurora', label: 'Aurora', className: 'steam-bg-aurora', premium: true },
  { id: 'cyber', label: 'Kiber Tokyo', className: 'steam-bg-cyber', premium: true },
  { id: 'sakura', label: 'Sakura bog‘i', className: 'steam-bg-sakura', premium: true },
  { id: 'gold', label: 'Oltin saroy', className: 'steam-bg-gold', premium: true },
  { id: 'emerald', label: 'Zumrad tuman', className: 'steam-bg-emerald', premium: true },
  { id: 'crimson', label: 'Qirmizi eclipse', className: 'steam-bg-crimson', premium: true },
  { id: 'void_stars', label: 'Yulduzli bo‘shliq', className: 'steam-bg-stars', premium: true },
];

export const PROFILE_PARTICLES: { id: string; label: string; glyphs: string[]; ceoOnly?: boolean }[] = [
  { id: 'sakura', label: 'Sakura / Yurak', glyphs: ['♡', '✦', '✧', '❀', '◆', '◇'] },
  { id: 'ghoul', label: 'ZXC Ghoul', glyphs: ['†', '死', '赤', '1000-7', '刃', '✖', '◈', '☾'], ceoOnly: true },
  { id: 'cyberpunk', label: 'Cyberpunk', glyphs: ['◢', '◤', '⚡', '◈', '01', '◇'] },
  { id: 'bloodmoon', label: 'Blood Moon', glyphs: ['☾', '†', '🥀', '✦', '♦', '✧'] },
  { id: 'phantom', label: 'Matrix', glyphs: ['0', '1', 'アイ', '∆', 'λ', '▓'] },
  { id: 'imperial', label: 'CEO Oltin', glyphs: ['♛', '♦', '✦', '👑', '✧', '◈'] },
  { id: 'vaporwave', label: 'Vaporwave', glyphs: ['▲', '▼', '✦', '☼', '◇', '✧'] },
  { id: 'abyssal', label: 'Muz / Qor', glyphs: ['❄', '✦', '✧', '◇', '⋆', '☾'] },
  { id: 'celestial', label: 'Farishta', glyphs: ['🪽', '✦', '✧', '☼', '⋆', '◇'] },
  { id: 'monarch', label: 'Shadow Monarch', glyphs: ['♛', '†', '⚔', '✦', '◈', '☾'] },
  { id: 'eclipse_style', label: 'Eclipse', glyphs: ['◐', '☀', '✦', '🔥', '◈', '✧'] },
  { id: 'toxic', label: 'Toxic Acid', glyphs: ['☢', '⚡', '▲', '∆', '01', '◆'] },
  { id: 'velvet', label: 'Velvet Noir', glyphs: ['🥀', '♦', '✧', '♥', '✦', '◇'] },
  { id: 'borealis', label: 'Borealis', glyphs: ['❄', '✦', '⋆', '✧', '◈', '☾'] },
  { id: 'sparkles', label: 'Rangli uchqun', glyphs: ['✦', '✧', '◇', '⋆', '·', '◆'] },
  { id: 'stars', label: 'Yulduzlar', glyphs: ['★', '✦', '✧', '✩', '·', '⋆'] },
  { id: 'none', label: 'O‘chirilgan', glyphs: [] },
];

export const PROFILE_INTRO_EFFECTS: { id: string; label: string; ceoOnly?: boolean }[] = [
  { id: 'none', label: 'Oddiy' },
  { id: 'sakura_bloom', label: 'Sakura nuri' },
  { id: 'ghoul_glitch', label: 'ZXC Glitch', ceoOnly: true },
  { id: 'fade_glow', label: 'Neon kirish' },
  { id: 'scanline', label: 'Kiber skan' },
];

export const PROFILE_CURSOR_EFFECTS: { id: string; label: string; ceoOnly?: boolean }[] = [
  { id: 'none', label: 'Yo‘q' },
  { id: 'sparkles', label: 'Uchqun izi' },
  { id: 'sakura_petals', label: 'Sakura / Yurak' },
  { id: 'ghoul_red', label: 'ZXC Qon izi', ceoOnly: true },
  { id: 'neon_ring', label: 'Neon halqa' },
];

export const STORY_GRADIENTS = [
  'linear-gradient(135deg, #4C1D95, #EC4899)',
  'linear-gradient(135deg, #09090B, #B91C1C)',
  'linear-gradient(135deg, #0C4A6E, #06B6D4)',
  'linear-gradient(135deg, #064E3B, #10B981)',
  'linear-gradient(135deg, #7C2D12, #F59E0B)',
  'linear-gradient(135deg, #1E1B4B, #8B5CF6, #F472B6)',
];

export const SHOWCASE_DIVIDERS: { id: string; label: string; text: string; ceoOnly?: boolean }[] = [
  { id: 'sakura', label: 'Sakura', text: '⋆·˚ ༘ * ── ❀ ── · ˚♡˚ · ── ❀ ── * ༘ ˚·⋆' },
  { id: 'ghoul', label: 'ZXC Ghoul', text: '† ═══════ 死 · 1000-7 · 赤眼 · 死 ═══════ †', ceoOnly: true },
  { id: 'imperial', label: 'Imperial CEO', text: '♛ ════════ ◆ FOUNDER · CEO ◆ ════════ ♛' },
  { id: 'cyberpunk', label: 'Cyberpunk', text: '◢◤ ═══════ ⚡ NETRUNNER ⚡ ═══════ ◥◣' },
  { id: 'bloodmoon', label: 'Blood Moon', text: '☾ ━━━━━━━ 🥀 · ECLIPSE · 🥀 ━━━━━━━ ☽' },
  { id: 'phantom', label: 'Phantom', text: '0101 ───── [ SYSTEM ROOT ] ───── 1010' },
  { id: 'vaporwave', label: 'Vaporwave', text: '▲▼ ────── ☼ AESTHETIC ☼ ────── ▼▲' },
  { id: 'abyssal', label: 'Abyssal', text: '❄ ──────── ✧ · FROST · ✧ ──────── ❄' },
  { id: 'celestial', label: 'Celestial', text: '🪽 ═══════ ☼ · DIVINE · ☼ ═══════ 🪽' },
  { id: 'monarch', label: 'Monarch', text: '⚔ ═══════ ♛ · ARISE · ♛ ═══════ ⚔' },
  { id: 'eclipse_style', label: 'Eclipse', text: '◐ ━━━━━━━ 🔥 · CORONA · 🔥 ━━━━━━━ ◑' },
  { id: 'toxic', label: 'Toxic Acid', text: '☢ ─────── [ HAZARD ZONE ] ─────── ☢' },
  { id: 'velvet', label: 'Velvet Noir', text: '♦ ────── 🥀 · VELVET · 🥀 ────── ♦' },
  { id: 'borealis', label: 'Borealis', text: '⋆ ─────── ❄ AURORA ❄ ─────── ⋆' },
  { id: 'cyber', label: 'Kiber', text: '◢◤ ───────── ◇ ✦ ◇ ───────── ◥◣' },
  { id: 'stars', label: 'Yulduzlar', text: '✧ ˚ · . ──────── ✦ ──────── . · ˚ ✧' },
  { id: 'minimal', label: 'Minimal', text: '─────────────── · ───────────────' },
  { id: 'none', label: 'Yo‘q', text: '' },
];

export const SHOWCASE_ITEM_PRESETS = [
  '💖', '🌸', '⚔️', '💀', '🔥', '👑', '🌙', '⚡', '🦋', '🖤',
  '🎮', '💎', '🌹', '✨', '🩸', '🗡️', '🏆', '❄️', '🥀', '👁️',
  '🪽', '☢️', '🦇', '🎭', '🔮', '☄️',
];

export const FREE_COLOR_SWATCHES = [
  { color: '#EC4899', label: 'Steam Pink' },
  { color: '#EF4444', label: 'ZXC Crimson' },
  { color: '#F59E0B', label: 'CEO Gold' },
  { color: '#06B6D4', label: 'Cyber Cyan' },
  { color: '#10B981', label: 'Phantom Green' },
  { color: '#DC2626', label: 'Blood Moon' },
  { color: '#E879F9', label: 'Vaporwave' },
  { color: '#38BDF8', label: 'Abyssal Frost' },
  { color: '#FDE68A', label: 'Celestial Gold' },
  { color: '#818CF8', label: 'Shadow Monarch' },
  { color: '#F97316', label: 'Solar Eclipse' },
  { color: '#84CC16', label: 'Toxic Acid' },
  { color: '#FB7185', label: 'Velvet Rose' },
  { color: '#2DD4BF', label: 'Borealis Teal' },
  { color: '#FFFFFF', label: 'Monochrome' },
  { color: '#8B5CF6', label: 'Violet' },
];

export const PROFILE_LAYOUTS = [
  { id: 'showcase', label: 'Steam Vitrina', desc: 'Keng profil + yon panel' },
  { id: 'centered', label: 'Markaziy', desc: 'Simmetrik portret ko‘rinish' },
  { id: 'classic', label: 'Klassik', desc: 'Ixcham va tartibli' },
];

export const SHOWCASE_OPTIONS = [
  { id: 'artwork', label: 'Artwork vitrinasi (Rasm/GIF)' },
  { id: 'items', label: 'Item / Emoji vitrinasi' },
  { id: 'guide', label: 'Sevimli karta / Iqtibos' },
  { id: 'stats', label: 'Statistika va Daraja' },
  { id: 'badges', label: 'Badge va Yutuqlar' },
  { id: 'bio', label: 'Haqida va Teglar' },
  { id: 'servers', label: 'Serverlar vitrinasi' },
  { id: 'media', label: 'Galereya (Rasm/GIF)' },
];

export const AVATAR_SHAPES = [
  { id: 'circle', label: 'Doira', premium: false },
  { id: 'squircle', label: 'Squircle', premium: true },
  { id: 'hexagon', label: 'Oltiburchak', premium: true },
];

export const CHAT_WALLPAPERS: { id: string; label: string; className: string; premium: boolean; ceoOnly?: boolean }[] = [
  { id: 'none', label: 'Oddiy', className: 'bg-white dark:bg-[#110C22]', premium: false },
  { id: 'ghoul_wp', label: 'ZXC Ghoul', className: 'chat-wp-ghoul', premium: false, ceoOnly: true },
  { id: 'imperial_wp', label: 'Imperial CEO', className: 'chat-wp-imperial', premium: false },
  { id: 'phantom_wp', label: 'Phantom Matrix', className: 'chat-wp-phantom', premium: false },
  { id: 'bloodmoon_wp', label: 'Blood Moon', className: 'chat-wp-bloodmoon', premium: false },
  { id: 'vaporwave_wp', label: 'Vaporwave', className: 'chat-wp-vaporwave', premium: false },
  { id: 'abyssal_wp', label: 'Abyssal Frost', className: 'chat-wp-abyssal', premium: false },
  { id: 'celestial_wp', label: 'Celestial Angel', className: 'chat-wp-celestial', premium: false },
  { id: 'monarch_wp', label: 'Shadow Monarch', className: 'chat-wp-monarch', premium: false },
  { id: 'eclipse_wp', label: 'Solar Eclipse', className: 'chat-wp-eclipse', premium: false },
  { id: 'toxic_wp', label: 'Toxic Acid', className: 'chat-wp-toxic', premium: false },
  { id: 'velvet_wp', label: 'Velvet Noir', className: 'chat-wp-velvet', premium: false },
  { id: 'borealis_wp', label: 'Aurora Borealis', className: 'chat-wp-borealis', premium: false },
  { id: 'dots', label: 'Nuqtalar', className: 'chat-wp-dots', premium: false },
  { id: 'grid', label: 'Katakcha', className: 'chat-wp-grid', premium: false },
  { id: 'midnight', label: 'Tungi osmon', className: 'chat-wp-midnight', premium: true },
  { id: 'aurora', label: 'Aurora', className: 'chat-wp-aurora', premium: true },
  { id: 'sunset', label: 'Shom nuri', className: 'chat-wp-sunset', premium: true },
  { id: 'sakura', label: 'Sakura', className: 'chat-wp-sakura', premium: true },
  { id: 'cyber', label: 'Kiber to‘r', className: 'chat-wp-cyber', premium: true },
];

export const BUBBLE_STYLES = [
  { id: 'rounded', label: 'Yumaloq', premium: false },
  { id: 'sharp', label: 'Qirrali', premium: false },
  { id: 'soft', label: 'Yumshoq', premium: false },
  { id: 'glass', label: 'Shisha', premium: true },
  { id: 'gradient', label: 'Gradient', premium: true },
];

export const STATUS_EMOJIS = ['🎧', '💻', '🚀', '🔥', '🎮', '☕', '✨', '📚', '🎨', '⚡', '🌙', '🏆'];

export const THEME_ACCENTS = [
  { color: '#8B5CF6', label: 'Violet Tema', premium: false },
  { color: '#2AABEE', label: 'Telegram Sky', premium: false },
  { color: '#5865F2', label: 'Discord Indigo', premium: false },
  { color: '#10B981', label: 'Emerald', premium: false },
  { color: '#EC4899', label: 'Sakura Pink', premium: true },
  { color: '#F59E0B', label: 'Amber Gold', premium: true },
  { color: '#06B6D4', label: 'Cyan Glow', premium: true },
  { color: '#F43F5E', label: 'Crimson Rose', premium: true },
];

export const SLASH_COMMANDS = [
  { cmd: '/poll', desc: 'Interaktiv so‘rovnoma yaratish' },
  { cmd: '/confetti', desc: 'Ekranga bayramona konfetti sochish' },
  { cmd: '/dice', desc: '1 dan 6 gacha zar tashlash' },
  { cmd: '/flip', desc: 'Tanga tashlash (Gerb / Raqam)' },
  { cmd: '/shrug', desc: '¯\\_(ツ)_/¯ belgisini yuborish' },
  { cmd: '/time', desc: 'Joriy vaqtni chatga yuborish' },
];

export const CUSTOM_BADGE_COLORS = [
  { id: 'violet', label: 'Violet', bg: 'bg-purple-500/15 dark:bg-purple-500/20', border: 'border-purple-500/35 dark:border-purple-400/45', text: 'text-purple-800 dark:text-purple-200', dot: '#A78BFA', glow: 'shadow-[0_0_10px_rgba(139,92,246,0.22)]' },
  { id: 'amber', label: 'Oltin', bg: 'bg-amber-500/15 dark:bg-amber-500/20', border: 'border-amber-500/40 dark:border-amber-400/50', text: 'text-amber-800 dark:text-amber-200', dot: '#FBBF24', glow: 'shadow-[0_0_10px_rgba(251,191,36,0.22)]' },
  { id: 'rose', label: 'Qizil', bg: 'bg-rose-500/15 dark:bg-rose-500/20', border: 'border-rose-500/35 dark:border-rose-400/45', text: 'text-rose-800 dark:text-rose-200', dot: '#FB7185', glow: 'shadow-[0_0_10px_rgba(244,63,94,0.22)]' },
  { id: 'emerald', label: 'Zumrad', bg: 'bg-emerald-500/15 dark:bg-emerald-500/20', border: 'border-emerald-500/35 dark:border-emerald-400/45', text: 'text-emerald-800 dark:text-emerald-200', dot: '#34D399', glow: 'shadow-[0_0_10px_rgba(16,185,129,0.22)]' },
  { id: 'sky', label: 'Moviy', bg: 'bg-sky-500/15 dark:bg-sky-500/20', border: 'border-sky-500/35 dark:border-sky-400/45', text: 'text-sky-800 dark:text-sky-200', dot: '#38BDF8', glow: 'shadow-[0_0_10px_rgba(14,165,233,0.22)]' },
  { id: 'pink', label: 'Sakura', bg: 'bg-pink-500/15 dark:bg-pink-500/20', border: 'border-pink-500/35 dark:border-pink-400/45', text: 'text-pink-800 dark:text-pink-200', dot: '#F472B6', glow: 'shadow-[0_0_10px_rgba(236,72,153,0.22)]' },
  { id: 'cyan', label: 'Neon Cyan', bg: 'bg-cyan-500/15 dark:bg-cyan-500/20', border: 'border-cyan-500/35 dark:border-cyan-400/45', text: 'text-cyan-800 dark:text-cyan-200', dot: '#22D3EE', glow: 'shadow-[0_0_10px_rgba(6,182,212,0.22)]' },
  { id: 'indigo', label: 'Indigo', bg: 'bg-indigo-500/15 dark:bg-indigo-500/20', border: 'border-indigo-500/35 dark:border-indigo-400/45', text: 'text-indigo-800 dark:text-indigo-200', dot: '#818CF8', glow: 'shadow-[0_0_10px_rgba(99,102,241,0.22)]' },
] as const;

export const CUSTOM_BADGE_ICONS = [
  '🏆', '🥇', '🎮', '💻', '🎨', '🔥', '⚡', '💎', '🎧', '🌙', '⭐', '🛡️', '🚀', '🌸', '👑', '⚔️',
];

export const CUSTOM_BADGE_PRESETS: CustomAchievementBadge[] = [
  { id: 'champ', label: 'Chempion', icon: '🏆', color: 'amber' },
  { id: 'gamer', label: 'Pro Gamer', icon: '🎮', color: 'violet' },
  { id: 'dev', label: 'Dasturchi', icon: '💻', color: 'cyan' },
  { id: 'designer', label: 'Dizayner', icon: '🎨', color: 'pink' },
  { id: 'streak', label: 'Faol a’zo', icon: '🔥', color: 'rose' },
  { id: 'music', label: 'Meloman', icon: '🎧', color: 'indigo' },
  { id: 'fast', label: 'Tezkor', icon: '⚡', color: 'sky' },
  { id: 'night', label: 'Tungi rejim', icon: '🌙', color: 'violet' },
  { id: 'collector', label: 'Koleksioner', icon: '💎', color: 'emerald' },
  { id: 'guardian', label: 'Qo‘riqchi', icon: '🛡️', color: 'sky' },
];

export const ROLE_TITLE_PRESETS = [
  'Dasturchi',
  'Pro Gamer',
  'Dizayner',
  'Streamer',
  'Kontent ijodkor',
  'Moderator',
  'Jamoa yetakchisi',
  'Musiqachi',
];

