import {
  BadgeCheck,
  Bookmark,
  Crown,
  LayoutGrid,
  Plus,
  Radio,
  Search,
  Settings,
  UserPlus,
  Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { type DmThread, type HomeFolder, type ServerDoc, type UserProfile } from '../types';
import { formatLastSeen, formatRelativeDay, getNameStyleClass } from '../utils/formatting';
import { Avatar } from './Avatar';
import { ClanBadge } from './ClanBadge';

interface HomeSidebarProps {
  currentUser: UserProfile;
  dmThreads: DmThread[];
  servers: ServerDoc[];
  users: UserProfile[];
  activeDmThreadId: string | null;
  onSelectHub: () => void;
  onSelectSaved: () => void;
  onSelectDmThread: (threadId: string) => void;
  onStartDmWithUser: (user: UserProfile) => void;
  onSelectServer: (serverId: string) => void;
  onOpenNewDm: () => void;
  onOpenCreateServer: () => void;
  onOpenSettings: () => void;
  onInspectUser: (user: UserProfile) => void;
}

const FOLDERS: { id: HomeFolder; label: string }[] = [
  { id: 'all', label: 'Barchasi' },
  { id: 'dm', label: 'Shaxsiy' },
  { id: 'broadcast', label: 'Kanallar' },
  { id: 'saved', label: 'Saqlangan' },
];

export function HomeSidebar({
  currentUser,
  dmThreads,
  servers,
  users,
  activeDmThreadId,
  onSelectHub,
  onSelectSaved,
  onSelectDmThread,
  onStartDmWithUser,
  onSelectServer,
  onOpenNewDm,
  onOpenCreateServer,
  onOpenSettings,
  onInspectUser,
}: HomeSidebarProps) {
  const [folder, setFolder] = useState<HomeFolder>('all');
  const [search, setSearch] = useState('');
  const q = search.trim().toLowerCase();

  const userMap = useMemo(() => new Map(users.map((u) => [u.uid, u])), [users]);
  const savedThread = useMemo(() => dmThreads.find((t) => t.type === 'saved') || null, [dmThreads]);

  const directThreads = useMemo(
    () =>
      dmThreads
        .filter((t) => t.type === 'dm')
        .filter((t) => {
          if (!q) return true;
          const otherId = t.participantIds.find((id) => id !== currentUser.uid) || '';
          const other = userMap.get(otherId);
          return (
            (other?.displayName || '').toLowerCase().includes(q) ||
            (other?.username || '').toLowerCase().includes(q) ||
            t.lastMessageText.toLowerCase().includes(q)
          );
        }),
    [dmThreads, currentUser.uid, userMap, q],
  );

  const broadcastServers = useMemo(
    () =>
      servers
        .filter((s) => s.kind === 'broadcast')
        .filter((s) => !q || s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q)),
    [servers, q],
  );

  const communityServers = useMemo(
    () => servers.filter((s) => s.kind === 'server').filter((s) => !q || s.name.toLowerCase().includes(q)),
    [servers, q],
  );

  const suggestedUsers = useMemo(() => {
    const existing = new Set<string>([currentUser.uid]);
    dmThreads.filter((t) => t.type === 'dm').forEach((t) => t.participantIds.forEach((id) => existing.add(id)));
    return users
      .filter((u) => !existing.has(u.uid))
      .filter((u) => !q || u.displayName.toLowerCase().includes(q) || u.username.toLowerCase().includes(q))
      .slice(0, 12);
  }, [users, dmThreads, currentUser.uid, q]);

  const showSaved = folder === 'all' || folder === 'saved';
  const showDms = folder === 'all' || folder === 'dm';
  const showBroadcasts = folder === 'all' || folder === 'broadcast';

  return (
    <div className="flex h-full w-full flex-col border-r border-slate-200/80 bg-[#F4F6F9] sm:w-[292px] sm:shrink-0 dark:border-purple-500/15 dark:bg-[#100B21]">
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200/70 px-4 dark:border-purple-500/15">
        <h1 className="font-display text-base font-extrabold tracking-tight text-[#0F172A] dark:text-white">
          Teledisc
        </h1>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onOpenNewDm}
            title="Yangi shaxsiy chat"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 hover:bg-black/5 dark:text-slate-400 dark:hover:bg-white/10"
          >
            <UserPlus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onOpenCreateServer}
            title="Server yoki kanal yaratish"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 hover:bg-black/5 dark:text-slate-400 dark:hover:bg-white/10"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="px-3 pt-3 pb-2">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Chat, kanal yoki foydalanuvchi..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--accent)] focus:outline-none dark:border-purple-500/20 dark:bg-[#090612] dark:text-purple-50"
          />
        </div>
      </div>

      <div className="flex items-center gap-1 border-b border-slate-200/70 px-3 pb-2 dark:border-purple-500/15">
        {FOLDERS.map((tab) => {
          const active = folder === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFolder(tab.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                active
                  ? 'bg-[var(--accent)]/15 text-[var(--accent)]'
                  : 'text-slate-600 hover:bg-black/5 dark:text-slate-400 dark:hover:bg-white/5'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="chat-scroll flex-1 space-y-1 overflow-y-auto px-2 py-2">
        <button
          type="button"
          onClick={onSelectHub}
          className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors ${
            activeDmThreadId === null
              ? 'bg-[var(--accent)]/15 text-[#0F172A] dark:bg-[#231747] dark:text-white dark:ring-1 dark:ring-purple-500/30'
              : 'hover:bg-black/5 dark:hover:bg-purple-500/10'
          }`}
        >
          <div className="btn-violet-glow flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white">
            <LayoutGrid className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold">Bosh sahifa</div>
            <p className="truncate text-xs text-slate-500 dark:text-purple-200/60">
              Statistika, serverlar va Premium
            </p>
          </div>
        </button>

        {showSaved ? (
          <button
            type="button"
            onClick={onSelectSaved}
            className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors ${
              activeDmThreadId === `saved_${currentUser.uid}`
                ? 'bg-[var(--accent)]/15 text-[#0F172A] dark:bg-[#231747] dark:text-white dark:ring-1 dark:ring-purple-500/30'
                : 'hover:bg-black/5 dark:hover:bg-purple-500/10'
            }`}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-white">
              <Bookmark className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="truncate text-sm font-semibold">Saqlangan xabarlar</span>
                <span className="shrink-0 font-mono text-[11px] text-slate-400 tabular-nums">
                  {formatRelativeDay(savedThread?.lastMessageAt)}
                </span>
              </div>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {savedThread?.lastMessageText || 'Fayllar, golosovoy va qaydlar'}
              </p>
            </div>
          </button>
        ) : null}

        {showDms && directThreads.length > 0 ? (
          <div className="pt-2">
            <div className="px-2.5 pb-1 text-[11px] font-medium tracking-wide text-slate-500 dark:text-slate-400">
              Shaxsiy yozishmalar
            </div>
            {directThreads.map((thread) => {
              const otherId = thread.participantIds.find((id) => id !== currentUser.uid) || '';
              const other = userMap.get(otherId);
              const active = activeDmThreadId === thread.id;
              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => onSelectDmThread(thread.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors ${
                    active
                      ? 'bg-[var(--accent)]/15 text-[#0F172A] dark:bg-[#231747] dark:text-white dark:ring-1 dark:ring-purple-500/30'
                      : 'hover:bg-black/5 dark:hover:bg-purple-500/10'
                  }`}
                >
                  <Avatar
                    name={other?.displayName || 'Foydalanuvchi'}
                    src={other?.photoURL}
                    animatedPreset={other?.animatedAvatar}
                    decoration={other?.avatarDecoration}
                    shape={other?.avatarShape}
                    size="md"
                    status={other?.status}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-1 text-sm font-semibold">
                        <span className="truncate">{other?.displayName || 'Foydalanuvchi'}</span>
                        {other?.clanBadge ? <ClanBadge badgeId={other.clanBadge} size="xs" /> : null}
                        {other?.isVerified ? <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#A78BFA]" /> : null}
                        {other?.isPremium ? <Crown className="h-3 w-3 shrink-0 text-amber-500" /> : null}
                      </span>
                      <span className="shrink-0 font-mono text-[11px] text-slate-400 tabular-nums">
                        {formatRelativeDay(thread.lastMessageAt)}
                      </span>
                    </div>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {thread.lastMessageText || 'Yozishmani boshlang'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        ) : null}

        {showBroadcasts && broadcastServers.length > 0 ? (
          <div className="pt-2">
            <div className="px-2.5 pb-1 text-[11px] font-medium tracking-wide text-slate-500 dark:text-slate-400">
              Translyatsiya kanallari
            </div>
            {broadcastServers.map((srv) => (
              <button
                key={srv.id}
                type="button"
                onClick={() => onSelectServer(srv.id)}
                className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-black/5 dark:hover:bg-white/[0.04]"
              >
                <Avatar name={srv.name} src={srv.iconUrl} idForColor={srv.id} size="md" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-1.5 text-sm font-semibold">
                      <Radio className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                      <span className="truncate">{srv.name}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-slate-400 tabular-nums">
                      {srv.memberIds.length}
                    </span>
                  </div>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">{srv.description}</p>
                </div>
              </button>
            ))}
          </div>
        ) : null}

        {folder === 'all' && communityServers.length > 0 ? (
          <div className="pt-2">
            <div className="px-2.5 pb-1 text-[11px] font-medium tracking-wide text-slate-500 dark:text-slate-400">
              Ochiq serverlar
            </div>
            {communityServers.map((srv) => (
              <button
                key={srv.id}
                type="button"
                onClick={() => onSelectServer(srv.id)}
                className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-black/5 dark:hover:bg-white/[0.04]"
              >
                <Avatar name={srv.name} src={srv.iconUrl} idForColor={srv.id} size="md" rounded="xl" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold">{srv.name}</span>
                    <span className="flex shrink-0 items-center gap-1 font-mono text-[11px] text-slate-400 tabular-nums">
                      <Users className="h-3 w-3" />
                      {srv.memberIds.length}
                    </span>
                  </div>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">{srv.description}</p>
                </div>
              </button>
            ))}
          </div>
        ) : null}

        {(folder === 'all' || folder === 'dm') && suggestedUsers.length > 0 ? (
          <div className="pt-2">
            <div className="px-2.5 pb-1 text-[11px] font-medium tracking-wide text-slate-500 dark:text-slate-400">
              Foydalanuvchilar
            </div>
            {suggestedUsers.map((u) => (
              <button
                key={u.uid}
                type="button"
                onClick={() => onStartDmWithUser(u)}
                className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-black/5 dark:hover:bg-white/[0.04]"
              >
                <Avatar
                  name={u.displayName}
                  src={u.photoURL}
                  animatedPreset={u.animatedAvatar}
                  decoration={u.avatarDecoration}
                  size="sm"
                  status={u.status}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1 truncate text-sm font-medium">
                    <span className="truncate">{u.displayName}</span>
                    {u.clanBadge ? <ClanBadge badgeId={u.clanBadge} size="xs" /> : null}
                    {u.isVerified ? <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#A78BFA]" /> : null}
                  </div>
                  <div className={`truncate text-xs ${u.status === 'online' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}`}>
                    {u.customStatus || formatLastSeen(u.status, u.lastSeenAt)}
                  </div>
                </div>
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <UserFooter profile={currentUser} onOpenSettings={onOpenSettings} onInspect={() => onInspectUser(currentUser)} />
    </div>
  );
}

export function UserFooter({
  profile,
  onOpenSettings,
  onInspect,
}: {
  profile: UserProfile;
  onOpenSettings: () => void;
  onInspect: () => void;
}) {
  const nameStyle = getNameStyleClass(profile.nameFont, profile.nameEffect);
  const hasEffect = Boolean(profile.nameEffect && profile.nameEffect !== 'solid');
  return (
    <div className="flex h-15 shrink-0 items-center justify-between gap-2 border-t border-slate-200/70 bg-slate-200/45 px-3 dark:border-purple-500/15 dark:bg-[#0C0818]">
      <button
        type="button"
        onClick={onInspect}
        className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg py-1 pr-2 text-left transition-colors hover:bg-black/5 dark:hover:bg-purple-500/10"
      >
        <Avatar
          name={profile.displayName}
          src={profile.photoURL}
          animatedPreset={profile.animatedAvatar}
          decoration={profile.avatarDecoration}
          shape={profile.avatarShape}
          size="sm"
          status={profile.status}
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <span className={`truncate text-xs font-bold leading-tight ${nameStyle} ${hasEffect ? '' : 'text-slate-900 dark:text-white'}`}>
              {profile.displayName}
            </span>
            {profile.clanBadge ? <ClanBadge badgeId={profile.clanBadge} size="xs" /> : null}
          </div>
          <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
            {profile.statusEmoji ? `${profile.statusEmoji} ` : ''}
            {profile.customStatus || `@${profile.username}`}
          </div>
        </div>
      </button>
      <button
        type="button"
        onClick={onOpenSettings}
        title="Profil va Premium bezaklari"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-black/5 dark:text-slate-400 dark:hover:bg-white/10"
      >
        <Settings className="h-4 w-4" />
      </button>
    </div>
  );
}
