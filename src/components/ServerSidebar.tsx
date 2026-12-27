import {
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Hash,
  Headphones,
  HeadphoneOff,
  Mic,
  MicOff,
  PhoneOff,
  Plus,
  Radio,
  Trash2,
  UserPlus,
  Volume2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ChannelDoc, ServerDoc, UserProfile, VoiceParticipant } from '../types';
import { Avatar } from './Avatar';
import { UserFooter } from './HomeSidebar';

interface ServerSidebarProps {
  server: ServerDoc;
  channels: ChannelDoc[];
  activeChannelId: string | null;
  currentUser: UserProfile;
  canManage: boolean;
  isMember: boolean;
  joinedVoice: {
    serverId: string;
    channelId: string;
    channelName: string;
    muted: boolean;
    deafened: boolean;
  } | null;
  voiceParticipantsByChannel: Record<string, VoiceParticipant[]>;
  onSelectChannel: (channelId: string) => void;
  onJoinServer: () => void;
  onOpenCreateChannel: () => void;
  onDeleteServer: () => void;
  onDeleteChannel: (channelId: string) => void;
  onToggleMute: () => void;
  onToggleDeafen: () => void;
  onLeaveVoice: () => void;
  onOpenSettings: () => void;
  onInspectMe: () => void;
}

export function ServerSidebar({
  server,
  channels,
  activeChannelId,
  currentUser,
  canManage,
  isMember,
  joinedVoice,
  voiceParticipantsByChannel,
  onSelectChannel,
  onJoinServer,
  onOpenCreateChannel,
  onDeleteServer,
  onDeleteChannel,
  onToggleMute,
  onToggleDeafen,
  onLeaveVoice,
  onOpenSettings,
  onInspectMe,
}: ServerSidebarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const grouped = useMemo(() => {
    const map = new Map<string, ChannelDoc[]>();
    const sorted = [...channels].sort((a, b) => a.position - b.position);
    for (const ch of sorted) {
      const cat = ch.category || 'Kanallar';
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat)!.push(ch);
    }
    return Array.from(map.entries());
  }, [channels]);

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(server.inviteCode);
      setCopiedInvite(true);
      setTimeout(() => setCopiedInvite(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="flex h-full w-full flex-col border-r border-slate-200/80 bg-[#F4F6F9] sm:w-[268px] sm:shrink-0 dark:border-purple-500/15 dark:bg-[#100B21]">
      <div className="relative border-b border-slate-200/70 dark:border-purple-500/15">
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          className="flex h-14 w-full items-center justify-between gap-2 px-4 text-left transition-colors hover:bg-black/5 dark:hover:bg-white/[0.03]"
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              {server.kind === 'broadcast' ? (
                <Radio className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
              ) : null}
              <span className="truncate font-display text-sm font-bold text-slate-900 dark:text-white">
                {server.name}
              </span>
            </div>
            <div className="truncate text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
              {server.memberIds.length} a’zo · {server.kind === 'broadcast' ? 'Kanal' : 'Server'}
            </div>
          </div>
          <ChevronDown className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
        </button>

        {menuOpen ? (
          <div className="absolute top-[52px] right-2 left-2 z-30 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-purple-500/25 dark:bg-[#181130]">
            <button
              type="button"
              onClick={handleCopyInvite}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <span>Taklif kodi: <span className="font-mono">{server.inviteCode}</span></span>
              {copiedInvite ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5 text-slate-400" />}
            </button>
            {canManage ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenCreateChannel();
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[var(--accent)] hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Yangi xona qo‘shish
                </button>
                <div className="my-1 h-px bg-slate-200 dark:bg-white/10" />
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onDeleteServer();
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-500/10 dark:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Serverni o‘chirish
                </button>
              </>
            ) : null}
          </div>
        ) : null}
      </div>

      {!isMember ? (
        <div className="border-b border-slate-200/70 px-3 py-2.5 dark:border-white/[0.06]">
          <button
            type="button"
            onClick={onJoinServer}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-white hover:opacity-90"
          >
            <UserPlus className="h-3.5 w-3.5" />
            {server.kind === 'broadcast' ? 'Obuna bo‘lish' : 'Serverga qo‘shilish'}
          </button>
        </div>
      ) : null}

      <div className="chat-scroll flex-1 space-y-4 overflow-y-auto px-2 py-3">
        {grouped.map(([category, items]) => {
          const isCollapsed = Boolean(collapsed[category]);
          return (
            <div key={category}>
              <div className="mb-1 flex items-center justify-between px-1.5">
                <button
                  type="button"
                  onClick={() => setCollapsed((prev) => ({ ...prev, [category]: !prev[category] }))}
                  className="flex items-center gap-1 text-[11px] font-semibold tracking-wide text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                >
                  {isCollapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                  <span>{category}</span>
                </button>
                {canManage ? (
                  <button
                    type="button"
                    onClick={onOpenCreateChannel}
                    className="rounded p-0.5 text-slate-500 hover:bg-black/5 dark:hover:bg-white/10"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>

              {!isCollapsed ? (
                <div className="space-y-0.5">
                  {items.map((ch) => {
                    const active = activeChannelId === ch.id;
                    const participants = ch.type === 'voice' ? voiceParticipantsByChannel[ch.id] || [] : [];
                    return (
                      <div key={ch.id}>
                        <div className="group flex items-center">
                          <button
                            type="button"
                            onClick={() => onSelectChannel(ch.id)}
                            className={`flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors ${
                              active
                                ? 'bg-[var(--accent)]/15 font-semibold text-[#0F172A] dark:bg-[#231747] dark:text-white dark:ring-1 dark:ring-purple-500/25'
                                : 'font-medium text-slate-600 hover:bg-black/5 dark:text-purple-200/70 dark:hover:bg-purple-500/10'
                            }`}
                          >
                            {ch.type === 'announcement' ? (
                              <Radio className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                            ) : ch.type === 'voice' ? (
                              <Volume2 className="h-4 w-4 shrink-0 text-emerald-500" />
                            ) : (
                              <Hash className="h-4 w-4 shrink-0 text-slate-400" />
                            )}
                            <span className="truncate">{ch.name}</span>
                            {ch.type === 'voice' && participants.length > 0 ? (
                              <span className="ml-auto font-mono text-[11px] text-emerald-500 tabular-nums">
                                {participants.length}
                              </span>
                            ) : null}
                          </button>
                          {canManage && channels.length > 1 ? (
                            <button
                              type="button"
                              onClick={() => onDeleteChannel(ch.id)}
                              className="mr-1 hidden rounded p-1 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500 group-hover:flex"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          ) : null}
                        </div>

                        {ch.type === 'voice' && participants.length > 0 ? (
                          <div className="mt-0.5 ml-6 space-y-1 pb-1">
                            {participants.map((p) => (
                              <div key={p.uid} className="flex items-center justify-between gap-2 px-2 py-1 text-xs text-slate-600 dark:text-slate-300">
                                <div className="flex min-w-0 items-center gap-2">
                                  <Avatar
                                    name={p.displayName}
                                    src={p.photoURL}
                                    animatedPreset={p.animatedAvatar}
                                    decoration={p.avatarDecoration}
                                    size="xs"
                                  />
                                  <span className="truncate">{p.displayName}</span>
                                </div>
                                {p.muted ? <MicOff className="h-3 w-3 shrink-0 text-rose-400" /> : null}
                              </div>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {joinedVoice ? (
        <div className="border-t border-slate-200/70 bg-emerald-500/10 px-3 py-2.5 dark:border-white/[0.06]">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Ovozli xonada</div>
              <div className="truncate text-[11px] text-slate-600 dark:text-slate-300">{joinedVoice.channelName}</div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onToggleMute}
                className={`flex h-7 w-7 items-center justify-center rounded-lg ${joinedVoice.muted ? 'bg-rose-500/20 text-rose-500' : 'hover:bg-black/5 dark:hover:bg-white/10'}`}
              >
                {joinedVoice.muted ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={onToggleDeafen}
                className={`flex h-7 w-7 items-center justify-center rounded-lg ${joinedVoice.deafened ? 'bg-rose-500/20 text-rose-500' : 'hover:bg-black/5 dark:hover:bg-white/10'}`}
              >
                {joinedVoice.deafened ? <HeadphoneOff className="h-3.5 w-3.5" /> : <Headphones className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={onLeaveVoice}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-rose-500 hover:bg-rose-500/15"
              >
                <PhoneOff className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <UserFooter profile={currentUser} onOpenSettings={onOpenSettings} onInspect={onInspectMe} />
    </div>
  );
}
