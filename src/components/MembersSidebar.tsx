import { BadgeCheck, Crown, Shield } from 'lucide-react';
import { type UserProfile } from '../types';
import { formatLastSeen, getNameStyleClass } from '../utils/formatting';
import { Avatar } from './Avatar';
import { ClanBadge } from './ClanBadge';

interface MembersSidebarProps {
  members: UserProfile[];
  ownerId: string;
  onInspectUser: (user: UserProfile) => void;
}

export function MembersSidebar({
  members,
  ownerId,
  onInspectUser,
}: MembersSidebarProps) {
  const admins = members.filter((m) => m.uid === ownerId || m.isAdmin);
  const regulars = members.filter((m) => m.uid !== ownerId && !m.isAdmin);

  const renderRow = (u: UserProfile) => {
    const nameStyle = getNameStyleClass(u.nameFont, u.nameEffect);
    const hasEffect = Boolean(u.nameEffect && u.nameEffect !== 'solid');
    return (
      <button
        key={u.uid}
        type="button"
        onClick={() => onInspectUser(u)}
        className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-black/5 dark:hover:bg-white/[0.05]"
      >
        <Avatar
          name={u.displayName}
          src={u.photoURL}
          animatedPreset={u.animatedAvatar}
          decoration={u.avatarDecoration}
          shape={u.avatarShape}
          size="sm"
          status={u.status}
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <span className={`truncate text-sm font-semibold leading-tight ${nameStyle} ${hasEffect ? '' : 'text-slate-800 dark:text-slate-100'}`}>
              {u.displayName}
            </span>
            {u.clanBadge ? <ClanBadge badgeId={u.clanBadge} size="xs" /> : null}
            {u.isAdmin ? <Shield className="h-3 w-3 shrink-0 text-rose-500" /> : null}
            {u.isVerified ? <BadgeCheck className="h-3 w-3 shrink-0 text-[#A78BFA]" /> : null}
            {u.isPremium ? <Crown className="h-3 w-3 shrink-0 text-amber-500" /> : null}
          </div>
          <div className={`truncate text-[11px] ${!u.customStatus && u.status === 'online' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}`}>
            {u.statusEmoji ? `${u.statusEmoji} ` : ''}
            {u.customStatus || formatLastSeen(u.status, u.lastSeenAt)}
          </div>
        </div>
      </button>
    );
  };

  return (
    <aside className="hidden h-full w-60 shrink-0 flex-col border-l border-slate-200/80 bg-[#F4F6F9] xl:flex dark:border-purple-500/15 dark:bg-[#100B21]">
      <div className="flex h-14 shrink-0 items-center border-b border-slate-200/70 px-4 dark:border-purple-500/15">
        <h2 className="text-xs font-semibold tracking-wide text-slate-600 dark:text-slate-300">
          A’zolar · <span className="font-mono tabular-nums">{members.length}</span>
        </h2>
      </div>
      <div className="chat-scroll flex-1 space-y-4 overflow-y-auto px-2.5 py-3">
        {admins.length > 0 ? (
          <div className="space-y-0.5">
            <div className="px-2 pb-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Boshqaruv · <span className="font-mono tabular-nums">{admins.length}</span>
            </div>
            {admins.map(renderRow)}
          </div>
        ) : null}

        {regulars.length > 0 ? (
          <div className="space-y-0.5">
            <div className="px-2 pb-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Ishtirokchilar · <span className="font-mono tabular-nums">{regulars.length}</span>
            </div>
            {regulars.map(renderRow)}
          </div>
        ) : null}
      </div>
    </aside>
  );
}
