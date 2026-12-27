import {
  BadgeCheck,
  Check,
  Copy,
  Crown,
  ExternalLink,
  Gamepad2,
  MapPin,
  MessageCircle,
  Shield,
  Sparkles,
  X,
} from 'lucide-react';
import { useState } from 'react';
import {
  BANNER_PRESETS,
  PROFILE_FRAMES,
  PROFILE_THEMES,
  type ServerDoc,
  type UserProfile,
} from '../types';
import { formatJoinDate, formatLastSeen, getNameStyleClass, isGifAsset } from '../utils/formatting';
import { Avatar } from './Avatar';
import { ClanBadge } from './ClanBadge';
import { CustomBadgePill, RoleTitlePill } from './CustomBadges';

interface UserProfileCardProps {
  user: UserProfile;
  currentUserId: string;
  servers: ServerDoc[];
  onClose: () => void;
  onStartDm: (user: UserProfile) => void;
  onOpenSettings?: () => void;
  onOpenFullProfile?: (user: UserProfile) => void;
}

export function UserProfileCard({
  user,
  currentUserId,
  servers,
  onClose,
  onStartDm,
  onOpenSettings,
  onOpenFullProfile,
}: UserProfileCardProps) {
  const [copied, setCopied] = useState(false);
  const banner = BANNER_PRESETS.find((b) => b.id === user.bannerStyle) || BANNER_PRESETS[0];
  const bannerImg = user.bannerUrl || banner.image || '';
  const nameCls = getNameStyleClass(user.nameFont, user.nameEffect);
  const pTheme = PROFILE_THEMES.find((t) => t.id === user.profileTheme) || PROFILE_THEMES[0];
  const pFrame = PROFILE_FRAMES.find((f) => f.id === user.profileFrame) || PROFILE_FRAMES[0];

  const mutualServers = servers.filter(
    (s) => s.memberIds.includes(user.uid) && s.memberIds.includes(currentUserId),
  );
  const joinedStr = formatJoinDate(user.createdAt);
  const isOnline = user.status === 'online';
  const lastSeenStr = formatLastSeen(user.status, user.lastSeenAt);

  const isDarkTheme = pTheme.id !== 'clean';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-sm rounded-3xl shadow-2xl ${pTheme.cardClass} ${pFrame.className}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Banner */}
        <div className={`relative h-32 w-full overflow-hidden rounded-t-3xl ${banner.className}`}>
          {bannerImg ? (
            <img
              src={bannerImg}
              alt="Profil banneri"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15" />
          {isGifAsset(bannerImg) ? (
            <span className="absolute top-3 left-3 rounded bg-black/60 px-1.5 py-0.5 font-mono text-[10px] font-bold text-fuchsia-300 backdrop-blur-xs">
              GIF
            </span>
          ) : null}
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-xs transition-colors hover:bg-black/65"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Avatar & badges */}
        <div className="px-5 pb-5">
          <div className="relative -mt-11 mb-3 flex items-end justify-between">
            <div className={`relative rounded-full p-1.5 ${isDarkTheme ? 'bg-[#0F0B20]' : 'bg-white dark:bg-[#140E2A]'}`}>
              <Avatar
                name={user.displayName}
                src={user.photoURL}
                idForColor={user.uid}
                animatedPreset={user.animatedAvatar}
                decoration={user.avatarDecoration}
                shape={user.avatarShape}
                size="2xl"
                status={user.status}
              />
            </div>

            <div className="flex items-center gap-1.5 pb-1">
              {user.isAdmin ? (
                <span
                  title="Administrator"
                  className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-500/20 text-rose-400"
                >
                  <Shield className="h-4 w-4" />
                </span>
              ) : null}
              {user.isVerified ? (
                <span
                  title="Tasdiqlangan"
                  className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2AABEE]/20 text-[#38BDF8]"
                >
                  <BadgeCheck className="h-4 w-4" />
                </span>
              ) : null}
              {user.isPremium ? (
                <span
                  title="Teledisc Premium"
                  className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400"
                >
                  <Crown className="h-4 w-4" />
                </span>
              ) : null}
            </div>
          </div>

          <div className={`rounded-2xl p-4 ${pTheme.innerClass}`}>
            <h3 className={`flex flex-wrap items-center gap-1.5 text-xl font-bold leading-tight tracking-tight ${nameCls}`}>
              <span>{user.displayName}</span>
              <ClanBadge badgeId={user.clanBadge} badgeTag={user.badgeTag} size="sm" />
            </h3>
            {user.isCeo || user.customTitle ? (
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                {user.isCeo ? (
                  <RoleTitlePill title="Founder & CEO" isCeo size="xs" />
                ) : null}
                {user.customTitle && (!user.isCeo || user.customTitle !== 'Founder & CEO') ? (
                  <RoleTitlePill
                    title={user.customTitle}
                    accent={user.profileAccentColor || user.themeAccent}
                    size="xs"
                    onDark={isDarkTheme}
                  />
                ) : null}
              </div>
            ) : null}
            <div className={`mt-0.5 flex flex-wrap items-center gap-1.5 text-xs ${isDarkTheme ? 'text-white/65' : 'text-slate-500 dark:text-purple-200/70'}`}>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(`@${user.username}`).catch(() => {});
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1600);
                }}
                title="@username nusxalash"
                className="inline-flex items-center gap-1 rounded px-1 py-0.5 font-mono transition-colors hover:bg-white/10"
              >
                <span>@{user.username}</span>
                {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3 opacity-60" />}
              </button>
              {user.badgeTag ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-purple-300">{user.badgeTag}</span>
                </>
              ) : null}
              {user.pronouns ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{user.pronouns}</span>
                </>
              ) : null}
              {user.isPremium ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-medium text-amber-400">
                    <Sparkles className="h-3 w-3" /> Premium
                  </span>
                </>
              ) : null}
            </div>

            {/* Online / last seen indicator */}
            <div className={`mt-2 flex items-center gap-1.5 text-xs font-medium ${isOnline ? 'text-emerald-400' : isDarkTheme ? 'text-white/60' : 'text-slate-500 dark:text-purple-200/60'}`}>
              <span className={`h-2 w-2 rounded-full ${isOnline ? 'bg-emerald-400 shadow-[0_0_8px_#34D399]' : 'bg-slate-400'}`} />
              <span>{lastSeenStr}</span>
            </div>

            {user.customStatus || user.statusEmoji ? (
              <p className={`mt-2 flex items-center gap-1.5 text-xs font-medium ${isDarkTheme ? 'text-white/90' : 'text-slate-700 dark:text-slate-200'}`}>
                {user.statusEmoji ? <span className="text-sm">{user.statusEmoji}</span> : null}
                <span>{user.customStatus}</span>
              </p>
            ) : null}

            {(user.location || user.favoriteActivity) ? (
              <div className={`mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] ${isDarkTheme ? 'text-white/70' : 'text-slate-500 dark:text-purple-200/70'}`}>
                {user.location ? (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-fuchsia-400" /> {user.location}
                  </span>
                ) : null}
                {user.favoriteActivity ? (
                  <span className="inline-flex items-center gap-1">
                    <Gamepad2 className="h-3 w-3 text-cyan-400" /> {user.favoriteActivity}
                  </span>
                ) : null}
              </div>
            ) : null}

            {user.profileTags && user.profileTags.length > 0 ? (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {user.profileTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-purple-500/25 bg-purple-500/15 px-2 py-0.5 text-[10.5px] font-semibold text-purple-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            ) : null}

            {user.customBadges && user.customBadges.length > 0 ? (
              <div className="mt-3">
                <div className={`mb-1.5 text-[10.5px] font-semibold tracking-wide uppercase ${isDarkTheme ? 'text-white/55' : 'text-slate-400'}`}>
                  Yutuq badgelari
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {user.customBadges.map((b) => (
                    <CustomBadgePill key={b.id} badge={b} size="xs" onDark={isDarkTheme} />
                  ))}
                </div>
              </div>
            ) : null}

            <div className={`my-3 h-px ${isDarkTheme ? 'bg-white/10' : 'bg-slate-200 dark:bg-white/[0.07]'}`} />

            {user.bio ? (
              <div className="mb-3">
                <div className={`text-[11px] font-semibold tracking-wide ${isDarkTheme ? 'text-white/55' : 'text-slate-400'}`}>
                  Haqida
                </div>
                <p className={`mt-1 text-xs leading-relaxed ${isDarkTheme ? 'text-white/85' : 'text-slate-700 dark:text-slate-300'}`}>
                  {user.bio}
                </p>
              </div>
            ) : null}

            <div className={`flex items-center justify-between text-xs ${isDarkTheme ? 'text-white/65' : 'text-slate-500 dark:text-slate-400'}`}>
              <span>Qo‘shilgan sana</span>
              <span className="font-mono tabular-nums">{joinedStr}</span>
            </div>

            {mutualServers.length > 0 && user.uid !== currentUserId ? (
              <div className={`mt-2 flex items-center justify-between text-xs ${isDarkTheme ? 'text-white/65' : 'text-slate-500 dark:text-slate-400'}`}>
                <span>Umumiy serverlar</span>
                <span className="font-mono tabular-nums">{mutualServers.length}</span>
              </div>
            ) : null}
          </div>

          <div className="mt-4 flex flex-col gap-2">
            {onOpenFullProfile ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFullProfile(user);
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-purple-500/30 bg-purple-500/15 px-4 py-2 text-xs font-semibold text-purple-200 transition-colors hover:bg-purple-500/25"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                To‘liq Steam profilni ochish
              </button>
            ) : null}

            {user.uid === currentUserId && onOpenSettings ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSettings();
                }}
                className="btn-violet-glow w-full rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              >
                Profilni bezash
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartDm(user);
                }}
                className="btn-violet-glow inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              >
                <MessageCircle className="h-4 w-4" />
                Xabar yozish
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
