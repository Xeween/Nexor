import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import express from 'express';
import multer from 'multer';
import { WebSocket, WebSocketServer } from 'ws';

// ---------- Config & Directories ----------
const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Secret from env or persisted CSPRNG file in data/ so logins survive server restarts
const SESSION_SECRET_PATH = path.join(DATA_DIR, '.session_secret');
function loadOrCreateSessionSecret(): string {
  const fromEnv = (process.env.SESSION_SECRET || '').trim();
  if (fromEnv) return fromEnv;
  try {
    if (fs.existsSync(SESSION_SECRET_PATH)) {
      const existing = fs.readFileSync(SESSION_SECRET_PATH, 'utf8').trim();
      if (existing.length >= 32) return existing;
    }
  } catch {
    // fall through to regenerate
  }
  const generated = crypto.randomBytes(32).toString('hex');
  try {
    fs.writeFileSync(SESSION_SECRET_PATH, generated, { encoding: 'utf8', mode: 0o600 });
  } catch {
    // in-memory fallback if fs is read-only
  }
  return generated;
}
const SESSION_SECRET = loadOrCreateSessionSecret();
const ENV_ADMIN_PASSCODE = (process.env.ADMIN_PASSCODE || '').trim();
const SERVER_STARTED_AT = Date.now();

// ---------- Data Types ----------
type UserPresence = 'online' | 'idle' | 'dnd' | 'offline';
type ServerKind = 'server' | 'broadcast';
type ChannelType = 'text' | 'announcement' | 'voice';
type ReactionKey = 'like' | 'love' | 'fire' | 'laugh' | 'clap' | 'eyes';
type MessageKind = 'text' | 'voice' | 'krujok' | 'file' | 'poll' | 'system' | 'sticker';

interface StoredUser {
  uid: string;
  username: string;
  displayName: string;
  passwordHash: string; // scrypt salt:hash
  photoURL: string;
  animatedAvatar: string; // preset key: none|aurora|plasma|nebula|emerald|solar|sakura
  avatarDecoration: string; // none|cosmic|fire|sakura|aurora|crown|cyber
  bannerStyle: string; // gradient key or art banner key
  bannerUrl: string; // custom uploaded banner image/GIF (Premium)
  nameEffect: string; // solid|sky|sunset|aurora|gold|crimson|emerald|cyber
  nameFont?: string; // default|signature|hypik|gamerock|aquiline|jagatraya|break|byron|blackside|sigana|blastimo
  bio: string;
  pronouns: string;
  status: UserPresence;
  statusEmoji: string;
  customStatus: string;
  profileTheme: string; // clean|glass|midnight|aurora|sunset|gold|emerald|sakura
  profileFrame: string; // none|subtle|neon|gold|prism
  avatarShape: string; // circle|squircle|hexagon
  chatWallpaper: string; // none|dots|grid|aurora|sunset|midnight|sakura|cyber
  bubbleStyle: string; // rounded|sharp|soft|glass|gradient
  fontSize: string; // sm|md|lg
  compactMode: boolean;
  isPremium: boolean;
  isVerified: boolean;
  isAdmin: boolean;
  isCeo?: boolean;
  customTitle?: string;
  customBadges?: { id: string; label: string; icon: string; color: string }[];
  isBanned: boolean;
  clanBadge: string; // Admin-only collectible badge ID
  badgeTag: string; // Admin-only short badge tag (e.g. unlimited, moon, sasuke)
  statOverrides?: {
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
  };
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

interface ServerRecord {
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

interface ChannelRecord {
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

interface AttachmentRecord {
  fileId: string;
  url: string;
  name: string;
  mimeType: string;
  size: number;
  duration?: number;
}

interface PollOption {
  id: string;
  text: string;
  voterIds: string[];
}

interface PollRecord {
  question: string;
  options: PollOption[];
  multiple: boolean;
}

interface MessageRecord {
  id: string;
  scopeType: 'channel' | 'dm';
  scopeId: string; // channelId or dmThreadId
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
  attachment?: AttachmentRecord;
  poll?: PollRecord;
  createdAt: number;
  updatedAt: number;
}

interface DmThreadRecord {
  id: string;
  type: 'dm' | 'saved';
  participantIds: string[];
  lastMessageText: string;
  lastMessageSenderId: string;
  lastMessageAt: number;
  createdAt: number;
}

interface FileMeta {
  id: string;
  storedName: string;
  originalName: string;
  mimeType: string;
  size: number;
  uploaderId: string;
  createdAt: number;
}

interface ProfileCommentRecord {
  id: string;
  profileUserId: string;
  authorId: string;
  text: string;
  pinned: boolean;
  createdAt: number;
}

interface StoryRecord {
  id: string;
  authorId: string;
  mediaUrl: string;
  mediaType: 'image' | 'video' | 'text';
  caption: string;
  bgGradient: string;
  viewerIds: string[];
  reactions: Record<string, string>;
  createdAt: number;
  expiresAt: number;
}

interface StickerRecord {
  id: string;
  name: string;
  url: string;
  fileId: string;
  mimeType: string;
  uploaderId: string;
  createdAt: number;
}

interface StoreData {
  adminClaimHash: string | null; // scrypt hash when claimed via first-run setup
  users: Record<string, StoredUser>;
  servers: Record<string, ServerRecord>;
  channels: Record<string, ChannelRecord>;
  dmThreads: Record<string, DmThreadRecord>;
  messages: Record<string, MessageRecord>;
  files: Record<string, FileMeta>;
  profileComments?: Record<string, ProfileCommentRecord[]>;
  reputations?: Record<string, Record<string, 1 | -1>>;
  friends?: Record<string, string[]>;
  friendRequests?: Record<string, string[]>; // targetUid -> list of senderUids
  stories?: StoryRecord[];
  stickers?: StickerRecord[];
}

// ---------- Initial Starter Data ----------
function createInitialStore(): StoreData {
  const now = Date.now();
  const servers: Record<string, ServerRecord> = {
    srv_dev_uz: {
      id: 'srv_dev_uz',
      name: 'Dev O‘zbekiston',
      description: 'Dasturchilar, muhandislar va texnologiya ixlosmandlari uchun umumiy server.',
      iconUrl: '/src/assets/images/server_dev_uz_1797953260271.jpg',
      iconColor: '#2563EB',
      ownerId: 'system',
      inviteCode: 'DEVUZ26',
      isPublic: true,
      kind: 'server',
      memberIds: [],
      createdAt: now,
      updatedAt: now,
    },
    srv_design_hub: {
      id: 'srv_design_hub',
      name: 'Dizayn Studiya',
      description: 'UI/UX dizaynerlar, animatsiya va kreativ g‘oyalar hamjamiyati.',
      iconUrl: '/src/assets/images/server_design_hub_1797953259393.jpg',
      iconColor: '#D97706',
      ownerId: 'system',
      inviteCode: 'DESIGN26',
      isPublic: true,
      kind: 'server',
      memberIds: [],
      createdAt: now,
      updatedAt: now,
    },
    srv_gaming: {
      id: 'srv_gaming',
      name: 'O‘yin Klub',
      description: 'Kechki o‘yinlar, turnirlar va ovozli jamoalar makoni.',
      iconUrl: '/src/assets/images/server_gaming_lounge_1797953259715.jpg',
      iconColor: '#0D9488',
      ownerId: 'system',
      inviteCode: 'GAMINGUZ',
      isPublic: true,
      kind: 'server',
      memberIds: [],
      createdAt: now,
      updatedAt: now,
    },
    srv_texno_kanal: {
      id: 'srv_texno_kanal',
      name: 'Texno Yangiliklar',
      description: 'Telegram uslubidagi rasmiy texnologiya yangiliklari kanali.',
      iconUrl: '/src/assets/images/channel_tech_news_1797953259027.jpg',
      iconColor: '#2AABEE',
      ownerId: 'system',
      inviteCode: 'TEXNOUZ',
      isPublic: true,
      kind: 'broadcast',
      memberIds: [],
      createdAt: now,
      updatedAt: now,
    },
  };

  const channels: Record<string, ChannelRecord> = {
    ch_dev_ann: {
      id: 'ch_dev_ann',
      serverId: 'srv_dev_uz',
      name: 'elonlar',
      topic: 'Muhim yangiliklar va e’lonlar kanali.',
      type: 'announcement',
      category: 'Asosiy',
      position: 0,
      createdBy: 'system',
      createdAt: now,
    },
    ch_dev_gen: {
      id: 'ch_dev_gen',
      serverId: 'srv_dev_uz',
      name: 'umumiy-chat',
      topic: 'Erkin suhbat, golosovoy, krujok, fayllar va so‘rovnomalar.',
      type: 'text',
      category: 'Matn kanallari',
      position: 1,
      createdBy: 'system',
      createdAt: now,
    },
    ch_dev_fe: {
      id: 'ch_dev_fe',
      serverId: 'srv_dev_uz',
      name: 'frontend-va-ui',
      topic: 'React, TypeScript, Tailwind va animatsiyalar.',
      type: 'text',
      category: 'Matn kanallari',
      position: 2,
      createdBy: 'system',
      createdAt: now,
    },
    ch_dev_voice: {
      id: 'ch_dev_voice',
      serverId: 'srv_dev_uz',
      name: 'Kod xonasi',
      topic: 'Jonli ovozli muhokama xonasi.',
      type: 'voice',
      category: 'Ovozli xonalar',
      position: 3,
      createdBy: 'system',
      createdAt: now,
    },
    ch_des_show: {
      id: 'ch_des_show',
      serverId: 'srv_design_hub',
      name: 'ishlar-namoyishi',
      topic: 'Yangi dizaynlar va fayllar almashinuvi.',
      type: 'text',
      category: 'Ijodiy xonalar',
      position: 0,
      createdBy: 'system',
      createdAt: now,
    },
    ch_des_voice: {
      id: 'ch_des_voice',
      serverId: 'srv_design_hub',
      name: 'Fikr almashish',
      topic: 'Ovozli dizayn sessiyasi.',
      type: 'voice',
      category: 'Ovozli xonalar',
      position: 1,
      createdBy: 'system',
      createdAt: now,
    },
    ch_game_chat: {
      id: 'ch_game_chat',
      serverId: 'srv_gaming',
      name: 'jamoa-qidirish',
      topic: 'O‘yin uchun sherik topish va natijalar.',
      type: 'text',
      category: 'O‘yin zali',
      position: 0,
      createdBy: 'system',
      createdAt: now,
    },
    ch_game_voice: {
      id: 'ch_game_voice',
      serverId: 'srv_gaming',
      name: 'Lobby #1',
      topic: 'Jamoaviy ovozli kanal.',
      type: 'voice',
      category: 'Ovozli xonalar',
      position: 1,
      createdBy: 'system',
      createdAt: now,
    },
    ch_texno_feed: {
      id: 'ch_texno_feed',
      serverId: 'srv_texno_kanal',
      name: 'yangiliklar-lentasi',
      topic: 'Tezkor xabarlar va e’lonlar lentasi.',
      type: 'announcement',
      category: 'Translyatsiya',
      position: 0,
      createdBy: 'system',
      createdAt: now,
    },
    ch_texno_disc: {
      id: 'ch_texno_disc',
      serverId: 'srv_texno_kanal',
      name: 'muhokama',
      topic: 'Kanal obunachilari izohlari.',
      type: 'text',
      category: 'Translyatsiya',
      position: 1,
      createdBy: 'system',
      createdAt: now,
    },
  };

  return {
    adminClaimHash: null,
    users: {},
    servers,
    channels,
    dmThreads: {},
    messages: {},
    files: {},
    profileComments: {},
    reputations: {},
    friends: {},
    friendRequests: {},
    stories: [],
    stickers: [],
  };
}

function loadStore(): StoreData {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as StoreData;
      if (parsed && typeof parsed === 'object' && parsed.users && parsed.servers) {
        parsed.profileComments = parsed.profileComments || {};
        parsed.reputations = parsed.reputations || {};
        parsed.friends = parsed.friends || {};
        parsed.friendRequests = parsed.friendRequests || {};
        parsed.stories = Array.isArray(parsed.stories) ? parsed.stories : [];
        parsed.stickers = Array.isArray(parsed.stickers) ? parsed.stickers : [];
        for (const u of Object.values(parsed.users)) {
          applyToodzieCeoDefaults(u);
          sanitizeNonCeoGhoul(u);
        }
        return parsed;
      }
    }
  } catch (err) {
    console.error('Failed to load store.json, starting fresh:', err);
  }
  const initial = createInitialStore();
  saveStoreNow(initial);
  return initial;
}

const store: StoreData = loadStore();

let saveTimer: NodeJS.Timeout | null = null;
function saveStoreNow(data: StoreData = store): void {
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}
function scheduleSave(): void {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    try {
      saveStoreNow();
    } catch (err) {
      console.error('Failed to persist store.json:', err);
    }
  }, 200);
}

// ---------- Password Hashing & Token Helpers ----------
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

function signToken(uid: string): string {
  const exp = Date.now() + 7 * 24 * 60 * 60 * 1000;
  const payload = Buffer.from(JSON.stringify({ uid, exp })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): string | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [payload, sig] = parts;
    const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      uid: string;
      exp: number;
    };
    if (!parsed.uid || !parsed.exp || parsed.exp < Date.now()) return null;
    const user = store.users[parsed.uid];
    if (!user || user.isBanned) return null;
    return parsed.uid;
  } catch {
    return null;
  }
}

function safeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${crypto.randomBytes(4).toString('hex')}`;
}

function cleanStr(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function applyToodzieCeoDefaults(u: StoredUser): void {
  if (!u || typeof u.username !== 'string') return;
  if (u.username.toLowerCase() !== 'toodzie') return;
  u.isCeo = true;
  u.isAdmin = true;
  u.isPremium = true;
  u.isVerified = true;
  if (!u.clanBadge) u.clanBadge = 'ceo';
  if (!u.badgeTag) u.badgeTag = 'CEO';
  if (!u.customTitle) u.customTitle = 'Founder & CEO';
  if (!u.profileBg || u.profileBg === 'obsidian') {
    u.profileBg = 'imperial_bg';
    u.profileTheme = 'imperial';
    u.profileFrame = 'imperial_card';
    u.bannerStyle = 'imperial_banner';
    u.avatarDecoration = 'numi_sovereign';
    u.nameFont = 'blackside';
    u.nameEffect = 'gold';
    u.profileParticles = 'imperial';
    u.showcaseDivider = 'imperial';
    u.profileAccentColor = '#F59E0B';
    u.chatWallpaper = 'imperial_wp';
    u.showcaseItems = ['👑', '💎', '⚡', '🏆', '🔥'];
    u.profileIntroEffect = 'fade_glow';
    u.profileCursorEffect = 'sparkles';
    if (!u.featuredGuideTitle) u.featuredGuideTitle = 'Teledisc Founder & CEO';
    if (!u.featuredGuideNote) u.featuredGuideNote = 'Platforma yaratuvchisi va bosh rahbari';
    if (!u.bio) u.bio = 'Teledisc asoschisi va CEO. Telegram × Discord × Steam birlashgan makon.';
  }
}

function sanitizeNonCeoGhoul(u: StoredUser): void {
  if (!u || u.isCeo) return;
  if (u.avatarDecoration === 'zxc_ghoul' || u.avatarDecoration === 'kagune_cross') u.avatarDecoration = 'none';
  if (u.bannerStyle === 'ghoul_banner') u.bannerStyle = 'obsidian';
  if (u.nameEffect === 'ghoul_glitch') u.nameEffect = 'solid';
  if (u.nameFont === 'ghoul') u.nameFont = 'default';
  if (u.profileTheme === 'ghoul') u.profileTheme = 'clean';
  if (u.profileFrame === 'ghoul_card') u.profileFrame = 'none';
  if (u.chatWallpaper === 'ghoul_wp') u.chatWallpaper = 'none';
  if (u.profileBg === 'ghoul_bg') u.profileBg = 'obsidian';
  if (u.profileParticles === 'ghoul') u.profileParticles = 'sakura';
  if (u.showcaseDivider === 'ghoul') u.showcaseDivider = 'sakura';
  if (u.profileIntroEffect === 'ghoul_glitch') u.profileIntroEffect = 'none';
  if (u.profileCursorEffect === 'ghoul_red') u.profileCursorEffect = 'none';
}

function pickStat(overrideVal: number | null | undefined, computedVal: number): number {
  return typeof overrideVal === 'number' && Number.isFinite(overrideVal) ? Math.round(overrideVal) : computedVal;
}

function publicUser(u: StoredUser) {
  return {
    uid: u.uid,
    username: u.username,
    displayName: u.displayName,
    photoURL: u.photoURL,
    animatedAvatar: u.animatedAvatar,
    avatarDecoration:
      !u.isCeo && (u.avatarDecoration === 'zxc_ghoul' || u.avatarDecoration === 'kagune_cross')
        ? 'none'
        : u.avatarDecoration,
    bannerStyle: !u.isCeo && u.bannerStyle === 'ghoul_banner' ? 'obsidian' : u.bannerStyle || 'cobalt',
    bannerUrl: u.bannerUrl || '',
    nameEffect: !u.isCeo && u.nameEffect === 'ghoul_glitch' ? 'solid' : u.nameEffect || 'solid',
    nameFont: !u.isCeo && u.nameFont === 'ghoul' ? 'default' : u.nameFont || 'default',
    bio: u.bio || '',
    pronouns: u.pronouns || '',
    status: onlineUserIds.has(u.uid) ? (u.status === 'offline' ? 'online' : u.status) : 'offline',
    statusEmoji: u.statusEmoji || '',
    customStatus: u.customStatus || '',
    profileTheme: !u.isCeo && u.profileTheme === 'ghoul' ? 'clean' : u.profileTheme || 'clean',
    profileFrame: !u.isCeo && u.profileFrame === 'ghoul_card' ? 'none' : u.profileFrame || 'none',
    avatarShape: u.avatarShape || 'circle',
    chatWallpaper: !u.isCeo && u.chatWallpaper === 'ghoul_wp' ? 'none' : u.chatWallpaper || 'none',
    bubbleStyle: u.bubbleStyle || 'rounded',
    fontSize: u.fontSize || 'md',
    compactMode: Boolean(u.compactMode),
    isPremium: u.isPremium,
    isVerified: u.isVerified,
    isAdmin: u.isAdmin,
    isCeo: Boolean(u.isCeo),
    customTitle: u.customTitle || '',
    customBadges: Array.isArray(u.customBadges) ? u.customBadges.slice(0, 6) : [],
    isBanned: u.isBanned,
    clanBadge: u.clanBadge || '',
    badgeTag: u.badgeTag || '',
    statOverrides: u.statOverrides || {},
    themeAccent: u.themeAccent || '#8B5CF6',
    location: u.location || '',
    favoriteActivity: u.favoriteActivity || '',
    profileBg: !u.isCeo && u.profileBg === 'ghoul_bg' ? 'obsidian' : u.profileBg || 'obsidian',
    profileLayout: u.profileLayout || 'showcase',
    profileShowcases:
      Array.isArray(u.profileShowcases) && u.profileShowcases.length > 0
        ? u.profileShowcases
        : ['artwork', 'items', 'guide', 'stats', 'badges', 'bio', 'servers', 'media'],
    profileTags: Array.isArray(u.profileTags) ? u.profileTags : [],
    profileOpacity: typeof u.profileOpacity === 'number' ? u.profileOpacity : 82,
    profileAccentColor: u.profileAccentColor || '',
    profileParticles: !u.isCeo && u.profileParticles === 'ghoul' ? 'sakura' : u.profileParticles || 'sakura',
    showcaseDivider: !u.isCeo && u.showcaseDivider === 'ghoul' ? 'sakura' : u.showcaseDivider || 'sakura',
    showcaseItems:
      Array.isArray(u.showcaseItems) && u.showcaseItems.length > 0
        ? u.showcaseItems
        : ['💖', '🌸', '✨', '🌙', '💎'],
    artworkMainUrl: u.artworkMainUrl || '',
    artworkSideUrls: Array.isArray(u.artworkSideUrls) ? u.artworkSideUrls : [],
    profileSong: u.profileSong || '',
    profileSongUrl: u.profileSongUrl || '',
    profileIntroEffect: !u.isCeo && u.profileIntroEffect === 'ghoul_glitch' ? 'none' : u.profileIntroEffect || 'none',
    profileCursorEffect: !u.isCeo && u.profileCursorEffect === 'ghoul_red' ? 'none' : u.profileCursorEffect || 'none',
    featuredGuideTitle: u.featuredGuideTitle || '',
    featuredGuideNote: u.featuredGuideNote || '',
    lastSeenAt: u.lastSeenAt || u.updatedAt || u.createdAt,
    createdAt: u.createdAt,
    updatedAt: u.updatedAt,
  };
}

function isAdminConfigured(): boolean {
  return Boolean(ENV_ADMIN_PASSCODE) || Boolean(store.adminClaimHash);
}

function checkAdminPasscode(passcode: string): boolean {
  if (ENV_ADMIN_PASSCODE) {
    const a = Buffer.from(passcode);
    const b = Buffer.from(ENV_ADMIN_PASSCODE);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }
  if (store.adminClaimHash) {
    return verifyPassword(passcode, store.adminClaimHash);
  }
  return false;
}

// ---------- In-Memory Live Presence & Voice ----------
const onlineUserIds = new Set<string>();
const voiceRooms = new Map<
  string,
  Map<string, { uid: string; serverId: string; channelId: string; muted: boolean; deafened: boolean; joinedAt: number }>
>();

interface AuthedSocket extends WebSocket {
  uid?: string;
}
const wsClients = new Set<AuthedSocket>();

function broadcastEvent(event: Record<string, unknown>, targetUids?: string[]): void {
  const payload = JSON.stringify(event);
  for (const client of wsClients) {
    if (client.readyState !== WebSocket.OPEN) continue;
    if (!client.uid) continue;
    if (targetUids && !targetUids.includes(client.uid)) continue;
    client.send(payload);
  }
}

function broadcastPresence(): void {
  broadcastEvent({
    type: 'presence:update',
    onlineIds: Array.from(onlineUserIds),
  });
}

function getAllVoiceParticipants() {
  const out: Record<
    string,
    { uid: string; displayName: string; photoURL: string; animatedAvatar: string; avatarDecoration: string; muted: boolean; deafened: boolean; joinedAt: number }[]
  > = {};
  for (const [channelId, room] of voiceRooms.entries()) {
    const list = [];
    for (const entry of room.values()) {
      const u = store.users[entry.uid];
      if (!u) continue;
      list.push({
        uid: u.uid,
        displayName: u.displayName,
        photoURL: u.photoURL,
        animatedAvatar: u.animatedAvatar,
        avatarDecoration: u.avatarDecoration,
        muted: entry.muted,
        deafened: entry.deafened,
        joinedAt: entry.joinedAt,
      });
    }
    out[channelId] = list;
  }
  return out;
}

function removeFromAllVoice(uid: string): boolean {
  let changed = false;
  for (const [channelId, room] of voiceRooms.entries()) {
    if (room.delete(uid)) {
      changed = true;
      if (room.size === 0) voiceRooms.delete(channelId);
    }
  }
  return changed;
}

// ---------- Safe File Upload Configuration ----------
const ALLOWED_MIME_PREFIXES = ['image/', 'audio/', 'video/'];
const ALLOWED_EXACT_MIMES = new Set([
  'application/pdf',
  'text/plain',
  'text/csv',
  'application/json',
  'application/zip',
  'application/x-zip-compressed',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
]);
const INLINE_SAFE_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
  'audio/webm',
  'audio/ogg',
  'audio/mp4',
  'audio/mpeg',
  'audio/wav',
  'video/webm',
  'video/mp4',
  'application/pdf',
]);

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').replace(/[^a-zA-Z0-9.]/g, '').slice(0, 10);
      cb(null, `${crypto.randomUUID()}${ext}`);
    },
  }),
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const mime = (file.mimetype || '').toLowerCase();
    const ext = path.extname(file.originalname || '').toLowerCase();
    // Explicitly block SVG/HTML/JS uploads to avoid script execution
    if (
      mime.includes('svg') ||
      mime.includes('html') ||
      mime.includes('javascript') ||
      ['.svg', '.svgz', '.html', '.htm', '.xhtml', '.js', '.mjs'].includes(ext)
    ) {
      return cb(null, false);
    }
    const baseMime = mime.split(';')[0].trim();
    const ok =
      ALLOWED_MIME_PREFIXES.some((p) => baseMime.startsWith(p)) ||
      ALLOWED_EXACT_MIMES.has(baseMime) ||
      baseMime === 'application/octet-stream';
    cb(null, ok);
  },
});

// ---------- Express App ----------
async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // Auth middleware
  function requireAuth(
    req: express.Request & { userId?: string },
    res: express.Response,
    next: express.NextFunction,
  ) {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    const uid = token ? verifyToken(token) : null;
    if (!uid) {
      res.status(401).json({ error: 'Avtorizatsiya talab qilinadi' });
      return;
    }
    req.userId = uid;
    next();
  }

  function requireAdmin(
    req: express.Request & { userId?: string },
    res: express.Response,
    next: express.NextFunction,
  ) {
    requireAuth(req, res, () => {
      const u = req.userId ? store.users[req.userId] : null;
      if (!u || !u.isAdmin) {
        res.status(403).json({ error: 'Faqat administrator uchun ruxsat etilgan' });
        return;
      }
      next();
    });
  }

  // ---------- Auth Routes (Username + Password, zero Google!) ----------
  app.post('/api/auth/register', (req, res) => {
    const rawUsername = cleanStr(req.body?.username, 32).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const displayName = cleanStr(req.body?.displayName, 60) || rawUsername;
    const animatedAvatar = cleanStr(req.body?.animatedAvatar, 30) || 'aurora';
    const avatarDecoration = cleanStr(req.body?.avatarDecoration, 30) || 'cosmic';

    if (!/^[a-z0-9_]{3,32}$/.test(rawUsername)) {
      res.status(400).json({ error: 'Login 3-32 belgi: faqat lotin harflari, raqam va _ bo‘lsin' });
      return;
    }
    if (password.length < 4 || password.length > 100) {
      res.status(400).json({ error: 'Parol kamida 4 belgidan iborat bo‘lishi kerak' });
      return;
    }

    const exists = Object.values(store.users).some((u) => u.username === rawUsername);
    if (exists) {
      res.status(409).json({ error: 'Bu login allaqachon band. Boshqasini tanlang' });
      return;
    }

    const uid = safeId('usr');
    const now = Date.now();
    const isFirstUser = Object.keys(store.users).length === 0;

    const user: StoredUser = {
      uid,
      username: rawUsername,
      displayName,
      passwordHash: hashPassword(password),
      photoURL: '',
      animatedAvatar,
      avatarDecoration,
      bannerStyle: isFirstUser ? 'aurora_art' : 'cobalt',
      bannerUrl: '',
      nameEffect: isFirstUser ? 'aurora' : 'solid',
      bio: isFirstUser ? 'Teledisc asoschisi' : '',
      pronouns: '',
      status: 'online',
      statusEmoji: isFirstUser ? '🚀' : '',
      customStatus: '',
      profileTheme: isFirstUser ? 'aurora' : 'clean',
      profileFrame: isFirstUser ? 'prism' : 'none',
      avatarShape: isFirstUser ? 'squircle' : 'circle',
      chatWallpaper: 'dots',
      bubbleStyle: 'rounded',
      fontSize: 'md',
      compactMode: false,
      isPremium: isFirstUser,
      isVerified: isFirstUser,
      isAdmin: false, // Claimed explicitly via admin setup/passcode
      isBanned: false,
      clanBadge: isFirstUser ? 'void' : '',
      badgeTag: isFirstUser ? 'founder' : '',
      themeAccent: '#8B5CF6',
      location: '',
      favoriteActivity: '',
      profileBg: 'obsidian',
      profileLayout: 'showcase',
      profileShowcases: ['stats', 'badges', 'bio', 'servers', 'media'],
      profileTags: isFirstUser ? ['Founder', 'Teledisc'] : [],
      profileOpacity: 82,
      lastSeenAt: now,
      createdAt: now,
      updatedAt: now,
    };

    store.users[uid] = user;

    // Auto-join public starter communities so the app feels immediately alive
    for (const srv of Object.values(store.servers)) {
      if (srv.isPublic && !srv.memberIds.includes(uid)) {
        srv.memberIds.push(uid);
      }
    }

    // Create personal Saved Messages thread immediately
    const savedId = `saved_${uid}`;
    store.dmThreads[savedId] = {
      id: savedId,
      type: 'saved',
      participantIds: [uid],
      lastMessageText: '',
      lastMessageSenderId: '',
      lastMessageAt: now,
      createdAt: now,
    };

    // Welcome note inside Saved Messages
    const welcomeId = safeId('msg');
    store.messages[welcomeId] = {
      id: welcomeId,
      scopeType: 'dm',
      scopeId: savedId,
      kind: 'text',
      text: `Xush kelibsiz, **${displayName}**! Bu sizning shaxsiy **Saqlangan xabarlar** bo‘limingiz. Bu yerga fayllar, golosovoy, krujok va muhim qaydlarni tashlashingiz mumkin. Tezkor qidiruv uchun \`Ctrl+K\` bosing!`,
      authorId: uid,
      replyToId: '',
      replyToAuthor: '',
      replyToText: '',
      pinned: true,
      edited: false,
      reactions: { fire: [uid] },
      createdAt: now,
      updatedAt: now,
    };

    applyToodzieCeoDefaults(user);
    scheduleSave();

    const token = signToken(uid);
    broadcastEvent({ type: 'user:updated', user: publicUser(user) });

    res.status(201).json({
      token,
      user: publicUser(user),
      adminConfigured: isAdminConfigured(),
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const rawUsername = cleanStr(req.body?.username, 32).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!rawUsername || !password) {
      res.status(400).json({ error: 'Login va parolni kiriting' });
      return;
    }

    const user = Object.values(store.users).find((u) => u.username === rawUsername);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Login yoki parol noto‘g‘ri' });
      return;
    }
    if (user.isBanned) {
      res.status(403).json({ error: 'Bu hisob administrator tomonidan bloklangan' });
      return;
    }

    user.lastSeenAt = Date.now();
    applyToodzieCeoDefaults(user);
    scheduleSave();
    const token = signToken(user.uid);
    broadcastEvent({ type: 'user:updated', user: publicUser(user) });
    res.json({
      token,
      user: publicUser(user),
      adminConfigured: isAdminConfigured(),
    });
  });

  app.get('/api/auth/me', requireAuth, (req: express.Request & { userId?: string }, res) => {
    const user = store.users[req.userId!];
    res.json({
      user: publicUser(user),
      adminConfigured: isAdminConfigured(),
    });
  });

  // One-time Admin Claim (if ADMIN_PASSCODE unset and no claim hash saved) OR Passcode Unlock
  app.post('/api/admin/claim', requireAuth, (req: express.Request & { userId?: string }, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    const user = store.users[req.userId!];
    if (!user) {
      res.status(404).json({ error: 'Foydalanuvchi topilmadi' });
      return;
    }
    if (passcode.length < 4 || passcode.length > 100) {
      res.status(400).json({ error: 'Admin paroli kamida 4 belgidan iborat bo‘lsin' });
      return;
    }

    if (!isAdminConfigured()) {
      // Atomic first-run claim
      store.adminClaimHash = hashPassword(passcode);
      user.isAdmin = true;
      user.isVerified = true;
      user.isPremium = true;
      user.updatedAt = Date.now();
      scheduleSave();
      broadcastEvent({ type: 'user:updated', user: publicUser(user) });
      res.json({ ok: true, user: publicUser(user), mode: 'claimed' });
      return;
    }

    if (!checkAdminPasscode(passcode)) {
      res.status(403).json({ error: 'Admin paroli noto‘g‘ri' });
      return;
    }
    user.isAdmin = true;
    user.isVerified = true;
    user.updatedAt = Date.now();
    scheduleSave();
    broadcastEvent({ type: 'user:updated', user: publicUser(user) });
    res.json({ ok: true, user: publicUser(user), mode: 'verified' });
  });

  // ---------- Bootstrap State ----------
  app.get('/api/bootstrap', requireAuth, (req: express.Request & { userId?: string }, res) => {
    const uid = req.userId!;
    const users = Object.values(store.users).map(publicUser);
    const servers = Object.values(store.servers).filter(
      (s) => s.isPublic || s.ownerId === uid || s.memberIds.includes(uid),
    );
    const allowedServerIds = new Set(servers.map((s) => s.id));
    const channels = Object.values(store.channels)
      .filter((c) => allowedServerIds.has(c.serverId))
      .sort((a, b) => a.position - b.position);
    const dmThreads = Object.values(store.dmThreads)
      .filter((t) => t.participantIds.includes(uid))
      .sort((a, b) => b.lastMessageAt - a.lastMessageAt);

    res.json({
      me: publicUser(store.users[uid]),
      users,
      servers,
      channels,
      dmThreads,
      voiceParticipants: getAllVoiceParticipants(),
      onlineIds: Array.from(onlineUserIds),
      adminConfigured: isAdminConfigured(),
    });
  });

  // ---------- Platform Stats (cached 4s for snappy navigation) ----------
  let statsCache: { ts: number; payload: unknown } | null = null;
  app.get('/api/stats', requireAuth, (_req, res) => {
    const nowMs = Date.now();
    if (statsCache && nowMs - statsCache.ts < 4000) {
      res.json(statsCache.payload);
      return;
    }
    const users = Object.values(store.users);
    const servers = Object.values(store.servers);
    const channels = Object.values(store.channels);
    const messages = Object.values(store.messages);
    const files = Object.values(store.files);

    const byKind: Record<MessageKind, number> = { text: 0, voice: 0, krujok: 0, file: 0, poll: 0, system: 0, sticker: 0 };
    let totalReactions = 0;
    for (const m of messages) {
      if (m.kind in byKind) {
        byKind[m.kind] += 1;
      }
      if (m.reactions) {
        for (const list of Object.values(m.reactions)) {
          totalReactions += Array.isArray(list) ? list.length : 0;
        }
      }
    }

    // Real 7-day daily message counts computed from stored timestamps
    const now = new Date();
    const dailyActivity: { label: string; count: number }[] = [];
    for (let i = 6; i >= 0; i -= 1) {
      const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const dayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i + 1);
      const count = messages.filter(
        (m) => m.createdAt >= dayStart.getTime() && m.createdAt < dayEnd.getTime(),
      ).length;
      const label = dayStart.toLocaleDateString('uz-UZ', { weekday: 'short' });
      dailyActivity.push({ label, count });
    }

    let voiceActiveCount = 0;
    for (const room of voiceRooms.values()) {
      voiceActiveCount += room.size;
    }

    const topServers = [...servers]
      .filter((s) => s.isPublic)
      .sort((a, b) => b.memberIds.length - a.memberIds.length)
      .slice(0, 6)
      .map((s) => ({
        id: s.id,
        name: s.name,
        description: s.description,
        iconUrl: s.iconUrl,
        iconColor: s.iconColor,
        kind: s.kind,
        memberCount: s.memberIds.length,
        channelCount: channels.filter((c) => c.serverId === s.id).length,
      }));

    const payload = {
      serverStartedAt: SERVER_STARTED_AT,
      totals: {
        users: users.length,
        online: onlineUserIds.size,
        premium: users.filter((u) => u.isPremium).length,
        verified: users.filter((u) => u.isVerified).length,
        servers: servers.filter((s) => s.kind === 'server').length,
        broadcasts: servers.filter((s) => s.kind === 'broadcast').length,
        channels: channels.length,
        messages: messages.length,
        reactions: totalReactions,
        files: files.length,
        filesSize: files.reduce((sum, f) => sum + f.size, 0),
        voiceActive: voiceActiveCount,
      },
      byKind,
      dailyActivity,
      topServers,
    };
    statsCache = { ts: nowMs, payload };
    res.json(payload);
  });

  // ---------- User Steam-Style Profile Stats ----------
  app.get('/api/users/:uid/profile', requireAuth, (req: express.Request & { userId?: string }, res) => {
    const target = store.users[req.params.uid];
    if (!target) {
      res.status(404).json({ error: 'Foydalanuvchi topilmadi' });
      return;
    }
    const viewerId = req.userId!;
    const allMessages = Object.values(store.messages);
    const authored = allMessages.filter((m) => m.authorId === target.uid);
    const voiceCount = authored.filter((m) => m.kind === 'voice').length;
    const krujokCount = authored.filter((m) => m.kind === 'krujok').length;
    const fileCount = authored.filter((m) => m.kind === 'file').length;
    const pollCount = authored.filter((m) => m.kind === 'poll').length;

    let reactionsReceived = 0;
    for (const m of authored) {
      if (!m.reactions) continue;
      for (const list of Object.values(m.reactions)) {
        reactionsReceived += Array.isArray(list) ? list.length : 0;
      }
    }
    let reactionsGiven = 0;
    for (const m of allMessages) {
      if (!m.reactions) continue;
      for (const list of Object.values(m.reactions)) {
        if (Array.isArray(list) && list.includes(target.uid)) reactionsGiven += 1;
      }
    }

    const joinedServers = Object.values(store.servers).filter(
      (s) => s.memberIds.includes(target.uid) || s.ownerId === target.uid,
    );
    const visibleServers = joinedServers
      .filter((s) => s.isPublic || s.memberIds.includes(viewerId) || s.ownerId === viewerId)
      .map((s) => ({
        id: s.id,
        name: s.name,
        iconUrl: s.iconUrl,
        iconColor: s.iconColor,
        kind: s.kind,
        memberCount: s.memberIds.length,
      }));

    // Real XP & Level derived strictly from real stored activity
    const xp =
      authored.length * 15 +
      (voiceCount + krujokCount) * 20 +
      fileCount * 10 +
      pollCount * 15 +
      reactionsReceived * 8 +
      joinedServers.length * 25 +
      (target.isVerified ? 100 : 0) +
      (target.isPremium ? 150 : 0);
    const level = Math.max(1, Math.floor(xp / 250) + 1);
    const currentLevelXp = xp % 250;
    const nextLevelXp = 250;

    // Recent visible media posted by target (images/GIFs/videos)
    const recentMedia = authored
      .filter((m) => {
        if (!m.attachment || !m.attachment.mimeType.startsWith('image/')) return false;
        if (m.scopeType === 'dm') {
          const th = store.dmThreads[m.scopeId];
          return Boolean(th && th.participantIds.includes(viewerId));
        }
        const srv = m.serverId ? store.servers[m.serverId] : null;
        return Boolean(srv && (srv.isPublic || srv.memberIds.includes(viewerId) || srv.ownerId === viewerId));
      })
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 8)
      .map((m) => ({
        messageId: m.id,
        url: m.attachment!.url,
        name: m.attachment!.name,
        mimeType: m.attachment!.mimeType,
        createdAt: m.createdAt,
      }));

    const rawComments = store.profileComments?.[target.uid] || [];
    const comments = rawComments
      .map((c) => {
        const a = store.users[c.authorId];
        return {
          id: c.id,
          profileUserId: c.profileUserId,
          authorId: c.authorId,
          authorName: a?.displayName || 'Foydalanuvchi',
          authorUsername: a?.username || 'user',
          authorAvatar: a?.photoURL || '',
          authorPreset: a?.animatedAvatar || 'aurora',
          authorDecoration: a?.avatarDecoration || 'none',
          authorNameFont: a?.nameFont || 'default',
          authorNameEffect: a?.nameEffect || 'solid',
          text: c.text,
          pinned: Boolean(c.pinned),
          createdAt: c.createdAt,
        };
      })
      .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.createdAt - a.createdAt);

    const repMap = store.reputations?.[target.uid] || {};
    let repPos = 0;
    let repNeg = 0;
    Object.values(repMap).forEach((v) => {
      if (v === 1) repPos += 1;
      else if (v === -1) repNeg += 1;
    });
    const repScore = repPos - repNeg;
    const myRepVote: -1 | 0 | 1 = repMap[viewerId] === 1 ? 1 : repMap[viewerId] === -1 ? -1 : 0;

    const myFriends = store.friends?.[viewerId] || [];
    const targetFriends = store.friends?.[target.uid] || [];
    const targetReqs = store.friendRequests?.[target.uid] || [];
    const myReqs = store.friendRequests?.[viewerId] || [];
    let friendStatus: 'none' | 'friends' | 'outgoing' | 'incoming' = 'none';
    if (myFriends.includes(target.uid)) friendStatus = 'friends';
    else if (targetReqs.includes(viewerId)) friendStatus = 'outgoing';
    else if (myReqs.includes(target.uid)) friendStatus = 'incoming';

    const ov = target.statOverrides || {};
    const finalMessages = pickStat(ov.messagesCount, authored.length);
    const finalVoice = pickStat(ov.voiceCount, voiceCount);
    const finalKrujok = pickStat(ov.krujokCount, krujokCount);
    const finalFiles = pickStat(ov.fileCount, fileCount);
    const finalPolls = pickStat(ov.pollCount, pollCount);
    const finalRxReceived = pickStat(ov.reactionsReceived, reactionsReceived);
    const finalRxGiven = pickStat(ov.reactionsGiven, reactionsGiven);
    const finalServers = pickStat(ov.serversCount, joinedServers.length);
    const finalXp = pickStat(ov.xp, xp);
    const finalLevel = pickStat(ov.level, Math.max(1, Math.floor(finalXp / 250) + 1));
    const finalCurrentLevelXp = finalXp % 250;
    const finalRepScore = pickStat(ov.repScore, repScore);
    const finalFriendsCount = pickStat(ov.friendsCount, targetFriends.length);

    res.json({
      user: publicUser(target),
      stats: {
        messagesCount: finalMessages,
        voiceCount: finalVoice,
        krujokCount: finalKrujok,
        fileCount: finalFiles,
        pollCount: finalPolls,
        reactionsReceived: finalRxReceived,
        reactionsGiven: finalRxGiven,
        serversCount: finalServers,
        xp: finalXp,
        level: finalLevel,
        currentLevelXp: finalCurrentLevelXp,
        nextLevelXp,
      },
      servers: visibleServers,
      recentMedia,
      comments,
      repScore: finalRepScore,
      repPos,
      repNeg,
      myRepVote,
      friendStatus,
      friendsCount: finalFriendsCount,
    });
  });

  // ---------- Profile Comments (Steam Wall) ----------
  app.post('/api/users/:id/comments', requireAuth, (req: express.Request & { userId?: string }, res) => {
    const uid = req.userId!;
    const targetId = req.params.id;
    if (!store.users[targetId]) {
      res.status(404).json({ error: 'Foydalanuvchi topilmadi' });
      return;
    }
    const text = cleanStr(req.body?.text, 300);
    if (!text) {
      res.status(400).json({ error: 'Izoh matnini kiriting' });
      return;
    }
    store.profileComments = store.profileComments || {};
    const list = store.profileComments[targetId] || [];
    const rec: ProfileCommentRecord = {
      id: safeId('cmt'),
      profileUserId: targetId,
      authorId: uid,
      text,
      pinned: false,
      createdAt: Date.now(),
    };
    list.unshift(rec);
    store.profileComments[targetId] = list.slice(0, 100);
    scheduleSave();

    const a = store.users[uid];
    res.status(201).json({
      comment: {
        id: rec.id,
        profileUserId: rec.profileUserId,
        authorId: rec.authorId,
        authorName: a?.displayName || 'Foydalanuvchi',
        authorUsername: a?.username || 'user',
        authorAvatar: a?.photoURL || '',
        authorPreset: a?.animatedAvatar || 'aurora',
        authorDecoration: a?.avatarDecoration || 'none',
        authorNameFont: a?.nameFont || 'default',
        authorNameEffect: a?.nameEffect || 'solid',
        text: rec.text,
        pinned: rec.pinned,
        createdAt: rec.createdAt,
      },
    });
  });

  app.delete(
    '/api/users/:id/comments/:commentId',
    requireAuth,
    (req: express.Request & { userId?: string }, res) => {
      const uid = req.userId!;
      const user = store.users[uid];
      const targetId = req.params.id;
      const list = store.profileComments?.[targetId] || [];
      const found = list.find((c) => c.id === req.params.commentId);
      if (!found) {
        res.status(404).json({ error: 'Izoh topilmadi' });
        return;
      }
      if (found.authorId !== uid && targetId !== uid && !user?.isAdmin) {
        res.status(403).json({ error: 'O‘chirish uchun ruxsat yo‘q' });
        return;
      }
      store.profileComments![targetId] = list.filter((c) => c.id !== req.params.commentId);
      scheduleSave();
      res.json({ ok: true });
    },
  );

  app.patch(
    '/api/users/:id/comments/:commentId/pin',
    requireAuth,
    (req: express.Request & { userId?: string }, res) => {
      const uid = req.userId!;
      const targetId = req.params.id;
      if (uid !== targetId && !store.users[uid]?.isAdmin) {
        res.status(403).json({ error: 'Faqat profil egasi qadashi mumkin' });
        return;
      }
      const list = store.profileComments?.[targetId] || [];
      const found = list.find((c) => c.id === req.params.commentId);
      if (!found) {
        res.status(404).json({ error: 'Izoh topilmadi' });
        return;
      }
      found.pinned = !found.pinned;
      scheduleSave();
      const a = store.users[found.authorId];
      res.json({
        comment: {
          id: found.id,
          profileUserId: found.profileUserId,
          authorId: found.authorId,
          authorName: a?.displayName || 'Foydalanuvchi',
          authorUsername: a?.username || 'user',
          authorAvatar: a?.photoURL || '',
          authorPreset: a?.animatedAvatar || 'aurora',
          authorDecoration: a?.avatarDecoration || 'none',
          authorNameFont: a?.nameFont || 'default',
          authorNameEffect: a?.nameEffect || 'solid',
          text: found.text,
          pinned: found.pinned,
          createdAt: found.createdAt,
        },
      });
    },
  );

  // ---------- Reputation (+Rep / -Rep) & Friends ----------
  app.post('/api/users/:id/rep', requireAuth, (req: express.Request & { userId?: string }, res) => {
    const uid = req.userId!;
    const targetId = req.params.id;
    if (!store.users[targetId]) {
      res.status(404).json({ error: 'Topilmadi' });
      return;
    }
    if (uid === targetId) {
      res.status(400).json({ error: 'O‘zingizga rep berolmaysiz' });
      return;
    }
    const vote = req.body?.vote === -1 ? -1 : 1;
    store.reputations = store.reputations || {};
    const repMap = store.reputations[targetId] || {};
    if (repMap[uid] === vote) {
      delete repMap[uid];
    } else {
      repMap[uid] = vote;
    }
    store.reputations[targetId] = repMap;
    scheduleSave();

    let repPos = 0;
    let repNeg = 0;
    Object.values(repMap).forEach((v) => {
      if (v === 1) repPos += 1;
      else if (v === -1) repNeg += 1;
    });
    const myRepVote: -1 | 0 | 1 = repMap[uid] === 1 ? 1 : repMap[uid] === -1 ? -1 : 0;
    res.json({ repScore: repPos - repNeg, repPos, repNeg, myRepVote });
  });

  app.post('/api/users/:id/friend', requireAuth, (req: express.Request & { userId?: string }, res) => {
    const uid = req.userId!;
    const targetId = req.params.id;
    if (!store.users[targetId] || uid === targetId) {
      res.status(400).json({ error: 'Noto‘g‘ri so‘rov' });
      return;
    }
    store.friends = store.friends || {};
    store.friendRequests = store.friendRequests || {};
    const action = req.body?.action;

    const addUnique = (arr: string[], val: string) => (arr.includes(val) ? arr : [...arr, val]);
    const myFriends = store.friends[uid] || [];
    const targetFriends = store.friends[targetId] || [];

    if (action === 'request') {
      const incoming = store.friendRequests[uid] || [];
      if (incoming.includes(targetId)) {
        // Mutual request auto-accepts
        store.friendRequests[uid] = incoming.filter((x) => x !== targetId);
        store.friends[uid] = addUnique(myFriends, targetId);
        store.friends[targetId] = addUnique(targetFriends, uid);
      } else {
        const out = store.friendRequests[targetId] || [];
        store.friendRequests[targetId] = addUnique(out, uid);
      }
    } else if (action === 'accept') {
      store.friendRequests[uid] = (store.friendRequests[uid] || []).filter((x) => x !== targetId);
      store.friends[uid] = addUnique(myFriends, targetId);
      store.friends[targetId] = addUnique(targetFriends, uid);
    } else if (action === 'remove') {
      store.friends[uid] = myFriends.filter((x) => x !== targetId);
      store.friends[targetId] = targetFriends.filter((x) => x !== uid);
      store.friendRequests[targetId] = (store.friendRequests[targetId] || []).filter((x) => x !== uid);
      store.friendRequests[uid] = (store.friendRequests[uid] || []).filter((x) => x !== targetId);
    }
    scheduleSave();

    let friendStatus: 'none' | 'friends' | 'outgoing' | 'incoming' = 'none';
    if ((store.friends[uid] || []).includes(targetId)) friendStatus = 'friends';
    else if ((store.friendRequests[targetId] || []).includes(uid)) friendStatus = 'outgoing';
    else if ((store.friendRequests[uid] || []).includes(targetId)) friendStatus = 'incoming';

    res.json({ friendStatus, friendsCount: (store.friends[targetId] || []).length });
  });

  // ---------- Leaderboard (+Rep & Level/XP) ----------
  app.get('/api/leaderboard', requireAuth, (_req, res) => {
    const allMsgs = Object.values(store.messages);
    const entries = Object.values(store.users)
      .filter((u) => !u.isBanned)
      .map((u) => {
        const msgs = allMsgs.filter((m) => m.authorId === u.uid);
        let reactionsReceived = 0;
        msgs.forEach((m) => {
          Object.values(m.reactions || {}).forEach((arr) => {
            reactionsReceived += (arr || []).length;
          });
        });
        const joinedCount = Object.values(store.servers).filter(
          (s) => s.memberIds.includes(u.uid) || s.ownerId === u.uid,
        ).length;
        const xp =
          msgs.length * 15 +
          reactionsReceived * 8 +
          joinedCount * 25 +
          (u.isVerified ? 100 : 0) +
          (u.isPremium ? 150 : 0);
        const level = Math.max(1, Math.floor(xp / 250) + 1);
        const repMap = store.reputations?.[u.uid] || {};
        const repScore = Object.values(repMap).reduce<number>((sum, v) => sum + v, 0);
        const ov = u.statOverrides || {};
        const finalXp = pickStat(ov.xp, xp);
        const finalLevel = pickStat(ov.level, Math.max(1, Math.floor(finalXp / 250) + 1));
        const finalRepScore = pickStat(ov.repScore, repScore);
        const finalMessages = pickStat(ov.messagesCount, msgs.length);
        return {
          user: publicUser(u),
          repScore: finalRepScore,
          xp: finalXp,
          level: finalLevel,
          messagesCount: finalMessages,
        };
      })
      .sort((a, b) => Number(Boolean(b.user.isCeo)) - Number(Boolean(a.user.isCeo)) || b.repScore - a.repScore || b.xp - a.xp)
      .slice(0, 10);
    res.json({ entries });
  });

  // ---------- Telegram Stories (24h ephemeral) ----------
  const formatStory = (s: StoryRecord) => {
    const a = store.users[s.authorId];
    return {
      ...s,
      authorName: a?.displayName || 'Foydalanuvchi',
      authorUsername: a?.username || 'user',
      authorAvatar: a?.photoURL || '',
      authorPreset: a?.animatedAvatar || 'aurora',
      authorDecoration: a?.avatarDecoration || 'none',
    };
  };

  app.get('/api/stories', requireAuth, (_req, res) => {
    const now = Date.now();
    store.stories = (store.stories || []).filter((s) => s.expiresAt > now);
    const list = store.stories.sort((a, b) => b.createdAt - a.createdAt).map(formatStory);
    res.json({ stories: list });
  });

  app.post('/api/stories', requireAuth, (req: express.Request & { userId?: string }, res) => {
    const uid = req.userId!;
    const mediaType: 'image' | 'video' | 'text' =
      req.body?.mediaType === 'video' ? 'video' : req.body?.mediaType === 'image' ? 'image' : 'text';
    const rawUrl = cleanStr(req.body?.mediaUrl, 500);
    const mediaUrl =
      rawUrl.startsWith('/api/files/') || rawUrl.startsWith('/src/assets/') ? rawUrl : '';
    const caption = cleanStr(req.body?.caption, 180);
    const bgGradient = cleanStr(req.body?.bgGradient, 120) || 'linear-gradient(135deg, #4C1D95, #EC4899)';

    if (mediaType !== 'text' && !mediaUrl) {
      res.status(400).json({ error: 'Rasm yoki video yuklang' });
      return;
    }
    if (mediaType === 'text' && !caption) {
      res.status(400).json({ error: 'Hikoya matnini kiriting' });
      return;
    }

    const now = Date.now();
    const rec: StoryRecord = {
      id: safeId('str'),
      authorId: uid,
      mediaUrl,
      mediaType,
      caption,
      bgGradient,
      viewerIds: [uid],
      reactions: {},
      createdAt: now,
      expiresAt: now + 24 * 60 * 60 * 1000,
    };
    store.stories = [rec, ...(store.stories || []).filter((s) => s.expiresAt > now)].slice(0, 120);
    scheduleSave();

    const formatted = formatStory(rec);
    broadcastEvent({ type: 'story:created', story: formatted });
    res.status(201).json({ story: formatted });
  });

  app.post('/api/stories/:id/view', requireAuth, (req: express.Request & { userId?: string }, res) => {
    const uid = req.userId!;
    const found = (store.stories || []).find((s) => s.id === req.params.id);
    if (!found) {
      res.status(404).json({ error: 'Hikoya topilmadi' });
      return;
    }
    if (!found.viewerIds.includes(uid)) {
      found.viewerIds.push(uid);
      scheduleSave();
    }
    res.json({ viewerIds: found.viewerIds });
  });

  app.post('/api/stories/:id/react', requireAuth, (req: express.Request & { userId?: string }, res) => {
    const uid = req.userId!;
    const emoji = cleanStr(req.body?.emoji, 8);
    const found = (store.stories || []).find((s) => s.id === req.params.id);
    if (!found || !emoji) {
      res.status(404).json({ error: 'Topilmadi' });
      return;
    }
    found.reactions = found.reactions || {};
    found.reactions[uid] = emoji;
    scheduleSave();
    res.json({ reactions: found.reactions });
  });

  app.delete('/api/stories/:id', requireAuth, (req: express.Request & { userId?: string }, res) => {
    const uid = req.userId!;
    const found = (store.stories || []).find((s) => s.id === req.params.id);
    if (!found) {
      res.status(404).json({ error: 'Topilmadi' });
      return;
    }
    if (found.authorId !== uid && !store.users[uid]?.isAdmin) {
      res.status(403).json({ error: 'Ruxsat yo‘q' });
      return;
    }
    store.stories = (store.stories || []).filter((s) => s.id !== req.params.id);
    scheduleSave();
    broadcastEvent({ type: 'story:deleted', storyId: found.id });
    res.json({ ok: true });
  });

  // ---------- Custom Stickers Pack ----------
  app.get('/api/stickers', requireAuth, (_req, res) => {
    res.json({ stickers: store.stickers || [] });
  });

  app.post('/api/stickers', requireAuth, (req: express.Request & { userId?: string }, res) => {
    const uid = req.userId!;
    const name = cleanStr(req.body?.name, 28) || 'Stiker';
    const fileId = cleanStr(req.body?.fileId, 128);
    const meta = store.files[fileId];
    if (!meta || !meta.mimeType.startsWith('image/')) {
      res.status(400).json({ error: 'Rasm yoki GIF yuklang' });
      return;
    }
    const sticker: StickerRecord = {
      id: safeId('stk'),
      name,
      url: `/api/files/${meta.id}`,
      fileId: meta.id,
      mimeType: meta.mimeType,
      uploaderId: uid,
      createdAt: Date.now(),
    };
    store.stickers = [sticker, ...(store.stickers || [])].slice(0, 120);
    scheduleSave();
    res.status(201).json({ sticker });
  });

  app.delete('/api/stickers/:id', requireAuth, (req: express.Request & { userId?: string }, res) => {
    const uid = req.userId!;
    const found = (store.stickers || []).find((s) => s.id === req.params.id);
    if (!found) {
      res.status(404).json({ error: 'Topilmadi' });
      return;
    }
    if (found.uploaderId !== uid && !store.users[uid]?.isAdmin) {
      res.status(403).json({ error: 'Ruxsat yo‘q' });
      return;
    }
    store.stickers = (store.stickers || []).filter((s) => s.id !== found.id);
    scheduleSave();
    res.json({ ok: true });
  });

  // ---------- Profile Updates (with server-side Premium gating) ----------
  const PREMIUM_AVATARS = new Set(['galaxy', 'cyber', 'gold', 'ice']);
  const PREMIUM_DECORATIONS = new Set([
    'crown', 'cyber', 'holo', 'frost', 'ember', 'royal', 'shadow', 'angel', 'dragon',
    'cursed_chains', 'kitsune', 'torii', 'lotus', 'shattered', 'eclipse',
    'numi_blades', 'numi_wings', 'numi_crest', 'numi_sovereign', 'numi_neko', 'numi_citadel', 'numi_fang', 'numi_arc',
  ]);
  const PREMIUM_BANNERS = new Set(['aurora_art', 'gold_art', 'sakura', 'obsidian']);
  const PREMIUM_NAME_EFFECTS = new Set(['gold', 'aurora', 'crimson', 'emerald', 'cyber']);
  const PREMIUM_NAME_FONTS = new Set(['jagatraya', 'break', 'byron', 'blackside', 'sigana', 'blastimo']);
  const PREMIUM_PROFILE_THEMES = new Set(['glass', 'aurora', 'sunset', 'gold', 'emerald', 'sakura']);
  const PREMIUM_PROFILE_FRAMES = new Set([
    'neon', 'gold', 'prism', 'cyber_hud', 'crimson_void', 'sakura_glow',
    'eclipse_card', 'kitsune_card', 'thunder_card', 'obsidian_gold',
  ]);
  const PREMIUM_AVATAR_SHAPES = new Set(['squircle', 'hexagon']);
  const PREMIUM_WALLPAPERS = new Set(['aurora', 'sunset', 'midnight', 'sakura', 'cyber']);
  const PREMIUM_BUBBLES = new Set(['glass', 'gradient']);
  const PREMIUM_PROFILE_BGS = new Set(['aurora', 'cyber', 'sakura', 'gold', 'emerald', 'crimson', 'void_stars']);

  app.patch('/api/users/me', requireAuth, (req: express.Request & { userId?: string }, res) => {
    const uid = req.userId!;
    const user = store.users[uid];
    if (!user) {
      res.status(404).json({ error: 'Topilmadi' });
      return;
    }
    const b = req.body || {};
    const allowPremium = Boolean(user.isPremium || user.isAdmin);
    const allowCeo = Boolean(user.isCeo);

    // Block non-CEO users from equipping any exclusive ZXC Ghoul asset
    const triedGhoul =
      b.avatarDecoration === 'zxc_ghoul' ||
      b.avatarDecoration === 'kagune_cross' ||
      b.bannerStyle === 'ghoul_banner' ||
      b.nameEffect === 'ghoul_glitch' ||
      b.nameFont === 'ghoul' ||
      b.profileTheme === 'ghoul' ||
      b.profileFrame === 'ghoul_card' ||
      b.chatWallpaper === 'ghoul_wp' ||
      b.profileBg === 'ghoul_bg' ||
      b.profileParticles === 'ghoul' ||
      b.showcaseDivider === 'ghoul' ||
      b.profileIntroEffect === 'ghoul_glitch' ||
      b.profileCursorEffect === 'ghoul_red';
    if (triedGhoul && !allowCeo) {
      res.status(403).json({ error: 'ZXC Ghoul mavzusi va bezaklari faqat CEO roli borlar uchun!' });
      return;
    }

    if (typeof b.displayName === 'string' && b.displayName.trim()) {
      user.displayName = cleanStr(b.displayName, 60);
    }
    if (typeof b.bio === 'string') user.bio = cleanStr(b.bio, 220);
    if (typeof b.pronouns === 'string') user.pronouns = cleanStr(b.pronouns, 32);
    if (typeof b.customTitle === 'string') {
      const nextTitle = cleanStr(b.customTitle, 32);
      if (nextTitle && !allowCeo && /\b(founder|ceo|asoschi)\b/i.test(nextTitle)) {
        res.status(403).json({ error: 'CEO / Asoschi unvonlari faqat CEO roli borlar uchun!' });
        return;
      }
      user.customTitle = nextTitle;
    }
    if (Array.isArray(b.customBadges)) {
      const validBadgeColors = new Set(['violet', 'amber', 'rose', 'emerald', 'sky', 'pink', 'cyan', 'indigo']);
      const seenIds = new Set<string>();
      const cleanedBadges: { id: string; label: string; icon: string; color: string }[] = [];
      for (const raw of b.customBadges.slice(0, 6)) {
        if (!raw || typeof raw !== 'object') continue;
        const r = raw as Record<string, unknown>;
        const label = typeof r.label === 'string' ? cleanStr(r.label, 24) : '';
        if (!label) continue;
        if (!allowCeo && /\b(founder|ceo|asoschi)\b/i.test(label)) continue;
        const icon = typeof r.icon === 'string' ? cleanStr(r.icon, 8) || '⭐' : '⭐';
        const color = typeof r.color === 'string' && validBadgeColors.has(r.color) ? r.color : 'violet';
        let id = typeof r.id === 'string' ? cleanStr(r.id, 32).replace(/[^a-zA-Z0-9_-]/g, '') : '';
        if (!id || seenIds.has(id)) {
          id = `cb_${Date.now().toString(36)}_${cleanedBadges.length}`;
        }
        seenIds.add(id);
        cleanedBadges.push({ id, label, icon, color });
      }
      user.customBadges = cleanedBadges;
    }
    if (typeof b.statusEmoji === 'string') user.statusEmoji = cleanStr(b.statusEmoji, 8);
    if (typeof b.customStatus === 'string') user.customStatus = cleanStr(b.customStatus, 80);
    if (['online', 'idle', 'dnd', 'offline'].includes(b.status)) {
      user.status = b.status;
    }
    if (typeof b.photoURL === 'string') {
      const url = cleanStr(b.photoURL, 500);
      if (!url || url.startsWith('/api/files/') || url.startsWith('/src/assets/')) {
        user.photoURL = url;
      }
    }
    // Allow both avatar & banner image/GIF uploads for everyone
    if (typeof b.bannerUrl === 'string') {
      const url = cleanStr(b.bannerUrl, 500);
      if (!url || url.startsWith('/api/files/') || url.startsWith('/src/assets/')) {
        user.bannerUrl = url;
      }
    }

    const validAvatars = ['none', 'aurora', 'plasma', 'nebula', 'emerald', 'solar', 'sakura', 'galaxy', 'cyber', 'gold', 'ice'];
    if (validAvatars.includes(b.animatedAvatar) && (allowPremium || !PREMIUM_AVATARS.has(b.animatedAvatar))) {
      user.animatedAvatar = b.animatedAvatar;
    }

    const validDecos = [
      'none', 'zxc_ghoul', 'kagune_cross', 'cosmic', 'fire', 'sakura', 'aurora', 'mooncat', 'lightning',
      'numi_gold', 'numi_silver', 'numi_solar', 'numi_wave',
      'numi_blades', 'numi_wings', 'numi_crest', 'numi_sovereign', 'numi_neko', 'numi_citadel', 'numi_fang', 'numi_arc',
      'crown', 'cyber', 'holo', 'frost', 'ember', 'royal', 'shadow', 'angel', 'dragon',
      'cursed_chains', 'kitsune', 'torii', 'lotus', 'shattered', 'eclipse',
    ];
    if (validDecos.includes(b.avatarDecoration) && (allowPremium || !PREMIUM_DECORATIONS.has(b.avatarDecoration))) {
      user.avatarDecoration = b.avatarDecoration;
    }

    const validBanners = [
      'cobalt', 'sunset', 'aurora', 'emerald', 'obsidian', 'hero', 'sakura', 'aurora_art', 'gold_art',
      'ghoul_banner', 'steam_pink', 'cyberpunk_banner', 'bloodmoon_banner', 'phantom_banner',
      'imperial_banner', 'vaporwave_banner', 'abyssal_banner',
      'celestial_banner', 'monarch_banner', 'eclipse_banner', 'toxic_banner', 'velvet_banner', 'borealis_banner',
    ];
    if (validBanners.includes(b.bannerStyle) && (allowPremium || !PREMIUM_BANNERS.has(b.bannerStyle))) {
      user.bannerStyle = b.bannerStyle;
    }

    const validNameEffects = ['solid', 'ghoul_glitch', 'sky', 'sunset', 'aurora', 'gold', 'crimson', 'emerald', 'cyber'];
    if (validNameEffects.includes(b.nameEffect) && (allowPremium || !PREMIUM_NAME_EFFECTS.has(b.nameEffect))) {
      user.nameEffect = b.nameEffect;
    }

    const validNameFonts = [
      'default', 'signature', 'hypik', 'gamerock', 'aquiline',
      'jagatraya', 'break', 'byron', 'blackside', 'sigana', 'blastimo', 'ghoul',
    ];
    if (validNameFonts.includes(b.nameFont) && (allowPremium || !PREMIUM_NAME_FONTS.has(b.nameFont))) {
      user.nameFont = b.nameFont;
    }

    const validProfileThemes = [
      'clean', 'ghoul', 'steam_pink', 'midnight', 'glass', 'aurora', 'sunset', 'gold', 'emerald', 'sakura',
      'cyberpunk', 'bloodmoon', 'phantom', 'imperial', 'vaporwave', 'abyssal',
      'celestial', 'monarch', 'eclipse_style', 'toxic', 'velvet', 'borealis',
    ];
    if (validProfileThemes.includes(b.profileTheme) && (allowPremium || !PREMIUM_PROFILE_THEMES.has(b.profileTheme))) {
      user.profileTheme = b.profileTheme;
    }

    const validFrames = [
      'none', 'subtle', 'ghoul_card', 'steam_pink_card', 'neon', 'gold', 'prism', 'cyber_hud', 'crimson_void', 'sakura_glow',
      'eclipse_card', 'kitsune_card', 'thunder_card', 'obsidian_gold',
      'cyberpunk_card', 'bloodmoon_card', 'phantom_card', 'imperial_card', 'vaporwave_card', 'abyssal_card',
      'celestial_card', 'monarch_card', 'eclipse_style_card', 'toxic_card', 'velvet_card', 'borealis_card',
    ];
    if (validFrames.includes(b.profileFrame) && (allowPremium || !PREMIUM_PROFILE_FRAMES.has(b.profileFrame))) {
      user.profileFrame = b.profileFrame;
    }

    const validShapes = ['circle', 'squircle', 'hexagon'];
    if (validShapes.includes(b.avatarShape) && (allowPremium || !PREMIUM_AVATAR_SHAPES.has(b.avatarShape))) {
      user.avatarShape = b.avatarShape;
    }

    const validWallpapers = [
      'none', 'ghoul_wp', 'imperial_wp', 'phantom_wp', 'bloodmoon_wp', 'vaporwave_wp', 'abyssal_wp',
      'celestial_wp', 'monarch_wp', 'eclipse_wp', 'toxic_wp', 'velvet_wp', 'borealis_wp',
      'dots', 'grid', 'aurora', 'sunset', 'midnight', 'sakura', 'cyber',
    ];
    if (validWallpapers.includes(b.chatWallpaper) && (allowPremium || !PREMIUM_WALLPAPERS.has(b.chatWallpaper))) {
      user.chatWallpaper = b.chatWallpaper;
    }

    const validBubbles = ['rounded', 'sharp', 'soft', 'glass', 'gradient'];
    if (validBubbles.includes(b.bubbleStyle) && (allowPremium || !PREMIUM_BUBBLES.has(b.bubbleStyle))) {
      user.bubbleStyle = b.bubbleStyle;
    }

    if (typeof b.location === 'string') user.location = cleanStr(b.location, 48);
    if (typeof b.favoriteActivity === 'string') user.favoriteActivity = cleanStr(b.favoriteActivity, 64);

    const validProfileBgs = [
      'obsidian', 'ghoul_bg', 'steam_sakura', 'cyberpunk_bg', 'bloodmoon_bg', 'phantom_bg', 'imperial_bg', 'vaporwave_bg', 'abyssal_bg',
      'celestial_bg', 'monarch_bg', 'eclipse_bg', 'toxic_bg', 'velvet_bg', 'borealis_bg',
      'midnight', 'aurora', 'cyber', 'sakura', 'gold', 'emerald', 'crimson', 'void_stars',
    ];
    if (validProfileBgs.includes(b.profileBg) && (allowPremium || !PREMIUM_PROFILE_BGS.has(b.profileBg))) {
      user.profileBg = b.profileBg;
    }

    const validLayouts = ['showcase', 'centered', 'classic'];
    if (validLayouts.includes(b.profileLayout)) {
      user.profileLayout = b.profileLayout;
    }

    const validShowcases = new Set(['artwork', 'items', 'guide', 'stats', 'badges', 'bio', 'servers', 'media']);
    if (Array.isArray(b.profileShowcases)) {
      const cleaned = b.profileShowcases
        .filter((s: unknown): s is string => typeof s === 'string' && validShowcases.has(s))
        .slice(0, 8);
      if (cleaned.length > 0) user.profileShowcases = Array.from(new Set(cleaned));
    }

    if (Array.isArray(b.profileTags)) {
      user.profileTags = b.profileTags
        .filter((t: unknown): t is string => typeof t === 'string')
        .map((t: string) => cleanStr(t, 18))
        .filter(Boolean)
        .slice(0, 4);
    }

    if (typeof b.profileOpacity === 'number' && Number.isFinite(b.profileOpacity)) {
      user.profileOpacity = Math.max(55, Math.min(100, Math.round(b.profileOpacity)));
    }

    if (typeof b.profileAccentColor === 'string') {
      const c = b.profileAccentColor.trim();
      if (!c || /^#[0-9a-fA-F]{6}$/.test(c)) {
        user.profileAccentColor = c;
      }
    }

    const validParticles = [
      'none', 'sakura', 'ghoul', 'cyberpunk', 'bloodmoon', 'phantom', 'imperial', 'vaporwave', 'abyssal',
      'celestial', 'monarch', 'eclipse_style', 'toxic', 'velvet', 'borealis',
      'sparkles', 'stars',
    ];
    if (validParticles.includes(b.profileParticles)) {
      user.profileParticles = b.profileParticles;
    }

    const validDividers = [
      'none', 'sakura', 'ghoul', 'imperial', 'cyberpunk', 'bloodmoon', 'phantom', 'vaporwave', 'abyssal',
      'celestial', 'monarch', 'eclipse_style', 'toxic', 'velvet', 'borealis',
      'cyber', 'stars', 'minimal',
    ];
    if (validDividers.includes(b.showcaseDivider)) {
      user.showcaseDivider = b.showcaseDivider;
    }

    if (Array.isArray(b.showcaseItems)) {
      user.showcaseItems = b.showcaseItems
        .filter((x: unknown): x is string => typeof x === 'string')
        .map((x: string) => cleanStr(x, 8))
        .filter(Boolean)
        .slice(0, 5);
    }

    if (typeof b.artworkMainUrl === 'string') {
      const url = cleanStr(b.artworkMainUrl, 500);
      if (!url || url.startsWith('/api/files/') || url.startsWith('/src/assets/')) {
        user.artworkMainUrl = url;
      }
    }

    if (Array.isArray(b.artworkSideUrls)) {
      user.artworkSideUrls = b.artworkSideUrls
        .filter((u: unknown): u is string => typeof u === 'string')
        .map((u: string) => cleanStr(u, 500))
        .filter((u: string) => u.startsWith('/api/files/') || u.startsWith('/src/assets/'))
        .slice(0, 3);
    }

    if (typeof b.profileSong === 'string') user.profileSong = cleanStr(b.profileSong, 80);
    if (typeof b.profileSongUrl === 'string') {
      const url = cleanStr(b.profileSongUrl, 500);
      if (!url || url.startsWith('/api/files/') || url.startsWith('/src/assets/')) {
        user.profileSongUrl = url;
      }
    }
    const validIntros = ['none', 'sakura_bloom', 'ghoul_glitch', 'fade_glow', 'scanline'];
    if (validIntros.includes(b.profileIntroEffect)) {
      user.profileIntroEffect = b.profileIntroEffect;
    }
    const validCursors = ['none', 'sparkles', 'sakura_petals', 'ghoul_red', 'neon_ring'];
    if (validCursors.includes(b.profileCursorEffect)) {
      user.profileCursorEffect = b.profileCursorEffect;
    }
    if (typeof b.featuredGuideTitle === 'string') user.featuredGuideTitle = cleanStr(b.featuredGuideTitle, 64);
    if (typeof b.featuredGuideNote === 'string') user.featuredGuideNote = cleanStr(b.featuredGuideNote, 140);

    if (['sm', 'md', 'lg'].includes(b.fontSize)) {
      user.fontSize = b.fontSize;
    }
    if (typeof b.compactMode === 'boolean') {
      user.compactMode = b.compactMode;
    }

    if (typeof b.themeAccent === 'string' && /^#[0-9a-fA-F]{6}$/.test(b.themeAccent)) {
      user.themeAccent = b.themeAccent;
    }
    const now = Date.now();
    user.lastSeenAt = now;
    user.updatedAt = now;
    scheduleSave();

    const pub = publicUser(user);
    broadcastEvent({ type: 'user:updated', user: pub });
    res.json({ user: pub });
  });

  // ---------- Servers & Channels ----------
  app.post('/api/servers', requireAuth, (req: express.Request & { userId?: string }, res) => {
    const uid = req.userId!;
    const name = cleanStr(req.body?.name, 60);
    const description = cleanStr(req.body?.description, 240);
    const kind: ServerKind = req.body?.kind === 'broadcast' ? 'broadcast' : 'server';
    const isPublic = req.body?.isPublic !== false;
    const rawIcon = cleanStr(req.body?.iconUrl, 500);
    const iconUrl =
      rawIcon.startsWith('/src/assets/') || rawIcon.startsWith('/api/files/') ? rawIcon : '';
    const iconColor = /^#[0-9a-fA-F]{6}$/.test(req.body?.iconColor || '')
      ? req.body.iconColor
      : '#2AABEE';

    if (!name) {
      res.status(400).json({ error: 'Server nomi kiritilishi kerak' });
      return;
    }

    const now = Date.now();
    const serverId = safeId(kind === 'broadcast' ? 'brd' : 'srv');
    const server: ServerRecord = {
      id: serverId,
      name,
      description,
      iconUrl,
      iconColor,
      ownerId: uid,
      inviteCode: crypto.randomBytes(4).toString('hex').toUpperCase(),
      isPublic,
      kind,
      memberIds: [uid],
      createdAt: now,
      updatedAt: now,
    };
    store.servers[serverId] = server;

    const ch1Id = safeId('ch');
    const ch2Id = safeId('ch');
    const ch1: ChannelRecord = {
      id: ch1Id,
      serverId,
      name: kind === 'broadcast' ? 'yangiliklar' : 'umumiy-chat',
      topic: description || (kind === 'broadcast' ? 'Rasmiy yangiliklar lentasi' : 'Erkin suhbat'),
      type: kind === 'broadcast' ? 'announcement' : 'text',
      category: kind === 'broadcast' ? 'Translyatsiya' : 'Matn kanallari',
      position: 0,
      createdBy: uid,
      createdAt: now,
    };
    const ch2: ChannelRecord = {
      id: ch2Id,
      serverId,
      name: kind === 'broadcast' ? 'muhokama' : 'Ovozli xona',
      topic: kind === 'broadcast' ? 'Obunachilar izohlari' : 'Jonli ovozli muloqot',
      type: kind === 'broadcast' ? 'text' : 'voice',
      category: kind === 'broadcast' ? 'Translyatsiya' : 'Ovozli xonalar',
      position: 1,
      createdBy: uid,
      createdAt: now,
    };
    store.channels[ch1Id] = ch1;
    store.channels[ch2Id] = ch2;

    scheduleSave();
    broadcastEvent({ type: 'server:created', server, channels: [ch1, ch2] });
    res.status(201).json({ server, channels: [ch1, ch2] });
  });

  app.post('/api/servers/:serverId/join', requireAuth, (req: express.Request & { userId?: string }, res) => {
    const uid = req.userId!;
    const srv = store.servers[req.params.serverId];
    if (!srv || !srv.isPublic) {
      res.status(404).json({ error: 'Server topilmadi' });
      return;
    }
    if (!srv.memberIds.includes(uid)) {
      srv.memberIds.push(uid);
      srv.updatedAt = Date.now();
      scheduleSave();
      broadcastEvent({ type: 'server:updated', server: srv });
    }
    res.json({ server: srv });
  });

  app.delete('/api/servers/:serverId', requireAuth, (req: express.Request & { userId?: string }, res) => {
    const uid = req.userId!;
    const user = store.users[uid];
    const srv = store.servers[req.params.serverId];
    if (!srv) {
      res.status(404).json({ error: 'Topilmadi' });
      return;
    }
    if (srv.ownerId !== uid && !user?.isAdmin) {
      res.status(403).json({ error: 'Ruxsat yo‘q' });
      return;
    }
    delete store.servers[srv.id];
    for (const ch of Object.values(store.channels)) {
      if (ch.serverId === srv.id) delete store.channels[ch.id];
    }
    for (const m of Object.values(store.messages)) {
      if (m.serverId === srv.id) delete store.messages[m.id];
    }
    scheduleSave();
    broadcastEvent({ type: 'server:deleted', serverId: srv.id });
    res.json({ ok: true });
  });

  app.post('/api/servers/:serverId/channels', requireAuth, (req: express.Request & { userId?: string }, res) => {
    const uid = req.userId!;
    const user = store.users[uid];
    const srv = store.servers[req.params.serverId];
    if (!srv) {
      res.status(404).json({ error: 'Server topilmadi' });
      return;
    }
    if (srv.ownerId !== uid && srv.ownerId !== 'system' && !user?.isAdmin) {
      res.status(403).json({ error: 'Faqat server egasi yoki admin xona qo‘sha oladi' });
      return;
    }
    const name = cleanStr(req.body?.name, 50);
    const topic = cleanStr(req.body?.topic, 200);
    const type: ChannelType = ['text', 'announcement', 'voice'].includes(req.body?.type)
      ? req.body.type
      : 'text';
    const category = cleanStr(req.body?.category, 40) || 'Kanallar';
    if (!name) {
      res.status(400).json({ error: 'Xona nomini kiriting' });
      return;
    }
    const count = Object.values(store.channels).filter((c) => c.serverId === srv.id).length;
    const ch: ChannelRecord = {
      id: safeId('ch'),
      serverId: srv.id,
      name: type === 'voice' ? name : name.toLowerCase().replace(/\s+/g, '-'),
      topic,
      type,
      category,
      position: count,
      createdBy: uid,
      createdAt: Date.now(),
    };
    store.channels[ch.id] = ch;
    scheduleSave();
    broadcastEvent({ type: 'channel:created', channel: ch });
    res.status(201).json({ channel: ch });
  });

  app.delete('/api/channels/:channelId', requireAuth, (req: express.Request & { userId?: string }, res) => {
    const uid = req.userId!;
    const user = store.users[uid];
    const ch = store.channels[req.params.channelId];
    if (!ch) {
      res.status(404).json({ error: 'Topilmadi' });
      return;
    }
    const srv = store.servers[ch.serverId];
    if (srv && srv.ownerId !== uid && !user?.isAdmin) {
      res.status(403).json({ error: 'Ruxsat yo‘q' });
      return;
    }
    delete store.channels[ch.id];
    for (const m of Object.values(store.messages)) {
      if (m.scopeType === 'channel' && m.scopeId === ch.id) delete store.messages[m.id];
    }
    scheduleSave();
    broadcastEvent({ type: 'channel:deleted', channelId: ch.id, serverId: ch.serverId });
    res.json({ ok: true });
  });

  // ---------- DM Threads ----------
  app.post('/api/dm', requireAuth, (req: express.Request & { userId?: string }, res) => {
    const uid = req.userId!;
    const targetId = cleanStr(req.body?.targetUserId, 128);
    if (!targetId || targetId === uid) {
      const savedId = `saved_${uid}`;
      if (!store.dmThreads[savedId]) {
        const now = Date.now();
        store.dmThreads[savedId] = {
          id: savedId,
          type: 'saved',
          participantIds: [uid],
          lastMessageText: '',
          lastMessageSenderId: '',
          lastMessageAt: now,
          createdAt: now,
        };
        scheduleSave();
      }
      res.json({ thread: store.dmThreads[savedId] });
      return;
    }
    if (!store.users[targetId]) {
      res.status(404).json({ error: 'Foydalanuvchi topilmadi' });
      return;
    }
    const sorted = [uid, targetId].sort();
    const threadId = `dm_${sorted[0]}_${sorted[1]}`;
    if (!store.dmThreads[threadId]) {
      const now = Date.now();
      store.dmThreads[threadId] = {
        id: threadId,
        type: 'dm',
        participantIds: sorted,
        lastMessageText: '',
        lastMessageSenderId: '',
        lastMessageAt: now,
        createdAt: now,
      };
      scheduleSave();
      broadcastEvent({ type: 'dm:updated', thread: store.dmThreads[threadId] }, sorted);
    }
    res.json({ thread: store.dmThreads[threadId] });
  });

  // ---------- Messages ----------
  app.get('/api/messages', requireAuth, (req: express.Request & { userId?: string }, res) => {
    const uid = req.userId!;
    const scopeType = req.query.scopeType === 'dm' ? 'dm' : 'channel';
    const scopeId = cleanStr(req.query.scopeId, 128);
    if (!scopeId) {
      res.status(400).json({ error: 'scopeId kerak' });
      return;
    }

    if (scopeType === 'dm') {
      const thread = store.dmThreads[scopeId];
      if (!thread || !thread.participantIds.includes(uid)) {
        res.status(403).json({ error: 'Bu chatga kirish huquqingiz yo‘q' });
        return;
      }
    } else {
      const ch = store.channels[scopeId];
      if (!ch) {
        res.status(404).json({ error: 'Kanal topilmadi' });
        return;
      }
      const srv = store.servers[ch.serverId];
      if (!srv || (!srv.isPublic && srv.ownerId !== uid && !srv.memberIds.includes(uid))) {
        res.status(403).json({ error: 'Ruxsat yo‘q' });
        return;
      }
    }

    const list = Object.values(store.messages)
      .filter((m) => m.scopeType === scopeType && m.scopeId === scopeId)
      .sort((a, b) => a.createdAt - b.createdAt)
      .slice(-200);
    res.json({ messages: list });
  });

  app.post('/api/messages', requireAuth, (req: express.Request & { userId?: string }, res) => {
    const uid = req.userId!;
    const user = store.users[uid];
    const scopeType: 'channel' | 'dm' = req.body?.scopeType === 'dm' ? 'dm' : 'channel';
    const scopeId = cleanStr(req.body?.scopeId, 128);
    const kind: MessageKind = ['text', 'voice', 'krujok', 'file', 'poll', 'sticker'].includes(req.body?.kind)
      ? req.body.kind
      : 'text';
    const text = cleanStr(req.body?.text, 3000);
    const replyToId = cleanStr(req.body?.replyToId, 128);
    const replyToAuthor = cleanStr(req.body?.replyToAuthor, 60);
    const replyToText = cleanStr(req.body?.replyToText, 200);
    const forwardedFrom = cleanStr(req.body?.forwardedFrom, 80);

    let targetUids: string[] | undefined;
    let serverId: string | undefined;

    if (scopeType === 'dm') {
      const thread = store.dmThreads[scopeId];
      if (!thread || !thread.participantIds.includes(uid)) {
        res.status(403).json({ error: 'Ruxsat yo‘q' });
        return;
      }
      targetUids = thread.participantIds;
    } else {
      const ch = store.channels[scopeId];
      if (!ch) {
        res.status(404).json({ error: 'Kanal topilmadi' });
        return;
      }
      const srv = store.servers[ch.serverId];
      if (!srv) {
        res.status(404).json({ error: 'Server topilmadi' });
        return;
      }
      serverId = srv.id;
      if (ch.type === 'announcement' && srv.ownerId !== uid && srv.ownerId !== 'system' && !user.isAdmin) {
        res.status(403).json({ error: 'Bu e’lon kanalida faqat admin xabar yozishi mumkin' });
        return;
      }
      if (!srv.memberIds.includes(uid) && srv.isPublic) {
        srv.memberIds.push(uid);
      }
    }

    let attachment: AttachmentRecord | undefined;
    if (req.body?.attachment?.fileId) {
      const requestedFileId = cleanStr(req.body.attachment.fileId, 128);
      const meta = store.files[requestedFileId];
      const isSharedSticker =
        kind === 'sticker' && (store.stickers || []).some((s) => s.fileId === requestedFileId);
      if (meta && (meta.uploaderId === uid || isSharedSticker)) {
        attachment = {
          fileId: meta.id,
          url: `/api/files/${meta.id}`,
          name: meta.originalName,
          mimeType: meta.mimeType,
          size: meta.size,
          duration:
            typeof req.body.attachment.duration === 'number'
              ? Math.max(0, Math.min(600, Math.round(req.body.attachment.duration)))
              : undefined,
        };
      }
    }

    let poll: PollRecord | undefined;
    if (kind === 'poll' && req.body?.poll?.question && Array.isArray(req.body?.poll?.options)) {
      const opts: PollOption[] = req.body.poll.options
        .slice(0, 6)
        .map((opt: unknown, idx: number) => ({
          id: `opt_${idx}`,
          text: cleanStr(typeof opt === 'string' ? opt : '', 80),
          voterIds: [],
        }))
        .filter((o: PollOption) => o.text.length > 0);
      if (opts.length >= 2) {
        poll = {
          question: cleanStr(req.body.poll.question, 160),
          options: opts,
          multiple: Boolean(req.body.poll.multiple),
        };
      }
    }

    if (!text && !attachment && !poll) {
      res.status(400).json({ error: 'Bo‘sh xabar yuborib bo‘lmaydi' });
      return;
    }

    const now = Date.now();
    const msg: MessageRecord = {
      id: safeId('msg'),
      scopeType,
      scopeId,
      serverId,
      kind,
      text,
      authorId: uid,
      replyToId,
      replyToAuthor,
      replyToText,
      forwardedFrom: forwardedFrom || undefined,
      pinned: false,
      edited: false,
      reactions: {},
      attachment,
      poll,
      createdAt: now,
      updatedAt: now,
    };

    store.messages[msg.id] = msg;

    if (scopeType === 'dm') {
      const thread = store.dmThreads[scopeId];
      thread.lastMessageText =
        kind === 'voice'
          ? '🎤 Ovozli xabar'
          : kind === 'krujok'
            ? '🎥 Video krujok'
            : kind === 'poll'
              ? `📊 ${poll?.question || 'So‘rovnoma'}`
              : kind === 'file'
                ? `📎 ${attachment?.name || 'Fayl'}`
                : text.slice(0, 140);
      thread.lastMessageSenderId = uid;
      thread.lastMessageAt = now;
      broadcastEvent({ type: 'dm:updated', thread }, targetUids);
    }

    if (store.users[uid]) {
      store.users[uid].lastSeenAt = now;
    }
    scheduleSave();
    broadcastEvent({ type: 'message:created', message: msg }, targetUids);
    res.status(201).json({ message: msg });
  });

  app.patch('/api/messages/:id', requireAuth, (req: express.Request & { userId?: string }, res) => {
    const uid = req.userId!;
    const user = store.users[uid];
    const msg = store.messages[req.params.id];
    if (!msg) {
      res.status(404).json({ error: 'Xabar topilmadi' });
      return;
    }
    const targetUids = msg.scopeType === 'dm' ? store.dmThreads[msg.scopeId]?.participantIds : undefined;
    if (msg.scopeType === 'dm') {
      if (!targetUids || !targetUids.includes(uid)) {
        res.status(403).json({ error: 'Ruxsat yo‘q' });
        return;
      }
    } else if (msg.serverId) {
      const srv = store.servers[msg.serverId];
      if (!srv || (!srv.isPublic && srv.ownerId !== uid && !srv.memberIds.includes(uid) && !user.isAdmin)) {
        res.status(403).json({ error: 'Ruxsat yo‘q' });
        return;
      }
    }

    const action = cleanStr(req.body?.action, 20);
    if (action === 'edit') {
      if (msg.authorId !== uid) {
        res.status(403).json({ error: 'Faqat o‘z xabaringizni tahrirlay olasiz' });
        return;
      }
      const nextText = cleanStr(req.body?.text, 3000);
      if (!nextText) {
        res.status(400).json({ error: 'Matn bo‘sh bo‘lmasligi kerak' });
        return;
      }
      msg.text = nextText;
      msg.edited = true;
    } else if (action === 'pin') {
      msg.pinned = !msg.pinned;
    } else if (action === 'react') {
      const key = req.body?.key as ReactionKey;
      if (!['like', 'love', 'fire', 'laugh', 'clap', 'eyes'].includes(key)) {
        res.status(400).json({ error: 'Noto‘g‘ri reaksiya' });
        return;
      }
      const current = msg.reactions[key] ? [...msg.reactions[key]!] : [];
      const idx = current.indexOf(uid);
      if (idx >= 0) current.splice(idx, 1);
      else current.push(uid);
      if (current.length > 0) msg.reactions[key] = current;
      else delete msg.reactions[key];
    } else if (action === 'vote' && msg.poll) {
      const optionId = cleanStr(req.body?.optionId, 20);
      for (const opt of msg.poll.options) {
        if (!msg.poll.multiple && opt.id !== optionId) {
          opt.voterIds = opt.voterIds.filter((id) => id !== uid);
        }
        if (opt.id === optionId) {
          if (opt.voterIds.includes(uid)) {
            opt.voterIds = opt.voterIds.filter((id) => id !== uid);
          } else {
            opt.voterIds.push(uid);
          }
        }
      }
    } else if (user.isAdmin && typeof req.body?.pinned === 'boolean') {
      msg.pinned = req.body.pinned;
    }

    msg.updatedAt = Date.now();
    scheduleSave();
    broadcastEvent({ type: 'message:updated', message: msg }, targetUids);
    res.json({ message: msg });
  });

  app.delete('/api/messages/:id', requireAuth, (req: express.Request & { userId?: string }, res) => {
    const uid = req.userId!;
    const user = store.users[uid];
    const msg = store.messages[req.params.id];
    if (!msg) {
      res.status(404).json({ error: 'Topilmadi' });
      return;
    }
    const srv = msg.serverId ? store.servers[msg.serverId] : null;
    if (msg.authorId !== uid && srv?.ownerId !== uid && !user.isAdmin) {
      res.status(403).json({ error: 'Ruxsat yo‘q' });
      return;
    }
    const targetUids = msg.scopeType === 'dm' ? store.dmThreads[msg.scopeId]?.participantIds : undefined;
    delete store.messages[msg.id];
    scheduleSave();
    broadcastEvent(
      { type: 'message:deleted', messageId: msg.id, scopeType: msg.scopeType, scopeId: msg.scopeId },
      targetUids,
    );
    res.json({ ok: true });
  });

  // ---------- Voice Room Endpoints ----------
  app.post('/api/voice/join', requireAuth, (req: express.Request & { userId?: string }, res) => {
    const uid = req.userId!;
    const user = store.users[uid];
    const serverId = cleanStr(req.body?.serverId, 128);
    const channelId = cleanStr(req.body?.channelId, 128);
    const ch = store.channels[channelId];
    if (!ch) {
      res.status(404).json({ error: 'Ovozli xona topilmadi' });
      return;
    }
    const srv = store.servers[ch.serverId];
    if (!srv || (!srv.isPublic && srv.ownerId !== uid && !srv.memberIds.includes(uid) && !user.isAdmin)) {
      res.status(403).json({ error: 'Bu ovozli xonaga kirish huquqingiz yo‘q' });
      return;
    }
    removeFromAllVoice(uid);
    if (!voiceRooms.has(channelId)) voiceRooms.set(channelId, new Map());
    voiceRooms.get(channelId)!.set(uid, {
      uid,
      serverId,
      channelId,
      muted: false,
      deafened: false,
      joinedAt: Date.now(),
    });
    const voiceParticipants = getAllVoiceParticipants();
    broadcastEvent({ type: 'voice:update', voiceParticipants });
    res.json({ voiceParticipants });
  });

  app.post('/api/voice/state', requireAuth, (req: express.Request & { userId?: string }, res) => {
    const uid = req.userId!;
    const channelId = cleanStr(req.body?.channelId, 128);
    const entry = voiceRooms.get(channelId)?.get(uid);
    if (entry) {
      entry.muted = Boolean(req.body?.muted);
      entry.deafened = Boolean(req.body?.deafened);
    }
    const voiceParticipants = getAllVoiceParticipants();
    broadcastEvent({ type: 'voice:update', voiceParticipants });
    res.json({ voiceParticipants });
  });

  app.post('/api/voice/leave', requireAuth, (req: express.Request & { userId?: string }, res) => {
    removeFromAllVoice(req.userId!);
    const voiceParticipants = getAllVoiceParticipants();
    broadcastEvent({ type: 'voice:update', voiceParticipants });
    res.json({ voiceParticipants });
  });

  // ---------- Binary File / Voice / Krujok Uploads ----------
  app.post(
    '/api/upload',
    requireAuth,
    upload.single('file'),
    (req: express.Request & { userId?: string }, res) => {
      if (!req.file) {
        res.status(400).json({ error: 'Fayl qo‘llab-quvvatlanmaydi yoki juda katta (maks. 20 MB)' });
        return;
      }
      const id = safeId('fil');
      const meta: FileMeta = {
        id,
        storedName: req.file.filename,
        originalName: path.basename(req.file.originalname || 'file').slice(0, 120),
        mimeType: (req.file.mimetype || 'application/octet-stream').split(';')[0].trim(),
        size: req.file.size,
        uploaderId: req.userId!,
        createdAt: Date.now(),
      };
      store.files[id] = meta;
      scheduleSave();
      res.status(201).json({
        fileId: meta.id,
        url: `/api/files/${meta.id}`,
        name: meta.originalName,
        mimeType: meta.mimeType,
        size: meta.size,
      });
    },
  );

  app.get('/api/files/:id', (req, res) => {
    const meta = store.files[req.params.id];
    if (!meta) {
      res.status(404).send('Not found');
      return;
    }
    const resolved = path.resolve(UPLOADS_DIR, meta.storedName);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).send('Not found');
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Type', meta.mimeType);
    const safeFileName = meta.originalName.replace(/["\\\r\n]/g, '_');
    const disposition = INLINE_SAFE_MIMES.has(meta.mimeType) ? 'inline' : 'attachment';
    res.setHeader('Content-Disposition', `${disposition}; filename="${safeFileName}"`);
    res.sendFile(resolved);
  });

  // ---------- Admin Panel Routes ----------
  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const rawUsers = Object.values(store.users);
    const allMsgs = Object.values(store.messages);
    const allServers = Object.values(store.servers);
    const userComputedStats: Record<string, {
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
      repScore: number;
      friendsCount: number;
    }> = {};

    for (const u of rawUsers) {
      const authored = allMsgs.filter((m) => m.authorId === u.uid);
      const voiceCount = authored.filter((m) => m.kind === 'voice').length;
      const krujokCount = authored.filter((m) => m.kind === 'krujok').length;
      const fileCount = authored.filter((m) => m.kind === 'file').length;
      const pollCount = authored.filter((m) => m.kind === 'poll').length;
      let reactionsReceived = 0;
      for (const m of authored) {
        if (!m.reactions) continue;
        for (const list of Object.values(m.reactions)) {
          reactionsReceived += Array.isArray(list) ? list.length : 0;
        }
      }
      let reactionsGiven = 0;
      for (const m of allMsgs) {
        if (!m.reactions) continue;
        for (const list of Object.values(m.reactions)) {
          if (Array.isArray(list) && list.includes(u.uid)) reactionsGiven += 1;
        }
      }
      const serversCount = allServers.filter((s) => s.memberIds.includes(u.uid) || s.ownerId === u.uid).length;
      const xp =
        authored.length * 15 +
        (voiceCount + krujokCount) * 20 +
        fileCount * 10 +
        pollCount * 15 +
        reactionsReceived * 8 +
        serversCount * 25 +
        (u.isVerified ? 100 : 0) +
        (u.isPremium ? 150 : 0);
      const repMap = store.reputations?.[u.uid] || {};
      const repScore = Object.values(repMap).reduce<number>((sum, v) => sum + v, 0);
      const friendsCount = (store.friends?.[u.uid] || []).length;
      const ov = u.statOverrides || {};
      const finalXp = pickStat(ov.xp, xp);
      userComputedStats[u.uid] = {
        messagesCount: pickStat(ov.messagesCount, authored.length),
        voiceCount: pickStat(ov.voiceCount, voiceCount),
        krujokCount: pickStat(ov.krujokCount, krujokCount),
        fileCount: pickStat(ov.fileCount, fileCount),
        pollCount: pickStat(ov.pollCount, pollCount),
        reactionsReceived: pickStat(ov.reactionsReceived, reactionsReceived),
        reactionsGiven: pickStat(ov.reactionsGiven, reactionsGiven),
        serversCount: pickStat(ov.serversCount, serversCount),
        xp: finalXp,
        level: pickStat(ov.level, Math.max(1, Math.floor(finalXp / 250) + 1)),
        repScore: pickStat(ov.repScore, repScore),
        friendsCount: pickStat(ov.friendsCount, friendsCount),
      };
    }

    const users = rawUsers.map(publicUser);
    const messages = allMsgs.sort((a, b) => b.createdAt - a.createdAt).slice(0, 80);
    const totalFilesSize = Object.values(store.files).reduce((acc, f) => acc + f.size, 0);
    const now = Date.now();
    const activeStories = (store.stories || []).filter((s) => s.expiresAt > now).map((s) => {
      const a = store.users[s.authorId];
      return {
        ...s,
        authorName: a?.displayName || 'Foydalanuvchi',
        authorUsername: a?.username || 'user',
        authorAvatar: a?.photoURL || '',
        authorPreset: a?.animatedAvatar || 'aurora',
        authorDecoration: a?.avatarDecoration || 'none',
      };
    });
    const stickers = [...(store.stickers || [])].sort((a, b) => b.createdAt - a.createdAt);

    res.json({
      stats: {
        usersCount: users.length,
        onlineCount: onlineUserIds.size,
        premiumCount: users.filter((u) => u.isPremium).length,
        ceoCount: users.filter((u) => u.isCeo).length,
        adminCount: users.filter((u) => u.isAdmin).length,
        storiesCount: activeStories.length,
        stickersCount: stickers.length,
        serversCount: allServers.length,
        channelsCount: Object.keys(store.channels).length,
        messagesCount: allMsgs.length,
        filesCount: Object.keys(store.files).length,
        totalFilesSize,
      },
      users,
      userComputedStats,
      servers: allServers,
      recentMessages: messages,
      stories: activeStories,
      stickers,
    });
  });

  const VALID_CLAN_BADGES = new Set([
    '',
    'ceo',
    'void',
    'geass',
    'shuriken',
    'sharingan',
    'flame',
    'kanji',
    'eclipse',
    'moon_cat',
    'demon',
    'brand',
    'bolt',
    'sword',
    'wings',
    'torii',
  ]);

  app.patch('/api/admin/users/:uid', requireAdmin, (req, res) => {
    const target = store.users[req.params.uid];
    if (!target) {
      res.status(404).json({ error: 'Foydalanuvchi topilmadi' });
      return;
    }
    const b = req.body || {};
    if (typeof b.isPremium === 'boolean') target.isPremium = b.isPremium;
    if (typeof b.isVerified === 'boolean') target.isVerified = b.isVerified;
    if (typeof b.isBanned === 'boolean' && target.username.toLowerCase() !== 'toodzie') {
      target.isBanned = b.isBanned;
    }
    if (typeof b.isAdmin === 'boolean' && target.username.toLowerCase() !== 'toodzie') {
      target.isAdmin = b.isAdmin;
    }
    if (typeof b.isCeo === 'boolean' && target.username.toLowerCase() !== 'toodzie') {
      target.isCeo = b.isCeo;
    }
    if (typeof b.customTitle === 'string') {
      target.customTitle = cleanStr(b.customTitle, 40);
    }
    if (typeof b.displayName === 'string' && b.displayName.trim()) {
      target.displayName = cleanStr(b.displayName, 40);
    }
    if (typeof b.bio === 'string') {
      target.bio = cleanStr(b.bio, 400);
    }
    if (typeof b.clanBadge === 'string' && VALID_CLAN_BADGES.has(b.clanBadge)) {
      target.clanBadge = b.clanBadge;
    }
    if (typeof b.badgeTag === 'string') {
      target.badgeTag = cleanStr(b.badgeTag, 16);
    }
    if (b.resetStats === true) {
      target.statOverrides = {};
    } else if (b.statOverrides && typeof b.statOverrides === 'object') {
      const next: NonNullable<StoredUser['statOverrides']> = { ...(target.statOverrides || {}) };
      const keys = [
        'messagesCount',
        'voiceCount',
        'krujokCount',
        'fileCount',
        'pollCount',
        'reactionsReceived',
        'reactionsGiven',
        'serversCount',
        'xp',
        'level',
        'repScore',
        'friendsCount',
      ] as const;
      for (const k of keys) {
        const val = b.statOverrides[k];
        if (val === null || val === '') {
          delete next[k];
        } else if (typeof val === 'number' && Number.isFinite(val)) {
          const min = k === 'repScore' ? -999999 : k === 'level' ? 1 : 0;
          next[k] = Math.max(min, Math.min(9999999, Math.round(val)));
        }
      }
      target.statOverrides = next;
    }
    target.updatedAt = Date.now();
    scheduleSave();

    const pub = publicUser(target);
    if (target.isBanned) {
      onlineUserIds.delete(target.uid);
      if (removeFromAllVoice(target.uid)) {
        broadcastEvent({ type: 'voice:update', voiceParticipants: getAllVoiceParticipants() });
      }
      for (const client of wsClients) {
        if (client.uid === target.uid) {
          client.close(4003, 'Banned');
        }
      }
      broadcastPresence();
    }
    broadcastEvent({ type: 'user:updated', user: pub });
    res.json({ user: pub });
  });

  app.delete('/api/admin/users/:uid', requireAdmin, (req: express.Request & { userId?: string }, res) => {
    const uid = req.params.uid;
    const target = store.users[uid];
    if (!target) {
      res.status(404).json({ error: 'Foydalanuvchi topilmadi' });
      return;
    }
    if (uid === req.userId) {
      res.status(400).json({ error: 'O‘z hisobingizni o‘chira olmaysiz' });
      return;
    }
    if (target.username.toLowerCase() === 'toodzie' || target.isCeo) {
      res.status(403).json({ error: 'Founder & CEO hisobini o‘chirib bo‘lmaydi' });
      return;
    }
    delete store.users[uid];
    onlineUserIds.delete(uid);
    removeFromAllVoice(uid);
    for (const client of wsClients) {
      if (client.uid === uid) client.close(4003, 'Deleted');
    }
    scheduleSave();
    broadcastPresence();
    res.json({ ok: true });
  });

  app.post('/api/admin/broadcast', requireAdmin, (req: express.Request & { userId?: string }, res) => {
    const channelId = cleanStr(req.body?.channelId, 128);
    const text = cleanStr(req.body?.text, 2000);
    const ch = store.channels[channelId] || Object.values(store.channels)[0];
    if (!ch || !text) {
      res.status(400).json({ error: 'Kanal va xabar matni kerak' });
      return;
    }
    const now = Date.now();
    const msg: MessageRecord = {
      id: safeId('msg'),
      scopeType: 'channel',
      scopeId: ch.id,
      serverId: ch.serverId,
      kind: 'system',
      text,
      authorId: req.userId!,
      replyToId: '',
      replyToAuthor: '',
      replyToText: '',
      pinned: true,
      edited: false,
      reactions: { fire: [req.userId!] },
      createdAt: now,
      updatedAt: now,
    };
    store.messages[msg.id] = msg;
    scheduleSave();
    broadcastEvent({ type: 'message:created', message: msg });
    res.status(201).json({ message: msg });
  });

  // ---------- Static Assets / Vite Middleware ----------
  const distDir = path.resolve(process.cwd(), 'dist');
  const distIndexPath = path.join(distDir, 'index.html');
  const isProd =
    process.env.NODE_ENV === 'production' ||
    (path.basename(process.argv[1] || '') === 'server.js' && fs.existsSync(distIndexPath));

  if (isProd) {
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      res.sendFile(distIndexPath);
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  // ---------- HTTP + WebSocket Server ----------
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws: AuthedSocket) => {
    wsClients.add(ws);

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(String(raw));
        if (msg.type === 'auth' && typeof msg.token === 'string') {
          const uid = verifyToken(msg.token);
          if (!uid) {
            ws.close(4001, 'Unauthorized');
            return;
          }
          ws.uid = uid;
          onlineUserIds.add(uid);
          if (store.users[uid]) {
            store.users[uid].lastSeenAt = Date.now();
            scheduleSave();
            broadcastEvent({ type: 'user:updated', user: publicUser(store.users[uid]) });
          }
          broadcastPresence();
          return;
        }
        if (!ws.uid) return;
        if (msg.type === 'typing' && msg.scopeId) {
          const scopeType = msg.scopeType === 'dm' ? 'dm' : 'channel';
          const scopeId = String(msg.scopeId).slice(0, 128);
          let targetUids: string[] | undefined;
          if (scopeType === 'dm') {
            const thread = store.dmThreads[scopeId];
            if (!thread || !thread.participantIds.includes(ws.uid)) return;
            targetUids = thread.participantIds;
          } else {
            const ch = store.channels[scopeId];
            const srv = ch ? store.servers[ch.serverId] : null;
            if (!srv || (!srv.isPublic && srv.ownerId !== ws.uid && !srv.memberIds.includes(ws.uid))) {
              return;
            }
          }
          broadcastEvent(
            {
              type: 'typing:update',
              scopeType,
              scopeId,
              userId: ws.uid,
              displayName: store.users[ws.uid]?.displayName || 'Kimdir',
              active: Boolean(msg.active),
            },
            targetUids,
          );
        }
      } catch {
        // Ignore malformed WS payloads
      }
    });

    ws.on('close', () => {
      wsClients.delete(ws);
      if (ws.uid) {
        const stillConnected = Array.from(wsClients).some((c) => c.uid === ws.uid);
        if (!stillConnected) {
          onlineUserIds.delete(ws.uid);
          if (store.users[ws.uid]) {
            store.users[ws.uid].lastSeenAt = Date.now();
            scheduleSave();
            broadcastEvent({ type: 'user:updated', user: publicUser(store.users[ws.uid]) });
          }
          broadcastPresence();
          if (removeFromAllVoice(ws.uid)) {
            broadcastEvent({ type: 'voice:update', voiceParticipants: getAllVoiceParticipants() });
          }
        }
      }
    });
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Teledisc server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
