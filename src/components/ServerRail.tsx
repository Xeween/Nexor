import { MessageSquare, Moon, Plus, Radio, Search, Shield, Sun, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ServerDoc } from '../types';
import { getInitials } from '../utils/formatting';

interface ServerRailProps {
  servers: ServerDoc[];
  activeMode: 'home' | 'server' | 'profile';
  activeServerId: string | null;
  darkMode: boolean;
  isAdmin: boolean;
  onToggleTheme: () => void;
  onSelectHome: () => void;
  onSelectServer: (serverId: string) => void;
  onOpenCreateServer: () => void;
  onOpenAdmin: () => void;
  onOpenMyProfile: () => void;
  onOpenCommandPalette: () => void;
}

function ServerIconButton({
  server,
  active,
  onClick,
}: {
  server: ServerDoc;
  active: boolean;
  onClick: () => void;
}) {
  const [imgErr, setImgErr] = useState(false);

  useEffect(() => {
    setImgErr(false);
  }, [server.iconUrl]);

  return (
    <button
      type="button"
      onClick={onClick}
      title={server.name}
      className="group relative flex h-11 w-11 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
    >
      <span
        className={`absolute -left-3 w-1 rounded-r-full bg-[var(--accent)] transition-all duration-150 ${
          active ? 'h-7 opacity-100' : 'h-3 opacity-0 group-hover:opacity-60'
        }`}
      />
      <div
        style={{ backgroundColor: server.iconUrl && !imgErr ? undefined : server.iconColor || '#8B5CF6' }}
        className={`flex h-11 w-11 items-center justify-center overflow-hidden font-display text-sm font-bold text-white transition-all duration-150 ${
          active ? 'rounded-xl ring-2 ring-[var(--accent)]/75' : 'rounded-2xl group-hover:rounded-xl'
        }`}
      >
        {server.iconUrl && !imgErr ? (
          <img
            src={server.iconUrl}
            alt={server.name}
            referrerPolicy="no-referrer"
            onError={() => setImgErr(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          getInitials(server.name)
        )}
      </div>
      {server.kind === 'broadcast' ? (
        <span
          title="Translyatsiya kanali"
          className="absolute -right-0.5 -bottom-0.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#E8ECF1] bg-[var(--accent)] text-white dark:border-[#090612]"
        >
          <Radio className="h-2.5 w-2.5" />
        </span>
      ) : null}
    </button>
  );
}

export function ServerRail({
  servers,
  activeMode,
  activeServerId,
  darkMode,
  isAdmin,
  onToggleTheme,
  onSelectHome,
  onSelectServer,
  onOpenCreateServer,
  onOpenAdmin,
  onOpenMyProfile,
  onOpenCommandPalette,
}: ServerRailProps) {
  return (
    <aside
      aria-label="Serverlar paneli"
      className="flex h-full w-[76px] shrink-0 flex-col items-center gap-2 border-r border-slate-200/80 bg-[#E8ECF1] py-2.5 dark:border-purple-500/15 dark:bg-[#090612]"
    >
      <button
        type="button"
        onClick={onSelectHome}
        title="Bosh sahifa — Statistika va chatlar"
        className="group relative flex w-full flex-col items-center gap-0.5 py-0.5"
      >
        <span
          className={`absolute top-2 left-0 w-1 rounded-r-full bg-[var(--accent)] transition-all duration-150 ${
            activeMode === 'home' ? 'h-7 opacity-100' : 'h-3 opacity-0 group-hover:opacity-60'
          }`}
        />
        <div
          className={`flex h-10 w-10 items-center justify-center transition-all duration-150 ${
            activeMode === 'home'
              ? 'btn-violet-glow rounded-xl text-white'
              : 'rounded-2xl bg-white text-slate-700 hover:rounded-xl hover:bg-[var(--accent)] hover:text-white dark:bg-[#181130] dark:text-purple-100'
          }`}
        >
          <MessageSquare className="h-5 w-5" />
        </div>
        <span className="text-[10px] font-semibold tracking-tight text-slate-600 dark:text-purple-200/80">
          Asosiy
        </span>
      </button>

      <div className="h-px w-9 bg-slate-300/80 dark:bg-white/10" />

      <div className="chat-scroll flex flex-1 flex-col items-center gap-2.5 overflow-y-auto px-2 py-0.5">
        {servers.map((srv) => (
          <ServerIconButton
            key={srv.id}
            server={srv}
            active={activeMode === 'server' && activeServerId === srv.id}
            onClick={() => onSelectServer(srv.id)}
          />
        ))}

        <button
          type="button"
          onClick={onOpenCreateServer}
          title="Yangi server yoki kanal yaratish"
          className="group flex flex-col items-center gap-0.5"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-dashed border-slate-400/70 text-slate-600 transition-all duration-150 group-hover:rounded-xl group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)]/10 group-hover:text-[var(--accent)] dark:border-white/20 dark:text-slate-400">
            <Plus className="h-5 w-5" />
          </span>
          <span className="text-[9.5px] font-medium text-slate-500 group-hover:text-[var(--accent)] dark:text-slate-400">
            Yangi
          </span>
        </button>
      </div>

      <div className="h-px w-9 bg-slate-300/80 dark:bg-white/10" />

      <button
        type="button"
        onClick={onOpenCommandPalette}
        title="Tezkor qidiruv (Ctrl+K)"
        className="flex w-full flex-col items-center gap-0.5 rounded-xl py-1 text-slate-600 transition-colors hover:bg-black/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
      >
        <Search className="h-4 w-4" />
        <span className="text-[9.5px] font-medium">Qidiruv</span>
      </button>

      <button
        type="button"
        onClick={onOpenMyProfile}
        title="Mening Steam profilim"
        className={`flex w-full flex-col items-center gap-0.5 rounded-xl py-1 transition-colors ${
          activeMode === 'profile'
            ? 'btn-violet-glow text-white'
            : 'text-slate-600 hover:bg-black/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white'
        }`}
      >
        <User className="h-4 w-4" />
        <span className="text-[9.5px] font-medium">Profil</span>
      </button>

      {isAdmin ? (
        <button
          type="button"
          onClick={onOpenAdmin}
          title="Admin Panel Pro"
          className="flex w-full flex-col items-center gap-0.5 rounded-xl bg-rose-500/15 py-1 text-rose-500 transition-colors hover:bg-rose-500/25"
        >
          <Shield className="h-4 w-4" />
          <span className="text-[9.5px] font-semibold">Admin</span>
        </button>
      ) : null}

      <button
        type="button"
        onClick={onToggleTheme}
        title={darkMode ? 'Yorug‘ rejim' : 'Tungi rejim'}
        className="flex w-full flex-col items-center gap-0.5 rounded-xl py-1 text-slate-600 transition-colors hover:bg-black/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
      >
        {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        <span className="text-[9.5px] font-medium">Mavzu</span>
      </button>
    </aside>
  );
}
