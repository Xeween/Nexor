import {
  BadgeCheck,
  Ban,
  BarChart3,
  Crown,
  Download,
  Image as ImageIcon,
  Megaphone,
  MessageSquare,
  RefreshCw,
  RotateCcw,
  Search,
  Server,
  Shield,
  Sparkles,
  Sticker,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import type {
  ChannelDoc,
  MessageDoc,
  ProfileStatOverrides,
  ServerDoc,
  StickerDoc,
  StoryDoc,
  UserProfile,
} from '../types';
import { formatBytes, formatRelativeDay } from '../utils/formatting';
import { Avatar } from './Avatar';
import { CLAN_BADGES, ClanBadge } from './ClanBadge';

interface AdminPanelProps {
  me: UserProfile;
  adminConfigured: boolean;
  channels: ChannelDoc[];
  onClose: () => void;
  onAdminClaimed: (user: UserProfile) => void;
  onNotify: (msg: string) => void;
}

type ComputedStats = {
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
};

const STAT_FIELDS: { key: keyof ComputedStats; label: string; min: number }[] = [
  { key: 'level', label: 'Daraja (Level)', min: 1 },
  { key: 'xp', label: 'XP ochkosi', min: 0 },
  { key: 'repScore', label: 'Reputatsiya (+Rep/-Rep)', min: -999999 },
  { key: 'friendsCount', label: 'Do‘stlar soni', min: 0 },
  { key: 'messagesCount', label: 'Xabarlar soni', min: 0 },
  { key: 'voiceCount', label: 'Ovozli (Golos)', min: 0 },
  { key: 'krujokCount', label: 'Video krujoklar', min: 0 },
  { key: 'fileCount', label: 'Fayllar / GIF', min: 0 },
  { key: 'pollCount', label: 'So‘rovnomalar', min: 0 },
  { key: 'reactionsReceived', label: 'Olingan reaksiyalar', min: 0 },
  { key: 'reactionsGiven', label: 'Berilgan reaksiyalar', min: 0 },
  { key: 'serversCount', label: 'Serverlar soni', min: 0 },
];

export function AdminPanel({
  me,
  adminConfigured,
  channels,
  onClose,
  onAdminClaimed,
  onNotify,
}: AdminPanelProps) {
  const [passcode, setPasscode] = useState('');
  const [claimError, setClaimError] = useState<string | null>(null);
  const [claiming, setClaiming] = useState(false);

  const [tab, setTab] = useState<'stats' | 'users' | 'content' | 'servers' | 'messages' | 'broadcast'>('stats');
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<{
    usersCount: number;
    onlineCount: number;
    premiumCount: number;
    ceoCount: number;
    adminCount: number;
    storiesCount: number;
    stickersCount: number;
    serversCount: number;
    channelsCount: number;
    messagesCount: number;
    filesCount: number;
    totalFilesSize: number;
  } | null>(null);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [userComputedStats, setUserComputedStats] = useState<Record<string, ComputedStats>>({});
  const [servers, setServers] = useState<ServerDoc[]>([]);
  const [recentMessages, setRecentMessages] = useState<MessageDoc[]>([]);
  const [stories, setStories] = useState<StoryDoc[]>([]);
  const [stickers, setStickers] = useState<StickerDoc[]>([]);

  const [userQuery, setUserQuery] = useState('');
  const [userFilter, setUserFilter] = useState<'all' | 'staff' | 'premium' | 'banned'>('all');

  const [broadcastChannelId, setBroadcastChannelId] = useState(channels[0]?.id || '');
  const [broadcastText, setBroadcastText] = useState('');

  // Badge picker modal
  const [badgeUser, setBadgeUser] = useState<UserProfile | null>(null);
  const [selectedBadge, setSelectedBadge] = useState('');
  const [badgeTagInput, setBadgeTagInput] = useState('');

  // Full Profile Stats & Info Editor modal
  const [statsUser, setStatsUser] = useState<UserProfile | null>(null);
  const [editDisplayName, setEditDisplayName] = useState('');
  const [editCustomTitle, setEditCustomTitle] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editStatsForm, setEditStatsForm] = useState<Record<keyof ComputedStats, string>>({
    messagesCount: '',
    voiceCount: '',
    krujokCount: '',
    fileCount: '',
    pollCount: '',
    reactionsReceived: '',
    reactionsGiven: '',
    serversCount: '',
    xp: '',
    level: '',
    repScore: '',
    friendsCount: '',
  });
  const [savingStats, setSavingStats] = useState(false);

  const loadOverview = async () => {
    setLoading(true);
    try {
      const data = await api.adminOverview();
      setStats(data.stats);
      setUsers(data.users);
      setUserComputedStats(data.userComputedStats || {});
      setServers(data.servers);
      setRecentMessages(data.recentMessages);
      setStories(data.stories || []);
      setStickers(data.stickers || []);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Admin ma’lumotlarini yuklashda xato');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (me.isAdmin) {
      loadOverview();
    }
  }, [me.isAdmin]);

  const filteredUsers = useMemo(() => {
    const q = userQuery.trim().toLowerCase();
    return users
      .filter((u) => {
        if (userFilter === 'staff' && !u.isAdmin && !u.isCeo) return false;
        if (userFilter === 'premium' && !u.isPremium) return false;
        if (userFilter === 'banned' && !u.isBanned) return false;
        if (!q) return true;
        return (
          u.displayName.toLowerCase().includes(q) ||
          u.username.toLowerCase().includes(q) ||
          (u.customTitle || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => Number(Boolean(b.isCeo)) - Number(Boolean(a.isCeo)) || Number(b.isAdmin) - Number(a.isAdmin));
  }, [users, userQuery, userFilter]);

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setClaimError(null);
    setClaiming(true);
    try {
      const res = await api.claimAdmin(passcode);
      onAdminClaimed(res.user);
      onNotify(
        res.mode === 'claimed'
          ? 'Admin paroli o‘rnatildi va siz admin bo‘ldingiz!'
          : 'Admin huquqi tasdiqlandi!',
      );
    } catch (err) {
      setClaimError(err instanceof Error ? err.message : 'Xatolik yuz berdi');
    } finally {
      setClaiming(false);
    }
  };

  const toggleFlag = async (
    user: UserProfile,
    field: 'isPremium' | 'isVerified' | 'isBanned' | 'isAdmin' | 'isCeo',
  ) => {
    try {
      const res = await api.adminUpdateUser(user.uid, { [field]: !user[field] });
      setUsers((prev) => prev.map((u) => (u.uid === user.uid ? res.user : u)));
      onNotify('Foydalanuvchi yangilandi');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Xatolik');
    }
  };

  const openBadgePicker = (user: UserProfile) => {
    setBadgeUser(user);
    setSelectedBadge(user.clanBadge || '');
    setBadgeTagInput(user.badgeTag || '');
  };

  const saveUserBadge = async () => {
    if (!badgeUser) return;
    try {
      const res = await api.adminUpdateUser(badgeUser.uid, {
        clanBadge: selectedBadge,
        badgeTag: selectedBadge ? badgeTagInput.trim() : '',
      });
      setUsers((prev) => prev.map((u) => (u.uid === badgeUser.uid ? res.user : u)));
      setBadgeUser(null);
      onNotify('Maxsus badge foydalanuvchiga biriktirildi!');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Xatolik');
    }
  };

  const openStatsEditor = (user: UserProfile) => {
    const comp = userComputedStats[user.uid];
    setStatsUser(user);
    setEditDisplayName(user.displayName);
    setEditCustomTitle(user.customTitle || '');
    setEditBio(user.bio || '');
    setEditStatsForm({
      messagesCount: String(comp?.messagesCount ?? 0),
      voiceCount: String(comp?.voiceCount ?? 0),
      krujokCount: String(comp?.krujokCount ?? 0),
      fileCount: String(comp?.fileCount ?? 0),
      pollCount: String(comp?.pollCount ?? 0),
      reactionsReceived: String(comp?.reactionsReceived ?? 0),
      reactionsGiven: String(comp?.reactionsGiven ?? 0),
      serversCount: String(comp?.serversCount ?? 0),
      xp: String(comp?.xp ?? 0),
      level: String(comp?.level ?? 1),
      repScore: String(comp?.repScore ?? 0),
      friendsCount: String(comp?.friendsCount ?? 0),
    });
  };

  const saveUserStats = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statsUser) return;
    setSavingStats(true);
    try {
      const overrides: ProfileStatOverrides = {};
      for (const f of STAT_FIELDS) {
        const raw = editStatsForm[f.key].trim();
        if (raw === '') {
          overrides[f.key] = null;
        } else {
          const num = Number(raw);
          if (Number.isFinite(num)) {
            overrides[f.key] = Math.max(f.min, Math.round(num));
          }
        }
      }
      const res = await api.adminUpdateUser(statsUser.uid, {
        displayName: editDisplayName.trim() || statsUser.displayName,
        customTitle: editCustomTitle.trim(),
        bio: editBio.trim(),
        statOverrides: overrides,
      });
      setUsers((prev) => prev.map((u) => (u.uid === statsUser.uid ? res.user : u)));
      await loadOverview();
      setStatsUser(null);
      onNotify(`${res.user.displayName} profili va barcha statistikalari yangilandi!`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Xatolik');
    } finally {
      setSavingStats(false);
    }
  };

  const handleResetUserStats = async () => {
    if (!statsUser) return;
    setSavingStats(true);
    try {
      await api.adminUpdateUser(statsUser.uid, { resetStats: true });
      await loadOverview();
      setStatsUser(null);
      onNotify('Foydalanuvchi statistikasi asl avtomatik holatga qaytarildi!');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Xatolik');
    } finally {
      setSavingStats(false);
    }
  };

  const handleDeleteUser = async (user: UserProfile) => {
    try {
      await api.adminDeleteUser(user.uid);
      setUsers((prev) => prev.filter((u) => u.uid !== user.uid));
      onNotify(`@${user.username} hisobi o‘chirildi`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'O‘chirishda xato');
    }
  };

  const handleDeleteServer = async (id: string) => {
    try {
      await api.deleteServer(id);
      setServers((prev) => prev.filter((s) => s.id !== id));
      onNotify('Server o‘chirildi');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Xatolik');
    }
  };

  const handleDeleteMessage = async (id: string) => {
    try {
      await api.deleteMessage(id);
      setRecentMessages((prev) => prev.filter((m) => m.id !== id));
      onNotify('Xabar o‘chirildi');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Xatolik');
    }
  };

  const handleDeleteStory = async (id: string) => {
    try {
      await api.deleteStory(id);
      setStories((prev) => prev.filter((s) => s.id !== id));
      onNotify('Hikoya o‘chirildi');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Xatolik');
    }
  };

  const handleDeleteSticker = async (id: string) => {
    try {
      await api.deleteSticker(id);
      setStickers((prev) => prev.filter((s) => s.id !== id));
      onNotify('Stiker o‘chirildi');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Xatolik');
    }
  };

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastText.trim()) return;
    try {
      await api.adminBroadcast(broadcastChannelId || channels[0]?.id || '', broadcastText.trim());
      setBroadcastText('');
      onNotify('Rasmiy e’lon yuborildi va qadaldi!');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Xatolik');
    }
  };

  const handleExportSnapshot = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      stats,
      users: users.map((u) => ({
        uid: u.uid,
        username: u.username,
        displayName: u.displayName,
        isCeo: u.isCeo,
        isAdmin: u.isAdmin,
        isPremium: u.isPremium,
        stats: userComputedStats[u.uid] || null,
      })),
      servers: servers.map((s) => ({ id: s.id, name: s.name, members: s.memberIds.length })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `teledisc-admin-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Statistika JSON fayli yuklab olindi!');
  };

  const userById = (uid: string) => users.find((u) => u.uid === uid);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 backdrop-blur-xs sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-purple-500/25 bg-white text-slate-900 shadow-2xl shadow-purple-950/50 dark:bg-[#100B21] dark:text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 px-5 sm:px-6 dark:border-purple-500/15">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500/25 to-amber-500/25 text-amber-400">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h2 className="flex items-center gap-2 font-display text-base font-bold">
                Admin Panel Pro
                {me.isCeo ? (
                  <span className="rounded-md bg-amber-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-400">
                    CEO
                  </span>
                ) : null}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Foydalanuvchilar, barcha profil statistikalari, hikoyalar, stikerlar va moderatsiya
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {me.isAdmin ? (
              <button
                type="button"
                onClick={loadOverview}
                title="Yangilash"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-black/5 dark:hover:bg-white/10"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            ) : null}
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-black/5 dark:hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* First-run Admin Setup / Passcode Gate */}
        {!me.isAdmin ? (
          <div className="flex flex-1 items-center justify-center p-8">
            <form onSubmit={handleClaim} className="w-full max-w-sm space-y-4">
              <div className="text-center">
                <Shield className="mx-auto h-10 w-10 text-rose-500" />
                <h3 className="mt-3 font-display text-xl font-bold">
                  {adminConfigured ? 'Admin parolini kiriting' : 'Birinchi admin parolini o‘rnating'}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {adminConfigured
                    ? 'Administrator boshqaruv paneliga kirish uchun parolni tasdiqlang.'
                    : 'Hali admin paroli o‘rnatilmagan. O‘zingizga parol o‘ylab toping — bu bir marta saqlanadi va sizga to‘liq admin huquqi beriladi.'}
                </p>
              </div>
              {claimError ? (
                <div className="rounded-lg bg-rose-500/10 px-3 py-2 text-xs text-rose-500">
                  {claimError}
                </div>
              ) : null}
              <input
                type="password"
                required
                minLength={4}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Admin paroli (kamida 4 belgi)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm focus:border-rose-500 focus:outline-none dark:border-white/10 dark:bg-[#0F1115]"
              />
              <button
                type="submit"
                disabled={claiming}
                className="w-full rounded-xl bg-rose-600 py-3 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
              >
                {claiming
                  ? 'Tekshirilmoqda...'
                  : adminConfigured
                    ? 'Kirish'
                    : 'Admin huquqini faollashtirish'}
              </button>
            </form>
          </div>
        ) : (
          <>
            {/* Navigation Tabs */}
            <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-slate-200 px-5 py-2.5 sm:px-6 dark:border-white/[0.08]">
              {([
                { id: 'stats', label: 'Umumiy', icon: BarChart3 },
                { id: 'users', label: `Foydalanuvchilar (${users.length})`, icon: Users },
                { id: 'content', label: `Hikoya & Stiker (${stories.length + stickers.length})`, icon: Sticker },
                { id: 'servers', label: `Serverlar (${servers.length})`, icon: Server },
                { id: 'messages', label: 'Xabarlar', icon: MessageSquare },
                { id: 'broadcast', label: 'Rasmiy e’lon', icon: Megaphone },
              ] as const).map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-[var(--accent)] text-white'
                        : 'text-slate-600 hover:bg-black/5 dark:text-slate-400 dark:hover:bg-white/10'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="chat-scroll flex-1 overflow-y-auto p-5 sm:p-6">
              {loading && !stats ? (
                <div className="py-12 text-center text-sm text-slate-500">Yuklanmoqda...</div>
              ) : tab === 'stats' && stats ? (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                      { label: 'Jami foydalanuvchilar', val: stats.usersCount },
                      { label: 'Hozir onlayn', val: stats.onlineCount },
                      { label: 'Premium obunachilar', val: stats.premiumCount },
                      { label: 'Admin / CEO', val: `${stats.adminCount} / ${stats.ceoCount}` },
                      { label: 'Faol hikoyalar (24s)', val: stats.storiesCount },
                      { label: 'Stikerlar soni', val: stats.stickersCount },
                      { label: 'Server va kanallar', val: `${stats.serversCount} / ${stats.channelsCount}` },
                      { label: 'Jami xabarlar', val: stats.messagesCount },
                      { label: 'Yuklangan fayllar', val: stats.filesCount },
                      { label: 'Media hajmi', val: formatBytes(stats.totalFilesSize) },
                    ].map((kpi) => (
                      <div
                        key={kpi.label}
                        className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/[0.06] dark:bg-[#0B0716]"
                      >
                        <div className="text-[11.5px] text-slate-500 dark:text-slate-400">{kpi.label}</div>
                        <div className="mt-1.5 font-display text-2xl font-extrabold tabular-nums">
                          {kpi.val}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-purple-500/20 bg-purple-500/5 p-4">
                    <div>
                      <div className="text-sm font-bold">Hisobot va zaxira nusxa</div>
                      <p className="text-xs text-slate-500 dark:text-purple-200/70">
                        Barcha foydalanuvchilar, statlar va serverlar ro‘yxatini JSON fayl qilib yuklab oling.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleExportSnapshot}
                      className="btn-violet-glow inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-white"
                    >
                      <Download className="h-4 w-4" />
                      JSON eksport qilish
                    </button>
                  </div>
                </div>
              ) : tab === 'users' ? (
                <div className="space-y-3">
                  {/* Search & Filter */}
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative min-w-[200px] flex-1">
                      <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={userQuery}
                        onChange={(e) => setUserQuery(e.target.value)}
                        placeholder="Ism, @username yoki lavozim bo‘yicha qidirish..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs focus:border-[var(--accent)] focus:outline-none dark:border-white/10 dark:bg-[#0B0716]"
                      />
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {([
                        { id: 'all', label: 'Hammasi' },
                        { id: 'staff', label: 'Admin/CEO' },
                        { id: 'premium', label: 'Premium' },
                        { id: 'banned', label: 'Blok' },
                      ] as const).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setUserFilter(f.id)}
                          className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                            userFilter === f.id
                              ? 'bg-[var(--accent)] text-white'
                              : 'bg-slate-200/70 text-slate-600 dark:bg-white/[0.06] dark:text-slate-300'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {filteredUsers.map((u) => {
                    const st = userComputedStats[u.uid];
                    const isFounder = u.username.toLowerCase() === 'toodzie';
                    const hasOverrides = Object.keys(u.statOverrides || {}).length > 0;
                    return (
                      <div
                        key={u.uid}
                        className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 ${
                          u.isCeo
                            ? 'border-amber-400/45 bg-gradient-to-r from-amber-500/10 via-[#150F06] to-[#0B0716]'
                            : 'border-slate-200 bg-slate-50 dark:border-white/[0.06] dark:bg-[#0B0716]'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <Avatar
                            name={u.displayName}
                            src={u.photoURL}
                            animatedPreset={u.animatedAvatar}
                            decoration={u.avatarDecoration}
                            size="sm"
                            status={u.status}
                          />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5 truncate text-sm font-semibold">
                              <span className="truncate">{u.displayName}</span>
                              {u.isCeo ? (
                                <span className="rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-amber-400">
                                  {u.customTitle || 'CEO'}
                                </span>
                              ) : u.customTitle ? (
                                <span className="rounded bg-purple-500/20 px-1.5 py-0.5 text-[9.5px] font-semibold text-purple-300">
                                  {u.customTitle}
                                </span>
                              ) : null}
                              <ClanBadge badgeId={u.clanBadge} badgeTag={u.badgeTag} size="sm" />
                              {hasOverrides ? (
                                <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[9px] text-cyan-300">
                                  Tahrirlangan stat
                                </span>
                              ) : null}
                            </div>
                            <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                              @{u.username} · LVL {st?.level ?? 1} · {st?.xp ?? 0} XP · Rep{' '}
                              {(st?.repScore ?? 0) > 0 ? `+${st?.repScore}` : st?.repScore ?? 0}
                              {u.isBanned ? ' · BLOKLANGAN' : ''}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openStatsEditor(u)}
                            className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/20 px-2.5 py-1.5 text-xs font-semibold text-cyan-600 hover:bg-cyan-500/30 dark:text-cyan-300"
                          >
                            <BarChart3 className="h-3.5 w-3.5" />
                            Statlar
                          </button>
                          <button
                            type="button"
                            onClick={() => openBadgePicker(u)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                              u.clanBadge
                                ? 'bg-purple-500/25 text-purple-600 dark:text-purple-300'
                                : 'bg-slate-200/70 text-slate-600 dark:bg-white/[0.06] dark:text-slate-300'
                            }`}
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            Badge
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleFlag(u, 'isPremium')}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                              u.isPremium
                                ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400'
                                : 'bg-slate-200/70 text-slate-600 dark:bg-white/[0.06] dark:text-slate-400'
                            }`}
                          >
                            <Crown className="h-3.5 w-3.5" />
                            Pro
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleFlag(u, 'isVerified')}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                              u.isVerified
                                ? 'bg-sky-500/20 text-sky-600 dark:text-sky-300'
                                : 'bg-slate-200/70 text-slate-600 dark:bg-white/[0.06] dark:text-slate-400'
                            }`}
                          >
                            <BadgeCheck className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={isFounder}
                            onClick={() => toggleFlag(u, 'isCeo')}
                            title="CEO unvoni"
                            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-bold disabled:opacity-50 ${
                              u.isCeo
                                ? 'bg-amber-500/30 text-amber-300'
                                : 'bg-slate-200/70 text-slate-600 dark:bg-white/[0.06] dark:text-slate-400'
                            }`}
                          >
                            CEO
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleFlag(u, 'isAdmin')}
                            disabled={u.uid === me.uid || isFounder}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium disabled:opacity-40 ${
                              u.isAdmin
                                ? 'bg-rose-500/20 text-rose-600 dark:text-rose-400'
                                : 'bg-slate-200/70 text-slate-600 dark:bg-white/[0.06] dark:text-slate-400'
                            }`}
                          >
                            <Shield className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleFlag(u, 'isBanned')}
                            disabled={u.uid === me.uid || isFounder}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium disabled:opacity-40 ${
                              u.isBanned
                                ? 'bg-rose-600 text-white'
                                : 'bg-slate-200/70 text-slate-600 dark:bg-white/[0.06] dark:text-slate-400'
                            }`}
                          >
                            <Ban className="h-3.5 w-3.5" />
                          </button>
                          {u.uid !== me.uid && !isFounder && !u.isCeo ? (
                            <button
                              type="button"
                              title="Foydalanuvchini o‘chirish"
                              onClick={() => handleDeleteUser(u)}
                              className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/15"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}

                  {/* Full Profile Stats Editor Modal */}
                  {statsUser ? (
                    <div
                      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
                      onClick={() => setStatsUser(null)}
                    >
                      <form
                        onSubmit={saveUserStats}
                        onClick={(e) => e.stopPropagation()}
                        className="chat-scroll max-h-[88vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-3xl border border-cyan-500/30 bg-[#120C24] p-6 text-white shadow-2xl"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-display text-lg font-bold">
                              Barcha profil statistikalarini tahrirlash
                            </h3>
                            <p className="text-xs text-purple-200/70">
                              {statsUser.displayName} (@{statsUser.username}) — o‘zgartirilgan qiymatlar Steam profili va Top Reytingda darhol ko‘rinadi.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setStatsUser(null)}
                            className="rounded-lg p-1.5 text-purple-200/70 hover:bg-white/10"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label className="mb-1 block text-xs text-purple-200/80">Ism (Display Name)</label>
                            <input
                              type="text"
                              maxLength={40}
                              value={editDisplayName}
                              onChange={(e) => setEditDisplayName(e.target.value)}
                              className="w-full rounded-xl border border-purple-500/25 bg-[#0A0615] px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-xs text-purple-200/80">Maxsus unvon / Lavozim</label>
                            <input
                              type="text"
                              maxLength={40}
                              value={editCustomTitle}
                              onChange={(e) => setEditCustomTitle(e.target.value)}
                              placeholder="Masalan: Founder & CEO, Moderator..."
                              className="w-full rounded-xl border border-purple-500/25 bg-[#0A0615] px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="mb-1 block text-xs text-purple-200/80">Bio / Profil matni</label>
                          <textarea
                            rows={2}
                            maxLength={400}
                            value={editBio}
                            onChange={(e) => setEditBio(e.target.value)}
                            className="w-full rounded-xl border border-purple-500/25 bg-[#0A0615] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                          />
                        </div>

                        <div className="border-t border-white/10 pt-3">
                          <div className="mb-2.5 text-xs font-semibold text-cyan-300">
                            Profil statistikalari (istalgan son kiriting)
                          </div>
                          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                            {STAT_FIELDS.map((f) => (
                              <div key={f.key}>
                                <label className="mb-1 block text-[11px] text-purple-200/75">
                                  {f.label}
                                </label>
                                <input
                                  type="number"
                                  value={editStatsForm[f.key]}
                                  onChange={(e) =>
                                    setEditStatsForm((prev) => ({ ...prev, [f.key]: e.target.value }))
                                  }
                                  className="w-full rounded-xl border border-white/15 bg-[#0A0615] px-3 py-2 font-mono text-sm text-white focus:border-cyan-400 focus:outline-none"
                                />
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
                          <button
                            type="button"
                            disabled={savingStats}
                            onClick={handleResetUserStats}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 disabled:opacity-50"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Asl (avtomatik) holatga qaytarish
                          </button>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => setStatsUser(null)}
                              className="rounded-xl px-4 py-2 text-xs font-medium text-purple-200/80 hover:bg-white/5"
                            >
                              Bekor qilish
                            </button>
                            <button
                              type="submit"
                              disabled={savingStats}
                              className="btn-violet-glow rounded-xl px-5 py-2 text-xs font-bold text-white disabled:opacity-50"
                            >
                              {savingStats ? 'Saqlanmoqda...' : 'Barcha statlarni saqlash'}
                            </button>
                          </div>
                        </div>
                      </form>
                    </div>
                  ) : null}

                  {/* Badge Picker Modal */}
                  {badgeUser ? (
                    <div
                      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
                      onClick={() => setBadgeUser(null)}
                    >
                      <div
                        className="w-full max-w-lg rounded-3xl border border-purple-500/30 bg-[#120C24] p-6 text-white shadow-2xl shadow-purple-950/60"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="mb-4 flex items-center justify-between">
                          <div>
                            <h3 className="font-display text-lg font-bold">
                              Maxsus badge berish
                            </h3>
                            <p className="text-xs text-purple-200/70">
                              {badgeUser.displayName} (@{badgeUser.username}) · Faqat admin tayinlay oladi
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setBadgeUser(null)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-purple-200/70 hover:bg-white/10"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mb-4 flex items-center gap-3 rounded-2xl border border-purple-500/20 bg-[#0A0615] p-3.5">
                          <Avatar
                            name={badgeUser.displayName}
                            src={badgeUser.photoURL}
                            animatedPreset={badgeUser.animatedAvatar}
                            decoration={badgeUser.avatarDecoration}
                            shape={badgeUser.avatarShape}
                            size="md"
                          />
                          <div>
                            <div className="flex items-center gap-1.5 font-display text-sm font-bold">
                              <span>{badgeUser.displayName}</span>
                              <ClanBadge badgeId={selectedBadge} badgeTag={badgeTagInput} size="sm" />
                            </div>
                            <div className="text-xs text-purple-200/70">
                              {badgeTagInput || 'Tag kiritilmagan'}
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedBadge('');
                              setBadgeTagInput('');
                            }}
                            className={`flex flex-col items-center justify-center gap-1 rounded-xl border p-2.5 text-[11px] font-medium ${
                              !selectedBadge
                                ? 'border-purple-400 bg-purple-500/25 text-white'
                                : 'border-white/10 bg-white/[0.03] text-purple-200/70 hover:bg-white/[0.07]'
                            }`}
                          >
                            <X className="h-5 w-5" />
                            <span>Olib tashlash</span>
                          </button>
                          {CLAN_BADGES.map((b) => (
                            <button
                              key={b.id}
                              type="button"
                              onClick={() => {
                                setSelectedBadge(b.id);
                                if (!badgeTagInput) setBadgeTagInput(b.defaultTag);
                              }}
                              className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border p-2.5 text-[10.5px] font-medium transition-all ${
                                selectedBadge === b.id
                                  ? 'border-purple-400 bg-purple-500/25 text-white shadow-lg shadow-purple-700/30'
                                  : 'border-white/10 bg-white/[0.03] text-purple-200/75 hover:border-purple-500/40 hover:bg-purple-500/10'
                              }`}
                            >
                              <ClanBadge badgeId={b.id} size="md" />
                              <span className="max-w-full truncate">{b.label}</span>
                            </button>
                          ))}
                        </div>

                        <div className="mt-4">
                          <label className="mb-1 block text-xs font-medium text-purple-200/80">
                            Badge yozuvi (masalan: CEO, unlimited, moon, sasuke)
                          </label>
                          <input
                            type="text"
                            maxLength={16}
                            value={badgeTagInput}
                            onChange={(e) => setBadgeTagInput(e.target.value)}
                            placeholder="Tag..."
                            className="w-full rounded-xl border border-purple-500/25 bg-[#0A0615] px-3.5 py-2.5 font-mono text-sm text-white focus:border-purple-400 focus:outline-none"
                          />
                        </div>

                        <div className="mt-5 flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setBadgeUser(null)}
                            className="rounded-xl px-4 py-2 text-xs font-medium text-purple-200/80 hover:bg-white/5"
                          >
                            Bekor qilish
                          </button>
                          <button
                            type="button"
                            onClick={saveUserBadge}
                            className="btn-violet-glow rounded-xl px-5 py-2 text-xs font-semibold text-white"
                          >
                            Badge’ni saqlash
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : tab === 'content' ? (
                <div className="space-y-6">
                  <div>
                    <h3 className="mb-2.5 flex items-center gap-2 text-sm font-bold">
                      <ImageIcon className="h-4 w-4 text-purple-400" />
                      Faol Hikoyalar ({stories.length})
                    </h3>
                    {stories.length === 0 ? (
                      <p className="text-xs text-slate-400">Hozircha faol hikoya yo‘q.</p>
                    ) : (
                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                        {stories.map((s) => (
                          <div
                            key={s.id}
                            className="relative overflow-hidden rounded-xl border border-white/10 bg-[#0B0716]"
                          >
                            <div
                              className="flex h-28 items-center justify-center p-2 text-center text-[11px] font-semibold text-white"
                              style={s.mediaType === 'text' ? { background: s.bgGradient } : undefined}
                            >
                              {s.mediaType === 'image' ? (
                                <img src={s.mediaUrl} alt="" className="h-full w-full object-cover" />
                              ) : s.mediaType === 'video' ? (
                                <span className="text-xs text-purple-200">🎬 Video</span>
                              ) : (
                                <span className="line-clamp-3">{s.caption}</span>
                              )}
                            </div>
                            <div className="flex items-center justify-between px-2 py-1.5 text-[10.5px]">
                              <span className="truncate font-medium">@{s.authorUsername}</span>
                              <button
                                type="button"
                                onClick={() => handleDeleteStory(s.id)}
                                className="rounded p-1 text-rose-400 hover:bg-rose-500/20"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <h3 className="mb-2.5 flex items-center gap-2 text-sm font-bold">
                      <Sticker className="h-4 w-4 text-cyan-400" />
                      Stikerlar ({stickers.length})
                    </h3>
                    {stickers.length === 0 ? (
                      <p className="text-xs text-slate-400">Hozircha yuklangan stiker yo‘q.</p>
                    ) : (
                      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                        {stickers.map((st) => (
                          <div
                            key={st.id}
                            className="relative flex flex-col items-center rounded-xl border border-white/10 bg-[#0B0716] p-2"
                          >
                            <img src={st.url} alt={st.name} className="h-16 w-16 object-contain" />
                            <span className="mt-1 w-full truncate text-center text-[10px] text-slate-300">
                              {st.name}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleDeleteSticker(st.id)}
                              className="absolute top-1 right-1 rounded-full bg-black/75 p-1 text-rose-400 hover:bg-rose-600 hover:text-white"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : tab === 'servers' ? (
                <div className="space-y-2">
                  {servers.map((srv) => (
                    <div
                      key={srv.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/[0.06] dark:bg-[#0B0716]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <Avatar name={srv.name} src={srv.iconUrl} idForColor={srv.id} size="sm" rounded="xl" />
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold">{srv.name}</div>
                          <div className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                            {srv.memberIds.length} a’zo · {srv.kind === 'broadcast' ? 'Kanal' : 'Server'} · Kod: {srv.inviteCode}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteServer(srv.id)}
                        className="rounded-lg p-2 text-rose-500 hover:bg-rose-500/10"
                        title="O‘chirish"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : tab === 'messages' ? (
                <div className="space-y-2">
                  {recentMessages.map((m) => {
                    const author = userById(m.authorId);
                    return (
                      <div
                        key={m.id}
                        className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/[0.06] dark:bg-[#0B0716]"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-semibold">{author?.displayName || 'Foydalanuvchi'}</span>
                            <span className="text-slate-400">· {m.kind}</span>
                            <span className="font-mono text-slate-400 tabular-nums">{formatRelativeDay(m.createdAt)}</span>
                          </div>
                          <p className="mt-1 truncate text-xs text-slate-600 dark:text-slate-300">
                            {m.text || m.attachment?.name || m.poll?.question || '[Media xabar]'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteMessage(m.id)}
                          className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <form onSubmit={handleBroadcast} className="max-w-lg space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">
                      Qaysi kanalga yuborish
                    </label>
                    <select
                      value={broadcastChannelId}
                      onChange={(e) => setBroadcastChannelId(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm dark:border-white/10 dark:bg-[#0B0716]"
                    >
                      {channels
                        .filter((c) => c.type !== 'voice')
                        .map((c) => (
                          <option key={c.id} value={c.id}>
                            #{c.name} ({c.category})
                          </option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">
                      Rasmiy e’lon matni
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={broadcastText}
                      onChange={(e) => setBroadcastText(e.target.value)}
                      placeholder="Barcha foydalanuvchilar uchun muhim xabar..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-white/10 dark:bg-[#0B0716]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn-violet-glow inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
                  >
                    <Megaphone className="h-4 w-4" />
                    E’lonni yuborish va qadash
                  </button>
                </form>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
