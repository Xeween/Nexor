import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api, getAuthToken, setAuthToken, setUnauthorizedHandler } from './api';
import { AdminPanel } from './components/AdminPanel';
import { AuthScreen } from './components/AuthScreen';
import { ChatView } from './components/ChatView';
import { CommandPalette } from './components/CommandPalette';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomeSidebar } from './components/HomeSidebar';
import { KrujokRecorderModal } from './components/MediaWidgets';
import { MembersSidebar } from './components/MembersSidebar';
import {
  CreateChannelModal,
  CreatePollModal,
  CreateServerModal,
  ForwardMessageModal,
  NewDmModal,
  ProfileSettingsModal,
} from './components/Modals';
import { ProfilePageView } from './components/ProfilePageView';
import { ServerRail } from './components/ServerRail';
import { ServerSidebar } from './components/ServerSidebar';
import { UserProfileCard } from './components/UserProfileCard';
import { VoiceRoomView } from './components/VoiceRoomView';
import { OverviewView } from './components/OverviewView';
import { formatLastSeen } from './utils/formatting';
import type {
  ActiveLocation,
  ChannelDoc,
  ChannelType,
  ChatViewMode,
  DmThread,
  MessageDoc,
  ReactionKey,
  ServerDoc,
  ServerKind,
  StickerDoc,
  UserProfile,
  VoiceParticipant,
} from './types';

function spawnConfetti(): void {
  const colors = ['#2AABEE', '#F59E0B', '#EC4899', '#10B981', '#8B5CF6', '#EF4444'];
  for (let i = 0; i < 42; i += 1) {
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.left = `${Math.random() * 100}vw`;
    el.style.backgroundColor = colors[i % colors.length];
    el.style.animationDuration = `${2 + Math.random() * 1.4}s`;
    el.style.animationDelay = `${Math.random() * 0.25}s`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3800);
  }
}

function TelediscApp() {
  const [me, setMe] = useState<UserProfile | null>(null);
  const [bootstrapping, setBootstrapping] = useState<boolean>(() => Boolean(getAuthToken()));
  const [authError, setAuthError] = useState<string | null>(null);
  const [adminConfigured, setAdminConfigured] = useState(false);

  // Data state synced live over WebSocket
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [servers, setServers] = useState<ServerDoc[]>([]);
  const [channels, setChannels] = useState<ChannelDoc[]>([]);
  const [dmThreads, setDmThreads] = useState<DmThread[]>([]);
  const [messages, setMessages] = useState<MessageDoc[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [voiceParticipants, setVoiceParticipants] = useState<Record<string, VoiceParticipant[]>>({});
  const [typingMap, setTypingMap] = useState<Record<string, { name: string; ts: number }>>({});
  const [statsRefresh, setStatsRefresh] = useState(0);
  const [storiesRefresh, setStoriesRefresh] = useState(0);

  // UI preferences
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('teledisc_theme');
      return saved ? saved === 'dark' : true;
    } catch {
      return true;
    }
  });
  const [viewMode, setViewMode] = useState<ChatViewMode>('telegram');
  const [membersOpen, setMembersOpen] = useState(true);
  const [mobileShowChat, setMobileShowChat] = useState(false);

  // Navigation
  const [location, setLocation] = useState<ActiveLocation>({ mode: 'home', dmThreadId: null });

  // Modals
  const [createServerOpen, setCreateServerOpen] = useState(false);
  const [createChannelOpen, setCreateChannelOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [newDmOpen, setNewDmOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [krujokOpen, setKrujokOpen] = useState(false);
  const [pollOpen, setPollOpen] = useState(false);
  const [forwardingMsg, setForwardingMsg] = useState<MessageDoc | null>(null);
  const [inspectedUser, setInspectedUser] = useState<UserProfile | null>(null);
  const [confirmDeleteServer, setConfirmDeleteServer] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [joinedVoice, setJoinedVoice] = useState<{
    serverId: string;
    channelId: string;
    channelName: string;
    muted: boolean;
    deafened: boolean;
  } | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const wsReconnectRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intentionalCloseRef = useRef(false);
  const locationRef = useRef<ActiveLocation>(location);
  locationRef.current = location;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2800);
  }, []);

  // Sync theme & accent CSS variable
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem('teledisc_theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [darkMode]);

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', me?.themeAccent || '#8B5CF6');
  }, [me?.themeAccent]);

  // Keyboard shortcuts: Ctrl+K (command palette), Ctrl+Shift+A (discreet admin unlock)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && me) {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a' && me) {
        e.preventDefault();
        setAdminOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [me]);

  // Allow opening discreet admin panel via #admin hash without exposing a button to regular users
  useEffect(() => {
    if (!me) return;
    const checkHash = () => {
      if (window.location.hash === '#admin') {
        setAdminOpen(true);
        try {
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        } catch {
          // ignore
        }
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, [me]);

  // Clear stale typing indicators
  useEffect(() => {
    const t = setInterval(() => {
      const now = Date.now();
      setTypingMap((prev) => {
        let changed = false;
        const next = { ...prev };
        for (const [k, v] of Object.entries(next)) {
          if (now - v.ts > 3200) {
            delete next[k];
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const clearReconnectTimer = useCallback(() => {
    if (wsReconnectRef.current) {
      clearTimeout(wsReconnectRef.current);
      wsReconnectRef.current = null;
    }
  }, []);

  const openWebSocket = useCallback(
    (token: string, myUid: string) => {
      clearReconnectTimer();
      intentionalCloseRef.current = false;
      wsRef.current?.close();
      const proto = window.location.protocol === 'https:' ? 'wss' : 'ws';
      const ws = new WebSocket(`${proto}://${window.location.host}/ws`);
      wsRef.current = ws;

      ws.onopen = () => {
        ws.send(JSON.stringify({ type: 'auth', token }));
      };

      ws.onmessage = (ev) => {
        try {
          const event = JSON.parse(ev.data);
          if (event.type === 'presence:update') {
            const onlineSet = new Set<string>(event.onlineIds || []);
            setUsers((prev) =>
              prev.map((u) => ({
                ...u,
                status: onlineSet.has(u.uid) ? (u.status === 'offline' ? 'online' : u.status) : 'offline',
              })),
            );
          } else if (event.type === 'user:updated' && event.user) {
            setUsers((prev) => {
              const exists = prev.some((u) => u.uid === event.user.uid);
              return exists
                ? prev.map((u) => (u.uid === event.user.uid ? event.user : u))
                : [...prev, event.user];
            });
            setMe((cur) => (cur && cur.uid === event.user.uid ? event.user : cur));
            setInspectedUser((cur) => (cur && cur.uid === event.user.uid ? event.user : cur));
          } else if (event.type === 'server:created' && event.server) {
            setServers((prev) =>
              prev.some((s) => s.id === event.server.id) ? prev : [...prev, event.server],
            );
            if (Array.isArray(event.channels)) {
              setChannels((prev) => {
                const ids = new Set(prev.map((c) => c.id));
                const add = (event.channels as ChannelDoc[]).filter((c) => !ids.has(c.id));
                return [...prev, ...add];
              });
            }
          } else if (event.type === 'server:updated' && event.server) {
            setServers((prev) => prev.map((s) => (s.id === event.server.id ? event.server : s)));
          } else if (event.type === 'server:deleted' && event.serverId) {
            setServers((prev) => prev.filter((s) => s.id !== event.serverId));
            setChannels((prev) => prev.filter((c) => c.serverId !== event.serverId));
          } else if (event.type === 'channel:created' && event.channel) {
            setChannels((prev) =>
              prev.some((c) => c.id === event.channel.id) ? prev : [...prev, event.channel],
            );
          } else if (event.type === 'channel:deleted' && event.channelId) {
            setChannels((prev) => prev.filter((c) => c.id !== event.channelId));
          } else if (event.type === 'dm:updated' && event.thread) {
            setDmThreads((prev) => {
              const filtered = prev.filter((t) => t.id !== event.thread.id);
              return [event.thread, ...filtered].sort((a, b) => b.lastMessageAt - a.lastMessageAt);
            });
          } else if (event.type === 'voice:update' && event.voiceParticipants) {
            setVoiceParticipants(event.voiceParticipants);
          } else if (event.type === 'typing:update') {
            const curLoc = locationRef.current;
            const matches =
              (curLoc.mode === 'home' && event.scopeType === 'dm' && curLoc.dmThreadId === event.scopeId) ||
              (curLoc.mode === 'server' && event.scopeType === 'channel' && curLoc.channelId === event.scopeId);
            if (matches && event.userId !== myUid) {
              setTypingMap((prev) => {
                const next = { ...prev };
                if (event.active) next[event.userId] = { name: event.displayName, ts: Date.now() };
                else delete next[event.userId];
                return next;
              });
            }
          } else if (event.type === 'message:created' && event.message) {
            const curLoc = locationRef.current;
            const m = event.message as MessageDoc;
            const matches =
              (curLoc.mode === 'home' && m.scopeType === 'dm' && curLoc.dmThreadId === m.scopeId) ||
              (curLoc.mode === 'server' && m.scopeType === 'channel' && curLoc.channelId === m.scopeId);
            if (matches) {
              setMessages((prev) => (prev.some((x) => x.id === m.id) ? prev : [...prev, m]));
            }
            if ((curLoc.mode === 'home' && !curLoc.dmThreadId) || curLoc.mode === 'profile') {
              setStatsRefresh((v) => v + 1);
            }
          } else if (event.type === 'message:updated' && event.message) {
            const m = event.message as MessageDoc;
            setMessages((prev) => prev.map((x) => (x.id === m.id ? m : x)));
          } else if (event.type === 'message:deleted' && event.messageId) {
            setMessages((prev) => prev.filter((x) => x.id !== event.messageId));
            const curLoc = locationRef.current;
            if ((curLoc.mode === 'home' && !curLoc.dmThreadId) || curLoc.mode === 'profile') {
              setStatsRefresh((v) => v + 1);
            }
          } else if (event.type === 'story:created' || event.type === 'story:deleted') {
            setStoriesRefresh((v) => v + 1);
          }
        } catch {
          // ignore malformed ws frame
        }
      };

      ws.onclose = () => {
        if (!intentionalCloseRef.current && getAuthToken()) {
          clearReconnectTimer();
          wsReconnectRef.current = setTimeout(() => {
            const activeToken = getAuthToken();
            if (activeToken && !intentionalCloseRef.current) {
              openWebSocket(activeToken, myUid);
            }
          }, 3000);
        }
      };
    },
    [clearReconnectTimer],
  );

  // Load workspace bootstrap + connect WebSocket
  const connectSession = useCallback(
    async (token: string) => {
      setAuthToken(token);
      const data = await api.bootstrap();
      setMe(data.me);
      setUsers(data.users);
      setServers(data.servers);
      setChannels(data.channels);
      setDmThreads(data.dmThreads);
      setVoiceParticipants(data.voiceParticipants);
      setAdminConfigured(data.adminConfigured);
      setLocation({ mode: 'home', dmThreadId: null });
      setStatsRefresh((v) => v + 1);
      openWebSocket(token, data.me.uid);
    },
    [openWebSocket],
  );

  // Handle expired/invalid tokens gracefully across all API requests
  useEffect(() => {
    setUnauthorizedHandler(() => {
      intentionalCloseRef.current = true;
      clearReconnectTimer();
      wsRef.current?.close();
      setMe(null);
      setSettingsOpen(false);
      setAdminOpen(false);
      setPaletteOpen(false);
      setCreateServerOpen(false);
      setCreateChannelOpen(false);
      setNewDmOpen(false);
      setKrujokOpen(false);
      setPollOpen(false);
      setForwardingMsg(null);
      setInspectedUser(null);
      setMessages([]);
      setAuthError('Sessiya tugagan. Iltimos, qaytadan kiring.');
    });
    return () => setUnauthorizedHandler(null);
  }, [clearReconnectTimer]);

  // Restore saved session on boot
  useEffect(() => {
    const savedToken = getAuthToken();
    if (!savedToken) {
      setBootstrapping(false);
      return;
    }
    let cancelled = false;
    connectSession(savedToken)
      .catch(() => {
        if (!cancelled) {
          setAuthToken(null);
          setMe(null);
        }
      })
      .finally(() => {
        if (!cancelled) setBootstrapping(false);
      });
    return () => {
      cancelled = true;
    };
  }, [connectSession]);

  useEffect(() => {
    return () => {
      intentionalCloseRef.current = true;
      clearReconnectTimer();
      wsRef.current?.close();
    };
  }, [clearReconnectTimer]);

  // Auth handlers
  const handleLogin = async (username: string, password: string) => {
    setAuthError(null);
    const res = await api.login({ username, password });
    await connectSession(res.token);
  };

  const handleRegister = async (payload: {
    username: string;
    password: string;
    displayName: string;
    animatedAvatar: string;
    avatarDecoration: string;
  }) => {
    setAuthError(null);
    const res = await api.register(payload);
    await connectSession(res.token);
    spawnConfetti();
    showToast('Xush kelibsiz! Hisob yaratildi');
  };

  const handleSignOut = async () => {
    if (joinedVoice) {
      await api.voiceLeave().catch(() => {});
      setJoinedVoice(null);
    }
    intentionalCloseRef.current = true;
    clearReconnectTimer();
    wsRef.current?.close();
    setAuthToken(null);
    setMe(null);
    setSettingsOpen(false);
    setAdminOpen(false);
    setMessages([]);
  };

  // Active pointers
  const activeServerId = location.mode === 'server' ? location.serverId : null;
  const activeChannelId = location.mode === 'server' ? location.channelId : null;
  const activeDmThreadId = location.mode === 'home' ? location.dmThreadId : null;

  const activeServer = useMemo(
    () => (activeServerId ? servers.find((s) => s.id === activeServerId) || null : null),
    [servers, activeServerId],
  );
  const serverChannels = useMemo(
    () =>
      activeServerId
        ? channels.filter((c) => c.serverId === activeServerId).sort((a, b) => a.position - b.position)
        : [],
    [channels, activeServerId],
  );
  const activeChannel = useMemo(
    () => (activeChannelId ? serverChannels.find((c) => c.id === activeChannelId) || null : null),
    [serverChannels, activeChannelId],
  );
  const activeDmThread = useMemo(
    () => (activeDmThreadId ? dmThreads.find((t) => t.id === activeDmThreadId) || null : null),
    [dmThreads, activeDmThreadId],
  );
  const usersById = useMemo(() => new Map(users.map((u) => [u.uid, u])), [users]);

  const activeScope = useMemo<{ scopeType: 'channel' | 'dm'; scopeId: string } | null>(() => {
    if (location.mode === 'server' && activeChannel && activeChannel.type !== 'voice') {
      return { scopeType: 'channel', scopeId: activeChannel.id };
    }
    if (location.mode === 'home' && activeDmThreadId) {
      return { scopeType: 'dm', scopeId: activeDmThreadId };
    }
    return null;
  }, [location.mode, activeChannel, activeDmThreadId]);

  // Load messages when active scope changes
  useEffect(() => {
    if (!me || !activeScope || !getAuthToken()) {
      setMessages([]);
      return;
    }
    let cancelled = false;
    setMessagesLoading(true);
    setTypingMap({});
    api
      .getMessages(activeScope.scopeType, activeScope.scopeId)
      .then((res) => {
        if (!cancelled) setMessages(res.messages);
      })
      .catch(() => {
        if (!cancelled) setMessages([]);
      })
      .finally(() => {
        if (!cancelled) setMessagesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [me?.uid, activeScope?.scopeType, activeScope?.scopeId]);

  // Navigation helpers
  const handleSelectSaved = async () => {
    const res = await api.openDm('');
    setLocation({ mode: 'home', dmThreadId: res.thread.id });
    setViewMode('telegram');
    setMobileShowChat(true);
  };

  const handleStartDmWithUser = async (target: UserProfile) => {
    const res = await api.openDm(target.uid);
    setLocation({ mode: 'home', dmThreadId: res.thread.id });
    setViewMode('telegram');
    setMobileShowChat(true);
  };

  const handleSelectServer = (serverId: string) => {
    const first = channels
      .filter((c) => c.serverId === serverId)
      .sort((a, b) => a.position - b.position)[0];
    setLocation({ mode: 'server', serverId, channelId: first?.id || null });
    setViewMode('discord');
    setMobileShowChat(false);
  };

  const handleTyping = (active: boolean) => {
    if (!activeScope || wsRef.current?.readyState !== WebSocket.OPEN) return;
    wsRef.current.send(
      JSON.stringify({
        type: 'typing',
        scopeType: activeScope.scopeType,
        scopeId: activeScope.scopeId,
        active,
      }),
    );
  };

  const handleSendMessage = async (text: string, replyTo?: MessageDoc | null) => {
    if (!activeScope) return;
    await api.sendMessage({
      scopeType: activeScope.scopeType,
      scopeId: activeScope.scopeId,
      kind: 'text',
      text,
      replyToId: replyTo?.id,
      replyToAuthor: replyTo ? usersById.get(replyTo.authorId)?.displayName || '' : undefined,
      replyToText: replyTo ? replyTo.text.slice(0, 160) : undefined,
    });
  };

  const handleSendSticker = async (sticker: StickerDoc) => {
    if (!activeScope) return;
    await api.sendMessage({
      scopeType: activeScope.scopeType,
      scopeId: activeScope.scopeId,
      kind: 'sticker',
      text: sticker.name,
      attachment: { fileId: sticker.fileId },
    });
  };

  const handleUploadAndSend = async (
    file: File | Blob,
    kind: 'file' | 'voice' | 'krujok',
    duration?: number,
    filename?: string,
  ) => {
    if (!activeScope) return;
    try {
      const att = await api.uploadFile(file, filename);
      await api.sendMessage({
        scopeType: activeScope.scopeType,
        scopeId: activeScope.scopeId,
        kind,
        text: '',
        attachment: { fileId: att.fileId, duration },
      });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Yuklashda xatolik');
    }
  };

  const handleCreatePoll = async (question: string, options: string[], multiple: boolean) => {
    if (!activeScope) return;
    await api.sendMessage({
      scopeType: activeScope.scopeType,
      scopeId: activeScope.scopeId,
      kind: 'poll',
      text: '',
      poll: { question, options, multiple },
    });
    showToast('So‘rovnoma yuborildi');
  };

  const handleForward = async (targetScopeType: 'channel' | 'dm', targetScopeId: string) => {
    if (!forwardingMsg) return;
    const authorName = usersById.get(forwardingMsg.authorId)?.displayName || 'Foydalanuvchi';
    await api.sendMessage({
      scopeType: targetScopeType,
      scopeId: targetScopeId,
      kind: forwardingMsg.kind === 'poll' ? 'text' : forwardingMsg.kind,
      text: forwardingMsg.text || (forwardingMsg.poll ? `📊 ${forwardingMsg.poll.question}` : ''),
      forwardedFrom: authorName,
      attachment: forwardingMsg.attachment
        ? { fileId: forwardingMsg.attachment.fileId, duration: forwardingMsg.attachment.duration }
        : undefined,
    });
    showToast('Xabar uzatildi');
  };

  const handleJoinVoice = async () => {
    if (!activeServerId || !activeChannel || activeChannel.type !== 'voice') return;
    const res = await api.voiceJoin(activeServerId, activeChannel.id);
    setVoiceParticipants(res.voiceParticipants);
    setJoinedVoice({
      serverId: activeServerId,
      channelId: activeChannel.id,
      channelName: activeChannel.name,
      muted: false,
      deafened: false,
    });
  };

  const handleLeaveVoice = async () => {
    const res = await api.voiceLeave();
    setVoiceParticipants(res.voiceParticipants);
    setJoinedVoice(null);
  };

  const handleToggleMute = async () => {
    if (!joinedVoice) return;
    const nextMuted = !joinedVoice.muted;
    const res = await api.voiceState(joinedVoice.channelId, nextMuted, joinedVoice.deafened);
    setVoiceParticipants(res.voiceParticipants);
    setJoinedVoice({ ...joinedVoice, muted: nextMuted });
  };

  const handleToggleDeafen = async () => {
    if (!joinedVoice) return;
    const nextDeafened = !joinedVoice.deafened;
    const nextMuted = nextDeafened ? true : joinedVoice.muted;
    const res = await api.voiceState(joinedVoice.channelId, nextMuted, nextDeafened);
    setVoiceParticipants(res.voiceParticipants);
    setJoinedVoice({ ...joinedVoice, muted: nextMuted, deafened: nextDeafened });
  };

  const openFullProfile = useCallback((targetUser: UserProfile) => {
    setLocation({ mode: 'profile', userId: targetUser.uid });
    setMobileShowChat(true);
  }, []);

  if (bootstrapping) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#0B0716] text-purple-200">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-purple-500/30 border-t-purple-400" />
          <span className="text-xs font-medium tracking-wide text-purple-200/75">
            Teledisc yuklanmoqda...
          </span>
        </div>
      </div>
    );
  }

  if (!me) {
    return (
      <AuthScreen
        onLogin={handleLogin}
        onRegister={handleRegister}
        errorMessage={authError}
      />
    );
  }

  const canManageServer =
    !!activeServer && (activeServer.ownerId === me.uid || activeServer.ownerId === 'system' || me.isAdmin);
  const isMember = !!activeServer && activeServer.memberIds.includes(me.uid);
  const serverMembers = activeServer
    ? users.filter((u) => activeServer.memberIds.includes(u.uid) || u.uid === activeServer.ownerId)
    : [];

  const dmOtherId =
    activeDmThread?.type === 'dm'
      ? activeDmThread.participantIds.find((id) => id !== me.uid) || ''
      : '';
  const dmOtherUser = dmOtherId ? usersById.get(dmOtherId) || null : null;
  const typingNames = Object.values(typingMap).map((v) => v.name);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-white text-[#0F172A] dark:bg-[#0B0716] dark:text-[#F5F3FF]">
      <ServerRail
        servers={servers}
        activeMode={location.mode}
        activeServerId={activeServerId}
        darkMode={darkMode}
        isAdmin={me.isAdmin}
        onToggleTheme={() => setDarkMode((v) => !v)}
        onSelectHome={() => {
          setLocation({ mode: 'home', dmThreadId: null });
          setMobileShowChat(true);
        }}
        onSelectServer={handleSelectServer}
        onOpenCreateServer={() => setCreateServerOpen(true)}
        onOpenAdmin={() => setAdminOpen(true)}
        onOpenMyProfile={() => openFullProfile(me)}
        onOpenCommandPalette={() => setPaletteOpen(true)}
      />

      <div className={`${mobileShowChat ? 'hidden sm:flex' : 'flex'} h-full min-w-0 flex-1 sm:flex-none`}>
        {location.mode === 'home' || location.mode === 'profile' ? (
          <HomeSidebar
            currentUser={me}
            dmThreads={dmThreads}
            servers={servers}
            users={users}
            activeDmThreadId={activeDmThreadId}
            onSelectHub={() => {
              setLocation({ mode: 'home', dmThreadId: null });
              setMobileShowChat(true);
            }}
            onSelectSaved={handleSelectSaved}
            onSelectDmThread={(threadId) => {
              setLocation({ mode: 'home', dmThreadId: threadId });
              setViewMode('telegram');
              setMobileShowChat(true);
            }}
            onStartDmWithUser={handleStartDmWithUser}
            onSelectServer={handleSelectServer}
            onOpenNewDm={() => setNewDmOpen(true)}
            onOpenCreateServer={() => setCreateServerOpen(true)}
            onOpenSettings={() => setSettingsOpen(true)}
            onInspectUser={setInspectedUser}
          />
        ) : activeServer ? (
          <ServerSidebar
            server={activeServer}
            channels={serverChannels}
            activeChannelId={activeChannelId}
            currentUser={me}
            canManage={canManageServer}
            isMember={isMember}
            joinedVoice={joinedVoice}
            voiceParticipantsByChannel={voiceParticipants}
            onSelectChannel={(chId) => {
              setLocation({ mode: 'server', serverId: activeServer.id, channelId: chId });
              setMobileShowChat(true);
            }}
            onJoinServer={async () => {
              const res = await api.joinServer(activeServer.id);
              setServers((prev) => prev.map((s) => (s.id === res.server.id ? res.server : s)));
              showToast('Qo‘shildingiz!');
            }}
            onOpenCreateChannel={() => setCreateChannelOpen(true)}
            onDeleteServer={() => setConfirmDeleteServer(true)}
            onDeleteChannel={async (chId) => {
              await api.deleteChannel(chId);
              showToast('Xona o‘chirildi');
            }}
            onToggleMute={handleToggleMute}
            onToggleDeafen={handleToggleDeafen}
            onLeaveVoice={handleLeaveVoice}
            onOpenSettings={() => setSettingsOpen(true)}
            onInspectMe={() => setInspectedUser(me)}
          />
        ) : null}
      </div>

      <main className={`${mobileShowChat ? 'flex' : 'hidden sm:flex'} h-full min-w-0 flex-1`}>
        {location.mode === 'server' && activeServer && activeChannel ? (
          activeChannel.type === 'voice' ? (
            <VoiceRoomView
              channelName={activeChannel.name}
              topic={activeChannel.topic}
              participants={voiceParticipants[activeChannel.id] || []}
              isJoinedHere={joinedVoice?.channelId === activeChannel.id}
              muted={Boolean(joinedVoice?.muted)}
              deafened={Boolean(joinedVoice?.deafened)}
              onBackMobile={() => setMobileShowChat(false)}
              onJoin={handleJoinVoice}
              onLeave={handleLeaveVoice}
              onToggleMute={handleToggleMute}
              onToggleDeafen={handleToggleDeafen}
            />
          ) : (
            <>
              <ChatView
                title={activeChannel.name}
                subtitle={activeChannel.topic || activeServer.name}
                headerKind={activeChannel.type === 'announcement' ? 'announcement' : 'text'}
                messages={messages}
                usersById={usersById}
                typingNames={typingNames}
                loading={messagesLoading}
                currentUserId={me.uid}
                currentUser={me}
                canSend={activeChannel.type === 'text' || canManageServer}
                canManage={canManageServer}
                viewMode={viewMode}
                showMembersToggle
                membersOpen={membersOpen}
                onBackMobile={() => setMobileShowChat(false)}
                onToggleViewMode={setViewMode}
                onToggleMembers={() => setMembersOpen((v) => !v)}
                onOpenCustomize={() => setSettingsOpen(true)}
                onSendMessage={handleSendMessage}
                onSendSticker={handleSendSticker}
                onUploadAndSend={handleUploadAndSend}
                onOpenKrujokRecorder={() => setKrujokOpen(true)}
                onOpenPollCreator={() => setPollOpen(true)}
                onForwardMessage={setForwardingMsg}
                onEditMessage={async (id, text) => {
                  await api.patchMessage(id, { action: 'edit', text });
                }}
                onDeleteMessage={async (id) => {
                  await api.deleteMessage(id);
                }}
                onTogglePin={async (id) => {
                  await api.patchMessage(id, { action: 'pin' });
                }}
                onToggleReaction={async (id, key: ReactionKey) => {
                  await api.patchMessage(id, { action: 'react', key });
                }}
                onVotePoll={async (id, optionId) => {
                  await api.patchMessage(id, { action: 'vote', optionId });
                }}
                onInspectUser={setInspectedUser}
                onTyping={handleTyping}
                onConfetti={spawnConfetti}
              />
              {membersOpen ? (
                <MembersSidebar
                  members={serverMembers}
                  ownerId={activeServer.ownerId}
                  onInspectUser={setInspectedUser}
                />
              ) : null}
            </>
          )
        ) : location.mode === 'profile' ? (
          <ProfilePageView
            userId={location.userId}
            currentUser={me}
            fallbackUser={usersById.get(location.userId) || null}
            onBack={() => {
              setLocation({ mode: 'home', dmThreadId: null });
              setMobileShowChat(true);
            }}
            onOpenCustomize={() => setSettingsOpen(true)}
            onStartDm={handleStartDmWithUser}
            onSelectServer={handleSelectServer}
            refreshTrigger={statsRefresh}
          />
        ) : location.mode === 'home' && activeDmThread ? (
          <ChatView
            title={activeDmThread.type === 'saved' ? 'Saqlangan xabarlar' : dmOtherUser?.displayName || 'Chat'}
            subtitle={
              activeDmThread.type === 'saved'
                ? 'Shaxsiy bulutli qaydlar, fayllar va krujoklar'
                : dmOtherUser?.customStatus || formatLastSeen(dmOtherUser?.status, dmOtherUser?.lastSeenAt)
            }
            headerKind={activeDmThread.type === 'saved' ? 'saved' : 'dm'}
            headerUser={dmOtherUser}
            messages={messages}
            usersById={usersById}
            typingNames={typingNames}
            loading={messagesLoading}
            currentUserId={me.uid}
            currentUser={me}
            canSend
            canManage={me.isAdmin}
            viewMode={viewMode}
            onBackMobile={() => setMobileShowChat(false)}
            onToggleViewMode={setViewMode}
            onOpenCustomize={() => setSettingsOpen(true)}
            onSendMessage={handleSendMessage}
            onSendSticker={handleSendSticker}
            onUploadAndSend={handleUploadAndSend}
            onOpenKrujokRecorder={() => setKrujokOpen(true)}
            onOpenPollCreator={() => setPollOpen(true)}
            onForwardMessage={setForwardingMsg}
            onEditMessage={async (id, text) => {
              await api.patchMessage(id, { action: 'edit', text });
            }}
            onDeleteMessage={async (id) => {
              await api.deleteMessage(id);
            }}
            onTogglePin={async (id) => {
              await api.patchMessage(id, { action: 'pin' });
            }}
            onToggleReaction={async (id, key: ReactionKey) => {
              await api.patchMessage(id, { action: 'react', key });
            }}
            onVotePoll={async (id, optionId) => {
              await api.patchMessage(id, { action: 'vote', optionId });
            }}
            onInspectUser={setInspectedUser}
            onTyping={handleTyping}
            onConfetti={spawnConfetti}
          />
        ) : (
          <OverviewView
            me={me}
            users={users}
            onOpenSaved={handleSelectSaved}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenPalette={() => setPaletteOpen(true)}
            onOpenAdmin={() => setAdminOpen(true)}
            onOpenMyProfile={() => openFullProfile(me)}
            onSelectServer={handleSelectServer}
            onInspectUser={setInspectedUser}
            onRefreshTrigger={statsRefresh}
            storiesRefresh={storiesRefresh}
          />
        )}
      </main>

      {/* Modals & Overlays */}
      {krujokOpen ? (
        <KrujokRecorderModal
          onClose={() => setKrujokOpen(false)}
          onRecorded={(blob, duration) => handleUploadAndSend(blob, 'krujok', duration, `krujok_${Date.now()}.webm`)}
        />
      ) : null}

      {pollOpen ? (
        <CreatePollModal onClose={() => setPollOpen(false)} onCreate={handleCreatePoll} />
      ) : null}

      {forwardingMsg ? (
        <ForwardMessageModal
          servers={servers}
          channels={channels}
          onClose={() => setForwardingMsg(null)}
          onForwardToSaved={async () => {
            const res = await api.openDm('');
            await handleForward('dm', res.thread.id);
          }}
          onForwardToChannel={(chId) => handleForward('channel', chId)}
        />
      ) : null}

      {inspectedUser ? (
        <UserProfileCard
          user={inspectedUser}
          currentUserId={me.uid}
          servers={servers}
          onClose={() => setInspectedUser(null)}
          onStartDm={handleStartDmWithUser}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenFullProfile={openFullProfile}
        />
      ) : null}

      {adminOpen ? (
        <AdminPanel
          me={me}
          adminConfigured={adminConfigured}
          channels={channels}
          onClose={() => setAdminOpen(false)}
          onAdminClaimed={(user) => {
            setMe(user);
            setAdminConfigured(true);
            spawnConfetti();
          }}
          onNotify={showToast}
        />
      ) : null}

      {paletteOpen ? (
        <CommandPalette
          servers={servers}
          channels={channels}
          users={users}
          isAdmin={me.isAdmin}
          onClose={() => setPaletteOpen(false)}
          onSelectChannel={(srvId, chId) => {
            setLocation({ mode: 'server', serverId: srvId, channelId: chId });
            setViewMode('discord');
            setMobileShowChat(true);
          }}
          onSelectUser={handleStartDmWithUser}
          onOpenMyProfile={() => openFullProfile(me)}
          onOpenAdmin={() => setAdminOpen(true)}
        />
      ) : null}

      {createServerOpen ? (
        <CreateServerModal
          onClose={() => setCreateServerOpen(false)}
          onCreate={async (params: {
            name: string;
            description: string;
            kind: ServerKind;
            isPublic: boolean;
            iconUrl: string;
          }) => {
            const res = await api.createServer(params);
            setLocation({
              mode: 'server',
              serverId: res.server.id,
              channelId: res.channels[0]?.id || null,
            });
            setMobileShowChat(true);
            showToast('Hamjamiyat yaratildi');
          }}
        />
      ) : null}

      {createChannelOpen && activeServerId ? (
        <CreateChannelModal
          onClose={() => setCreateChannelOpen(false)}
          onCreate={async (params: {
            name: string;
            topic: string;
            type: ChannelType;
            category: string;
          }) => {
            const res = await api.createChannel(activeServerId, params);
            setLocation({ mode: 'server', serverId: activeServerId, channelId: res.channel.id });
            setMobileShowChat(true);
          }}
        />
      ) : null}

      {settingsOpen ? (
        <ProfileSettingsModal
          profile={me}
          onClose={() => setSettingsOpen(false)}
          onSave={async (updates) => {
            const res = await api.updateMe(updates);
            setMe(res.user);
            setStatsRefresh((v) => v + 1);
            showToast('Profil bezaklari saqlandi');
          }}
          onSignOut={handleSignOut}
          onOpenFullProfile={() => openFullProfile(me)}
        />
      ) : null}

      {newDmOpen ? (
        <NewDmModal
          users={users}
          currentUserId={me.uid}
          onClose={() => setNewDmOpen(false)}
          onSelectUser={handleStartDmWithUser}
        />
      ) : null}

      {confirmDeleteServer && activeServer ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => setConfirmDeleteServer(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-purple-500/20 dark:bg-[#120C24]"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-lg font-bold">Serverni o‘chirish</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              “{activeServer.name}” serverini o‘chirishni tasdiqlaysizmi?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmDeleteServer(false)} className="rounded-lg px-4 py-2 text-sm">
                Bekor qilish
              </button>
              <button
                type="button"
                onClick={async () => {
                  await api.deleteServer(activeServer.id);
                  setConfirmDeleteServer(false);
                  setLocation({ mode: 'home', dmThreadId: null });
                  showToast('Server o‘chirildi');
                }}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white"
              >
                O‘chirish
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {toast ? (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-medium text-white shadow-xl dark:border dark:border-purple-500/30 dark:bg-[#231747] dark:text-purple-50">
          {toast}
        </div>
      ) : null}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <TelediscApp />
    </ErrorBoundary>
  );
}
