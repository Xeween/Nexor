import { Hash, Radio, Search, Shield, User, Volume2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ChannelDoc, ServerDoc, UserProfile } from '../types';

interface CommandPaletteProps {
  servers: ServerDoc[];
  channels: ChannelDoc[];
  users: UserProfile[];
  isAdmin: boolean;
  onClose: () => void;
  onSelectChannel: (serverId: string, channelId: string) => void;
  onSelectUser: (user: UserProfile) => void;
  onOpenMyProfile: () => void;
  onOpenAdmin: () => void;
}

export function CommandPalette({
  servers,
  channels,
  users,
  isAdmin,
  onClose,
  onSelectChannel,
  onSelectUser,
  onOpenMyProfile,
  onOpenAdmin,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const matchedChannels = channels
    .filter((c) => !q || c.name.toLowerCase().includes(q) || c.topic.toLowerCase().includes(q))
    .slice(0, 8);

  const matchedUsers = users
    .filter((u) => !q || u.displayName.toLowerCase().includes(q) || u.username.toLowerCase().includes(q))
    .slice(0, 6);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-24 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#161920]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-white/[0.08]">
          <Search className="h-4.5 w-4.5 text-slate-400" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Kanal, foydalanuvchi yoki buyruq qidiring... (Ctrl+K)"
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
          />
        </div>

        <div className="chat-scroll max-h-80 overflow-y-auto p-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenMyProfile();
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-purple-600 hover:bg-purple-500/10 dark:text-purple-300"
          >
            <User className="h-4 w-4" />
            <span className="font-medium">Mening Steam profilim</span>
          </button>

          {isAdmin ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAdmin();
              }}
              className="mt-0.5 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-rose-600 hover:bg-rose-500/10 dark:text-rose-400"
            >
              <Shield className="h-4 w-4" />
              <span className="font-medium">Admin Panelni ochish</span>
            </button>
          ) : null}

          {matchedChannels.length > 0 ? (
            <div className="mt-2">
              <div className="px-3 pb-1 text-[11px] font-semibold text-slate-400">Kanallar</div>
              {matchedChannels.map((c) => {
                const srv = servers.find((s) => s.id === c.serverId);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      onSelectChannel(c.serverId, c.id);
                      onClose();
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                  >
                    <span className="flex items-center gap-2 truncate">
                      {c.type === 'voice' ? (
                        <Volume2 className="h-4 w-4 text-emerald-500" />
                      ) : c.type === 'announcement' ? (
                        <Radio className="h-4 w-4 text-[#2AABEE]" />
                      ) : (
                        <Hash className="h-4 w-4 text-slate-400" />
                      )}
                      <span className="font-medium">{c.name}</span>
                    </span>
                    <span className="truncate text-xs text-slate-400">{srv?.name}</span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {matchedUsers.length > 0 ? (
            <div className="mt-2">
              <div className="px-3 pb-1 text-[11px] font-semibold text-slate-400">Foydalanuvchilar</div>
              {matchedUsers.map((u) => (
                <button
                  key={u.uid}
                  type="button"
                  onClick={() => {
                    onSelectUser(u);
                    onClose();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                >
                  <User className="h-4 w-4 text-slate-400" />
                  <span className="font-medium">{u.displayName}</span>
                  <span className="text-xs text-slate-400">@{u.username}</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
