import {
  ArrowLeft,
  BadgeCheck,
  BarChart2,
  Bookmark,
  Crown,
  Forward,
  Hash,
  MessageSquare,
  Mic,
  Palette,
  Paperclip,
  Pencil,
  Pin,
  Radio,
  Reply,
  Search,
  Send,
  Smile,
  Square,
  Sticker,
  Trash2,
  Upload,
  Users,
  Video,
  X,
} from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../api';
import { QUICK_EMOJIS } from '../constants/starterData';
import {
  CHAT_WALLPAPERS,
  REACTION_OPTIONS,
  SLASH_COMMANDS,
  type ChatViewMode,
  type MessageDoc,
  type ReactionKey,
  type StickerDoc,
  type UserProfile,
} from '../types';
import {
  formatDateSeparator,
  formatDuration,
  formatTime,
  getNameStyleClass,
  isWithinFiveMinutes,
  sameDay,
} from '../utils/formatting';
import { Avatar } from './Avatar';
import { ClanBadge } from './ClanBadge';
import {
  FileAttachmentCard,
  KrujokBubble,
  PollCard,
  VoiceMessageBubble,
} from './MediaWidgets';
import { MessageText } from './MessageText';

interface ChatViewProps {
  title: string;
  subtitle?: string;
  headerKind: 'text' | 'announcement' | 'dm' | 'saved';
  headerUser?: UserProfile | null;
  messages: MessageDoc[];
  usersById: Map<string, UserProfile>;
  typingNames: string[];
  loading: boolean;
  currentUserId: string;
  currentUser?: UserProfile;
  canSend: boolean;
  canManage: boolean;
  viewMode: ChatViewMode;
  showMembersToggle?: boolean;
  membersOpen?: boolean;
  onBackMobile?: () => void;
  onToggleViewMode: (mode: ChatViewMode) => void;
  onToggleMembers?: () => void;
  onOpenCustomize?: () => void;
  onSendMessage: (text: string, replyTo?: MessageDoc | null) => Promise<void>;
  onSendSticker?: (sticker: StickerDoc) => Promise<void>;
  onUploadAndSend: (file: File | Blob, kind: 'file' | 'voice' | 'krujok', duration?: number, filename?: string) => Promise<void>;
  onOpenKrujokRecorder: () => void;
  onOpenPollCreator: () => void;
  onForwardMessage: (msg: MessageDoc) => void;
  onEditMessage: (messageId: string, newText: string) => Promise<void>;
  onDeleteMessage: (messageId: string) => Promise<void>;
  onTogglePin: (messageId: string) => Promise<void>;
  onToggleReaction: (messageId: string, key: ReactionKey) => Promise<void>;
  onVotePoll: (messageId: string, optionId: string) => Promise<void>;
  onInspectUser: (user: UserProfile) => void;
  onTyping: (active: boolean) => void;
  onConfetti: () => void;
}

export function ChatView({
  title,
  subtitle,
  headerKind,
  headerUser,
  messages,
  usersById,
  typingNames,
  loading,
  currentUserId,
  currentUser,
  canSend,
  canManage,
  viewMode,
  showMembersToggle = false,
  membersOpen = true,
  onBackMobile,
  onToggleViewMode,
  onToggleMembers,
  onOpenCustomize,
  onSendMessage,
  onSendSticker,
  onUploadAndSend,
  onOpenKrujokRecorder,
  onOpenPollCreator,
  onForwardMessage,
  onEditMessage,
  onDeleteMessage,
  onTogglePin,
  onToggleReaction,
  onVotePoll,
  onInspectUser,
  onTyping,
  onConfetti,
}: ChatViewProps) {
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [replyTo, setReplyTo] = useState<MessageDoc | null>(null);
  const [editingMsg, setEditingMsg] = useState<MessageDoc | null>(null);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [stickerOpen, setStickerOpen] = useState(false);
  const [stickers, setStickers] = useState<StickerDoc[]>([]);
  const [stickerLoading, setStickerLoading] = useState(false);
  const [stickerName, setStickerName] = useState('');
  const [uploadingSticker, setUploadingSticker] = useState(false);
  const [stickerError, setStickerError] = useState<string | null>(null);
  const stickerFileRef = useRef<HTMLInputElement | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeReactionMsgId, setActiveReactionMsgId] = useState<string | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  useEffect(() => {
    if (!stickerOpen) return;
    setStickerLoading(true);
    api
      .getStickers()
      .then((res) => setStickers(res.stickers || []))
      .catch(() => {})
      .finally(() => setStickerLoading(false));
  }, [stickerOpen]);
  const [lightbox, setLightbox] = useState<{ url: string; name: string } | null>(null);

  // Voice recording state
  const [recordingVoice, setRecordingVoice] = useState(false);
  const [voiceElapsed, setVoiceElapsed] = useState(0);
  const voiceRecRef = useRef<MediaRecorder | null>(null);
  const voiceChunksRef = useRef<Blob[]>([]);
  const voiceStreamRef = useRef<MediaStream | null>(null);
  const voiceStartRef = useRef<number>(0);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const typingTimerRef = useRef<number | null>(null);

  const pinnedMessages = useMemo(() => messages.filter((m) => m.pinned), [messages]);
  const latestPinned = pinnedMessages[pinnedMessages.length - 1] || null;

  const filteredMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter((m) => {
      const author = usersById.get(m.authorId)?.displayName || '';
      return (
        m.text.toLowerCase().includes(q) ||
        author.toLowerCase().includes(q) ||
        (m.attachment?.name || '').toLowerCase().includes(q) ||
        (m.poll?.question || '').toLowerCase().includes(q)
      );
    });
  }, [messages, searchQuery, usersById]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, searchQuery]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 148)}px`;
  }, [draft]);

  useEffect(() => {
    if (!recordingVoice) return;
    const t = setInterval(() => {
      setVoiceElapsed((Date.now() - voiceStartRef.current) / 1000);
    }, 150);
    return () => clearInterval(t);
  }, [recordingVoice]);

  const startVoiceRecord = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      voiceStreamRef.current = stream;
      voiceChunksRef.current = [];
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm';
      const rec = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 32000 });
      voiceRecRef.current = rec;
      rec.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) voiceChunksRef.current.push(e.data);
      };
      rec.onstop = async () => {
        const duration = Math.max(1, Math.round((Date.now() - voiceStartRef.current) / 1000));
        const blob = new Blob(voiceChunksRef.current, { type: 'audio/webm' });
        stream.getTracks().forEach((tr) => tr.stop());
        if (blob.size > 0 && voiceChunksRef.current.length > 0) {
          setUploading(true);
          try {
            await onUploadAndSend(blob, 'voice', duration, `golosovoy_${Date.now()}.webm`);
          } finally {
            setUploading(false);
          }
        }
      };
      voiceStartRef.current = Date.now();
      setVoiceElapsed(0);
      setRecordingVoice(true);
      rec.start();
    } catch {
      // Permission denied silently ignored
    }
  };

  const stopVoiceRecord = (cancel = false) => {
    const rec = voiceRecRef.current;
    if (cancel) {
      voiceChunksRef.current = [];
      rec?.stop();
      voiceStreamRef.current?.getTracks().forEach((tr) => tr.stop());
    } else {
      rec?.stop();
    }
    setRecordingVoice(false);
  };

  const handleFilePick = async (file: File) => {
    setUploading(true);
    try {
      await onUploadAndSend(file, 'file');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (!canSend) return;
    const f = e.dataTransfer.files?.[0];
    if (f) await handleFilePick(f);
  };

  const jumpToMessage = (id: string) => {
    const el = document.getElementById(`msg-${id}`);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setHighlightedId(id);
    setTimeout(() => setHighlightedId(null), 1600);
  };

  const handleDraftChange = (val: string) => {
    setDraft(val);
    onTyping(Boolean(val.trim()));
    if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
    typingTimerRef.current = window.setTimeout(() => onTyping(false), 2000);
  };

  const handleSubmit = async () => {
    let trimmed = draft.trim();
    if (!trimmed || sending) return;

    // Fun slash commands
    if (trimmed === '/confetti') {
      onConfetti();
      trimmed = '🎉 Bayramona konfetti!';
    } else if (trimmed === '/dice') {
      const n = Math.floor(Math.random() * 6) + 1;
      trimmed = `🎲 Zar tashlandi: **${n}** chiqdi!`;
    } else if (trimmed === '/flip') {
      trimmed = Math.random() > 0.5 ? '🪙 Tanga: **Gerb**' : '🪙 Tanga: **Raqam**';
    } else if (trimmed === '/shrug') {
      trimmed = '¯\\_(ツ)_/¯';
    } else if (trimmed === '/time') {
      trimmed = `🕒 Hozirgi vaqt: **${new Date().toLocaleTimeString('uz-UZ')}**`;
    } else if (trimmed === '/poll') {
      setDraft('');
      onOpenPollCreator();
      return;
    }

    setSending(true);
    onTyping(false);
    try {
      if (editingMsg) {
        await onEditMessage(editingMsg.id, trimmed);
        setEditingMsg(null);
      } else {
        await onSendMessage(trimmed, replyTo);
        setReplyTo(null);
      }
      setDraft('');
      setEmojiOpen(false);
    } finally {
      setSending(false);
      textareaRef.current?.focus();
    }
  };

  const renderReactions = (msg: MessageDoc, isOwnBubble: boolean) => {
    const entries = REACTION_OPTIONS.filter((opt) => (msg.reactions?.[opt.key] || []).length > 0);
    if (entries.length === 0) return null;
    return (
      <div className={`mt-1.5 flex flex-wrap items-center gap-1 ${isOwnBubble ? 'justify-end' : ''}`}>
        {entries.map((opt) => {
          const users = msg.reactions?.[opt.key] || [];
          const reacted = users.includes(currentUserId);
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => {
                if (opt.key === 'fire' && !reacted) onConfetti();
                onToggleReaction(msg.id, opt.key);
              }}
              className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs transition-colors ${
                reacted
                  ? isOwnBubble
                    ? 'bg-white/25 text-white'
                    : 'bg-[var(--accent)]/20 text-[var(--accent)]'
                  : isOwnBubble
                    ? 'bg-black/15 text-white/90 hover:bg-black/25'
                    : 'bg-slate-200/70 text-slate-700 hover:bg-slate-300/70 dark:bg-white/[0.08] dark:text-slate-200'
              }`}
            >
              <span>{opt.emoji}</span>
              <span className="font-mono text-[11px] tabular-nums">{users.length}</span>
            </button>
          );
        })}
      </div>
    );
  };

  const renderHoverActions = (msg: MessageDoc) => {
    const isOwn = msg.authorId === currentUserId;
    return (
      <div
        className={`absolute -top-3.5 z-10 hidden items-center gap-0.5 rounded-lg border border-slate-200 bg-white p-0.5 shadow-md group-hover:flex dark:border-purple-500/25 dark:bg-[#1C1436] ${
          viewMode === 'telegram' && isOwn ? 'left-2' : 'right-2'
        }`}
      >
        <div className="relative">
          <button
            type="button"
            onClick={() => setActiveReactionMsgId((cur) => (cur === msg.id ? null : msg.id))}
            title="Reaksiya"
            className="flex h-7 w-7 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 dark:text-purple-200/70 dark:hover:bg-purple-500/20"
          >
            <Smile className="h-3.5 w-3.5" />
          </button>
          {activeReactionMsgId === msg.id ? (
            <div className="absolute top-8 right-0 z-30 flex items-center gap-0.5 rounded-lg border border-slate-200 bg-white p-1 shadow-lg dark:border-purple-500/25 dark:bg-[#1C1436]">
              {REACTION_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    onToggleReaction(msg.id, opt.key);
                    setActiveReactionMsgId(null);
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-sm hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  {opt.emoji}
                </button>
              ))}
            </div>
          ) : null}
        </div>
        {canSend ? (
          <button
            type="button"
            onClick={() => {
              setEditingMsg(null);
              setReplyTo(msg);
              textareaRef.current?.focus();
            }}
            title="Javob berish"
            className="flex h-7 w-7 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/10"
          >
            <Reply className="h-3.5 w-3.5" />
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => onForwardMessage(msg)}
          title="Uzatish"
          className="flex h-7 w-7 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/10"
        >
          <Forward className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onTogglePin(msg.id)}
          title={msg.pinned ? 'Qadoqdan chiqarish' : 'Qadash'}
          className={`flex h-7 w-7 items-center justify-center rounded-md hover:bg-slate-100 dark:hover:bg-white/10 ${msg.pinned ? 'text-[var(--accent)]' : 'text-slate-500 dark:text-slate-400'}`}
        >
          <Pin className="h-3.5 w-3.5" />
        </button>
        {isOwn && msg.kind === 'text' ? (
          <button
            type="button"
            onClick={() => {
              setReplyTo(null);
              setEditingMsg(msg);
              setDraft(msg.text);
              textareaRef.current?.focus();
            }}
            title="Tahrirlash"
            className="flex h-7 w-7 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/10"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        ) : null}
        {isOwn || canManage ? (
          <button
            type="button"
            onClick={() => onDeleteMessage(msg.id)}
            title="O‘chirish"
            className="flex h-7 w-7 items-center justify-center rounded-md text-slate-500 hover:bg-rose-500/10 hover:text-rose-500 dark:text-slate-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>
    );
  };

  const renderMessageContent = (msg: MessageDoc, isOwnBubble: boolean) => (
    <>
      {msg.forwardedFrom ? (
        <div className={`mb-1 flex items-center gap-1 text-[11px] font-medium opacity-80`}>
          <Forward className="h-3 w-3" /> Uzatilgan: {msg.forwardedFrom}
        </div>
      ) : null}
      {msg.kind === 'system' ? (
        <div className="mb-1 text-[11px] font-bold tracking-wide text-amber-300">
          Rasmiy e’lon
        </div>
      ) : null}
      {msg.kind === 'sticker' && msg.attachment ? (
        <button
          type="button"
          onClick={() => setLightbox({ url: msg.attachment!.url, name: msg.text || 'Stiker' })}
          className="block transition-transform hover:scale-105"
          title={msg.text || 'Stiker'}
        >
          <img
            src={msg.attachment.url}
            alt={msg.text || 'Stiker'}
            loading="lazy"
            className="h-32 w-32 object-contain drop-shadow-lg sm:h-40 sm:w-40"
          />
        </button>
      ) : msg.kind === 'krujok' && msg.attachment ? (
        <KrujokBubble attachment={msg.attachment} />
      ) : msg.kind === 'voice' && msg.attachment ? (
        <VoiceMessageBubble attachment={msg.attachment} isOwnBubble={isOwnBubble} />
      ) : msg.kind === 'file' && msg.attachment ? (
        <div className="space-y-1.5">
          <FileAttachmentCard
            attachment={msg.attachment}
            isOwnBubble={isOwnBubble}
            onOpenImage={(url, name) => setLightbox({ url, name })}
          />
          {msg.text ? <MessageText text={msg.text} isOwnBubble={isOwnBubble} /> : null}
        </div>
      ) : msg.kind === 'poll' && msg.poll ? (
        <PollCard
          poll={msg.poll}
          currentUserId={currentUserId}
          isOwnBubble={isOwnBubble}
          onVote={(optId) => onVotePoll(msg.id, optId)}
        />
      ) : (
        <MessageText text={msg.text} isOwnBubble={isOwnBubble} />
      )}
    </>
  );

  return (
    <div
      className="relative flex h-full min-w-0 flex-1 flex-col bg-white dark:bg-[#110C22]"
      onDragOver={(e) => {
        e.preventDefault();
        if (canSend) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      {/* Drag & drop overlay */}
      {dragging ? (
        <div className="pointer-events-none absolute inset-3 z-40 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--accent)] bg-[var(--accent)]/10 backdrop-blur-xs">
          <Upload className="h-10 w-10 text-[var(--accent)]" />
          <div className="mt-2 font-display text-base font-bold text-[var(--accent)]">
            Faylni shu yerga tashlang
          </div>
        </div>
      ) : null}

      {/* Header */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-slate-200/80 px-4 dark:border-purple-500/15 dark:bg-[#100B21]/90">
        <div className="flex min-w-0 items-center gap-2.5">
          {onBackMobile ? (
            <button
              type="button"
              onClick={onBackMobile}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-black/5 sm:hidden dark:text-slate-300"
            >
              <ArrowLeft className="h-4.5 w-4.5" />
            </button>
          ) : null}
          {headerKind === 'saved' ? (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-white">
              <Bookmark className="h-4 w-4" />
            </div>
          ) : headerKind === 'dm' && headerUser ? (
            <button type="button" onClick={() => onInspectUser(headerUser)}>
              <Avatar
                name={headerUser.displayName}
                src={headerUser.photoURL}
                animatedPreset={headerUser.animatedAvatar}
                decoration={headerUser.avatarDecoration}
                shape={headerUser.avatarShape}
                size="sm"
                status={headerUser.status}
              />
            </button>
          ) : headerKind === 'announcement' ? (
            <Radio className="h-4.5 w-4.5 shrink-0 text-[var(--accent)]" />
          ) : (
            <Hash className="h-4.5 w-4.5 shrink-0 text-slate-400" />
          )}
          <div className="min-w-0">
            <h2 className="flex items-center gap-1.5 truncate text-sm font-bold leading-tight text-slate-900 dark:text-white">
              <span
                className={`truncate ${
                  headerKind === 'dm' && headerUser
                    ? getNameStyleClass(headerUser.nameFont, headerUser.nameEffect)
                    : 'font-display'
                }`}
              >
                {title}
              </span>
              {headerKind === 'dm' && headerUser?.clanBadge ? (
                <ClanBadge badgeId={headerUser.clanBadge} badgeTag={headerUser.badgeTag} size="xs" />
              ) : null}
            </h2>
            {typingNames.length > 0 ? (
              <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-[var(--accent)]">
                <span>{typingNames.slice(0, 2).join(', ')} yozmoqda</span>
                <span className="inline-flex gap-0.5">
                  <span className="typing-dot h-1 w-1 rounded-full bg-current" />
                  <span className="typing-dot h-1 w-1 rounded-full bg-current" />
                  <span className="typing-dot h-1 w-1 rounded-full bg-current" />
                </span>
              </p>
            ) : subtitle ? (
              <p className="truncate text-[11.5px] text-slate-500 dark:text-slate-400">{subtitle}</p>
            ) : null}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden items-center gap-0.5 rounded-lg bg-slate-100 p-0.5 md:flex dark:bg-[#090612]">
            <button
              type="button"
              onClick={() => onToggleViewMode('telegram')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                viewMode === 'telegram'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-[#231747] dark:text-white'
                  : 'text-slate-500 dark:text-purple-200/60'
              }`}
            >
              Telegram
            </button>
            <button
              type="button"
              onClick={() => onToggleViewMode('discord')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                viewMode === 'discord'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-[#231747] dark:text-white'
                  : 'text-slate-500 dark:text-purple-200/60'
              }`}
            >
              Discord
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setSearchOpen((v) => !v);
              if (searchOpen) setSearchQuery('');
            }}
            title="Qidirish"
            className={`flex h-8 w-8 items-center justify-center rounded-lg ${searchOpen ? 'bg-[var(--accent)]/15 text-[var(--accent)]' : 'text-slate-500 hover:bg-black/5 dark:text-slate-400 dark:hover:bg-white/10'}`}
          >
            <Search className="h-4 w-4" />
          </button>

          {onOpenCustomize ? (
            <button
              type="button"
              onClick={onOpenCustomize}
              title="Chat foni va bezaklari"
              className="hidden h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-black/5 sm:flex dark:text-slate-400 dark:hover:bg-white/10"
            >
              <Palette className="h-4 w-4" />
            </button>
          ) : null}

          {showMembersToggle && onToggleMembers ? (
            <button
              type="button"
              onClick={onToggleMembers}
              title="A’zolar"
              className={`hidden h-8 w-8 items-center justify-center rounded-lg xl:flex ${membersOpen ? 'bg-[var(--accent)]/15 text-[var(--accent)]' : 'text-slate-500 hover:bg-black/5 dark:text-slate-400 dark:hover:bg-white/10'}`}
            >
              <Users className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      </header>

      {searchOpen ? (
        <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2 dark:border-purple-500/15 dark:bg-[#140E2A]">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="text"
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Xabar, fayl yoki so‘rovnoma qidirish..."
            className="w-full bg-transparent text-sm focus:outline-none"
          />
          <button type="button" onClick={() => { setSearchOpen(false); setSearchQuery(''); }}>
            <X className="h-4 w-4 text-slate-400" />
          </button>
        </div>
      ) : null}

      {latestPinned ? (
        <button
          type="button"
          onClick={() => jumpToMessage(latestPinned.id)}
          className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200/80 bg-slate-50 px-4 py-2 text-left hover:bg-slate-100 dark:border-purple-500/15 dark:bg-[#140E2A] dark:hover:bg-[#1C1436]"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <Pin className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-[var(--accent)]">
                Qadalgan xabar · {usersById.get(latestPinned.authorId)?.displayName || 'Admin'}
              </div>
              <div className="truncate text-xs text-slate-600 dark:text-slate-300">
                {latestPinned.text || latestPinned.attachment?.name || latestPinned.poll?.question || 'Media xabar'}
              </div>
            </div>
          </div>
          {pinnedMessages.length > 1 ? (
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">{pinnedMessages.length}</span>
          ) : null}
        </button>
      ) : null}

      {/* Feed */}
      <div
        className={`chat-scroll flex-1 overflow-y-auto px-4 py-4 ${
          CHAT_WALLPAPERS.find((w) => w.id === currentUser?.chatWallpaper)?.className || ''
        } ${
          currentUser?.fontSize === 'sm'
            ? 'text-[13px]'
            : currentUser?.fontSize === 'lg'
              ? 'text-[16px]'
              : 'text-[14.5px]'
        }`}
        onClick={() => setActiveReactionMsgId(null)}
      >
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="flex animate-pulse items-start gap-3">
                <div className="h-9 w-9 rounded-full bg-slate-200 dark:bg-white/10" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-28 rounded bg-slate-200 dark:bg-white/10" />
                  <div className="h-4 w-2/3 rounded bg-slate-200 dark:bg-white/10" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredMessages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent)]/12 text-[var(--accent)]">
              <MessageSquare className="h-6 w-6" />
            </div>
            <h3 className="mt-3 font-display text-base font-bold">
              {searchQuery ? 'Hech narsa topilmadi' : 'Birinchi xabarni yuboring'}
            </h3>
            <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
              Matn, fayl, golosovoy, video krujok, so‘rovnoma yoki `/confetti`, `/dice` buyrug‘idan foydalaning.
            </p>
          </div>
        ) : (
          <div className="mx-auto flex w-full max-w-4xl flex-col gap-1">
            {filteredMessages.map((msg, idx) => {
              const prev = idx > 0 ? filteredMessages[idx - 1] : null;
              const showDate = !prev || !sameDay(prev.createdAt, msg.createdAt);
              const grouped =
                !showDate &&
                Boolean(prev) &&
                prev!.authorId === msg.authorId &&
                isWithinFiveMinutes(prev!.createdAt, msg.createdAt);
              const author = usersById.get(msg.authorId);
              const authorName = author?.displayName || 'Foydalanuvchi';
              const nameStyle = getNameStyleClass(author?.nameFont, author?.nameEffect);
              const hasEffect = Boolean(author?.nameEffect && author.nameEffect !== 'solid');
              const isOwn = msg.authorId === currentUserId;
              const isKrujok = msg.kind === 'krujok';
              const isSticker = msg.kind === 'sticker';
              const isBorderless = isKrujok || isSticker;
              const isHighlighted = highlightedId === msg.id;

              return (
                <div key={msg.id}>
                  {showDate ? (
                    <div className="my-4 flex items-center justify-center gap-3">
                      <div className="h-px flex-1 bg-slate-200 dark:bg-white/[0.06]" />
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {formatDateSeparator(msg.createdAt)}
                      </span>
                      <div className="h-px flex-1 bg-slate-200 dark:bg-white/[0.06]" />
                    </div>
                  ) : null}

                  {viewMode === 'telegram' ? (
                    <div
                      id={`msg-${msg.id}`}
                      className={`group relative flex ${isOwn ? 'justify-end' : 'justify-start'} ${grouped ? 'mt-0.5' : 'mt-2.5'} rounded-xl ${isHighlighted ? 'bg-[var(--accent)]/15 py-1' : ''}`}
                    >
                      {!isOwn ? (
                        <div className="mr-2 w-8 shrink-0 self-end">
                          {!grouped && author ? (
                            <button type="button" onClick={() => onInspectUser(author)}>
                              <Avatar
                                name={author.displayName}
                                src={author.photoURL}
                                animatedPreset={author.animatedAvatar}
                                decoration={author.avatarDecoration}
                                shape={author.avatarShape}
                                size="sm"
                              />
                            </button>
                          ) : null}
                        </div>
                      ) : null}

                      <div
                        className={`relative max-w-[82%] sm:max-w-[68%] ${
                          isBorderless
                            ? 'p-1'
                            : msg.kind === 'system'
                              ? 'rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-slate-900 dark:text-white'
                              : isOwn
                                ? currentUser?.bubbleStyle === 'sharp'
                                  ? 'rounded-lg rounded-br-none bg-[var(--accent)] px-3.5 py-2 text-white'
                                  : currentUser?.bubbleStyle === 'soft'
                                    ? 'rounded-3xl rounded-br-lg bg-[var(--accent)]/90 px-4 py-2 text-white'
                                    : currentUser?.bubbleStyle === 'glass'
                                      ? 'rounded-2xl rounded-br-md border border-white/25 bg-white/15 px-3.5 py-2 text-white backdrop-blur-md'
                                      : currentUser?.bubbleStyle === 'gradient'
                                        ? 'rounded-2xl rounded-br-md bg-gradient-to-r from-[#7C3AED] to-[#C026D3] px-3.5 py-2 text-white shadow-md shadow-purple-700/25'
                                        : 'rounded-2xl rounded-br-md bg-gradient-to-r from-[#7C3AED] to-[#A855F7] px-3.5 py-2 text-white shadow-sm shadow-purple-700/20'
                                : currentUser?.bubbleStyle === 'sharp'
                                  ? 'rounded-lg rounded-bl-none bg-slate-100 px-3.5 py-2 text-slate-900 dark:border dark:border-purple-500/15 dark:bg-[#1C1436] dark:text-slate-100'
                                  : currentUser?.bubbleStyle === 'glass'
                                    ? 'rounded-2xl rounded-bl-md border border-white/15 bg-black/35 px-3.5 py-2 text-white backdrop-blur-md'
                                    : 'rounded-2xl rounded-bl-md bg-slate-100 px-3.5 py-2 text-slate-900 dark:border dark:border-purple-500/15 dark:bg-[#1C1436] dark:text-slate-100'
                        }`}
                      >
                        {renderHoverActions(msg)}

                        {!isOwn && !grouped && !isBorderless ? (
                          <button
                            type="button"
                            onClick={() => author && onInspectUser(author)}
                            className="mb-0.5 flex items-center gap-1 text-xs font-bold"
                          >
                            <span className={`leading-tight ${nameStyle} ${hasEffect ? '' : 'text-[var(--accent)]'}`}>{authorName}</span>
                            {author?.clanBadge ? <ClanBadge badgeId={author.clanBadge} size="xs" /> : null}
                            {author?.isVerified ? <BadgeCheck className="h-3.5 w-3.5 text-[#A78BFA]" /> : null}
                            {author?.isPremium ? <Crown className="h-3 w-3 text-amber-500" /> : null}
                          </button>
                        ) : null}

                        {msg.replyToId ? (
                          <button
                            type="button"
                            onClick={() => jumpToMessage(msg.replyToId)}
                            className={`mb-1.5 block w-full rounded-lg px-2.5 py-1.5 text-left text-xs ${isOwn && !isBorderless ? 'bg-black/15 text-white' : 'bg-black/5 dark:bg-white/[0.06]'}`}
                          >
                            <div className="font-semibold">{msg.replyToAuthor}</div>
                            <div className="truncate opacity-80">{msg.replyToText}</div>
                          </button>
                        ) : null}

                        {renderMessageContent(msg, isOwn && !isBorderless && msg.kind !== 'system')}

                        <div
                          className={`mt-1 flex items-center justify-end gap-1.5 text-[10.5px] tabular-nums ${
                            isOwn && !isBorderless && msg.kind !== 'system'
                              ? 'text-white/80'
                              : 'text-slate-400'
                          }`}
                        >
                          {msg.pinned ? <Pin className="h-2.5 w-2.5" /> : null}
                          {msg.edited ? <span>tahrirlangan</span> : null}
                          <span className="font-mono">{formatTime(msg.createdAt)}</span>
                        </div>
                        {renderReactions(msg, isOwn && !isBorderless && msg.kind !== 'system')}
                      </div>
                    </div>
                  ) : (
                    <div
                      id={`msg-${msg.id}`}
                      className={`group relative flex items-start gap-3 rounded-lg px-2.5 hover:bg-slate-100/80 dark:hover:bg-white/[0.03] ${
                        grouped || currentUser?.compactMode ? 'py-0.5' : 'mt-2.5 py-1.5'
                      } ${isHighlighted ? 'bg-[var(--accent)]/15' : ''}`}
                    >
                      {renderHoverActions(msg)}
                      <div className="w-10 shrink-0 pt-0.5">
                        {!grouped && author && !currentUser?.compactMode ? (
                          <button type="button" onClick={() => onInspectUser(author)}>
                            <Avatar
                              name={author.displayName}
                              src={author.photoURL}
                              animatedPreset={author.animatedAvatar}
                              decoration={author.avatarDecoration}
                              shape={author.avatarShape}
                              size="md"
                            />
                          </button>
                        ) : (
                          <span className="hidden font-mono text-[10px] text-slate-400 tabular-nums group-hover:block">
                            {formatTime(msg.createdAt)}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        {msg.replyToId ? (
                          <button
                            type="button"
                            onClick={() => jumpToMessage(msg.replyToId)}
                            className="mb-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
                          >
                            <Reply className="h-3 w-3" />
                            <span className="font-semibold">{msg.replyToAuthor}</span>
                            <span className="truncate opacity-80">{msg.replyToText}</span>
                          </button>
                        ) : null}
                        {!grouped ? (
                          <div className="mb-0.5 flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => author && onInspectUser(author)}
                              className={`text-sm font-bold leading-tight ${nameStyle} ${hasEffect ? '' : 'text-slate-900 dark:text-white'}`}
                            >
                              {authorName}
                            </button>
                            {author?.clanBadge ? (
                              <ClanBadge badgeId={author.clanBadge} badgeTag={author.badgeTag} size="xs" />
                            ) : null}
                            {author?.isVerified ? <BadgeCheck className="h-3.5 w-3.5 text-[#A78BFA]" /> : null}
                            {author?.isPremium ? <Crown className="h-3.5 w-3.5 text-amber-500" /> : null}
                            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                              {formatTime(msg.createdAt)}
                            </span>
                            {msg.pinned ? <Pin className="h-3 w-3 text-[var(--accent)]" /> : null}
                            {msg.edited ? <span className="text-[11px] text-slate-400">· tahrirlangan</span> : null}
                          </div>
                        ) : null}
                        {renderMessageContent(msg, false)}
                        {renderReactions(msg, false)}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Composer */}
      {canSend ? (
        <div className="shrink-0 border-t border-slate-200/80 bg-white px-4 py-3 dark:border-purple-500/15 dark:bg-[#100B21]">
          <div className="mx-auto max-w-4xl">
            {replyTo || editingMsg ? (
              <div className="mb-2 flex items-center justify-between gap-2 rounded-lg bg-slate-100 px-3 py-1.5 text-xs dark:bg-[#1C1436]">
                <div className="flex min-w-0 items-center gap-2">
                  {editingMsg ? <Pencil className="h-3.5 w-3.5 text-[var(--accent)]" /> : <Reply className="h-3.5 w-3.5 text-[var(--accent)]" />}
                  <span className="font-semibold text-[var(--accent)]">
                    {editingMsg ? 'Tahrirlash' : `Javob: ${usersById.get(replyTo!.authorId)?.displayName || ''}`}
                  </span>
                  <span className="truncate text-slate-500">{editingMsg ? editingMsg.text : replyTo?.text}</span>
                </div>
                <button type="button" onClick={() => { setReplyTo(null); setEditingMsg(null); setDraft(''); }}>
                  <X className="h-4 w-4 text-slate-400" />
                </button>
              </div>
            ) : null}

            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFilePick(f);
                e.target.value = '';
              }}
            />

            {recordingVoice ? (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-rose-500">
                  <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-rose-500" />
                  <span>Golosovoy yozilmoqda</span>
                  <span className="font-mono tabular-nums">{formatDuration(voiceElapsed)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => stopVoiceRecord(true)}
                    className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-black/10 dark:text-slate-300"
                  >
                    Bekor qilish
                  </button>
                  <button
                    type="button"
                    onClick={() => stopVoiceRecord(false)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-500"
                  >
                    <Square className="h-3 w-3 fill-current" />
                    Yuborish
                  </button>
                </div>
              </div>
            ) : (
              <div className="relative flex items-end gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1.5 focus-within:border-[var(--accent)] dark:border-purple-500/20 dark:bg-[#1A1233]">
                <button
                  type="button"
                  onClick={() => {
                    setEmojiOpen((v) => !v);
                    setStickerOpen(false);
                  }}
                  title="Emoji"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-black/5 dark:text-slate-400 dark:hover:bg-white/10"
                >
                  <Smile className="h-5 w-5" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setStickerOpen((v) => !v);
                    setEmojiOpen(false);
                  }}
                  title="Stikerlar studiyasi"
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg hover:bg-black/5 dark:hover:bg-white/10 ${
                    stickerOpen ? 'text-[var(--accent)]' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <Sticker className="h-4.5 w-4.5" />
                </button>

                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  title="Fayl yoki rasm yuklash"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-black/5 disabled:opacity-40 dark:text-slate-400 dark:hover:bg-white/10"
                >
                  <Paperclip className="h-4.5 w-4.5" />
                </button>

                <button
                  type="button"
                  onClick={onOpenPollCreator}
                  title="So‘rovnoma yaratish (/poll)"
                  className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-black/5 sm:flex dark:text-slate-400 dark:hover:bg-white/10"
                >
                  <BarChart2 className="h-4.5 w-4.5" />
                </button>

                {draft.startsWith('/') && !draft.includes(' ') ? (
                  <div className="absolute bottom-14 left-0 z-30 w-72 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-white/10 dark:bg-[#222733]">
                    {SLASH_COMMANDS.filter((c) =>
                      c.cmd.toLowerCase().startsWith(draft.toLowerCase()),
                    ).map((c) => (
                      <button
                        key={c.cmd}
                        type="button"
                        onClick={() => {
                          setDraft(c.cmd);
                          textareaRef.current?.focus();
                        }}
                        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                      >
                        <span className="font-mono font-semibold text-[var(--accent)]">{c.cmd}</span>
                        <span className="truncate text-slate-500 dark:text-slate-400">{c.desc}</span>
                      </button>
                    ))}
                  </div>
                ) : null}

                {emojiOpen ? (
                  <div className="absolute bottom-14 left-0 z-30 grid w-64 grid-cols-8 gap-1 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-white/10 dark:bg-[#222733]">
                    {QUICK_EMOJIS.map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => handleDraftChange(draft + em)}
                        className="flex h-7 w-7 items-center justify-center rounded-md text-base hover:bg-slate-100 dark:hover:bg-white/10"
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                ) : null}

                {stickerOpen ? (
                  <div className="absolute bottom-14 left-0 z-30 flex w-80 max-w-[92vw] flex-col gap-2.5 rounded-2xl border border-purple-500/25 bg-white p-3 shadow-2xl dark:bg-[#140E2A]">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-xs font-bold text-slate-900 dark:text-white">
                        Stikerlar ({stickers.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => setStickerOpen(false)}
                        className="rounded-md p-0.5 text-slate-400 hover:bg-white/10"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="chat-scroll grid max-h-56 grid-cols-3 gap-2 overflow-y-auto pr-0.5">
                      {stickerLoading ? (
                        <div className="col-span-3 py-6 text-center text-xs text-slate-400">
                          Yuklanmoqda...
                        </div>
                      ) : stickers.length === 0 ? (
                        <div className="col-span-3 py-6 text-center text-xs text-slate-400">
                          Hali stikerlar yo‘q. Pastdan rasm yoki GIF yuklang!
                        </div>
                      ) : (
                        stickers.map((st) => {
                          const canDel = st.uploaderId === currentUserId || currentUser?.isAdmin;
                          return (
                            <div
                              key={st.id}
                              className="group relative flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50 p-1.5 hover:border-[var(--accent)] dark:border-white/10 dark:bg-[#0B0716]"
                            >
                              <button
                                type="button"
                                onClick={async () => {
                                  if (!onSendSticker) return;
                                  setStickerOpen(false);
                                  await onSendSticker(st);
                                }}
                                title={st.name}
                                className="flex h-20 w-full items-center justify-center overflow-hidden rounded-lg"
                              >
                                <img
                                  src={st.url}
                                  alt={st.name}
                                  loading="lazy"
                                  className="h-full w-full object-contain transition-transform group-hover:scale-105"
                                />
                              </button>
                              <span className="mt-1 w-full truncate text-center text-[10px] text-slate-500 dark:text-slate-300">
                                {st.name}
                              </span>
                              {canDel ? (
                                <button
                                  type="button"
                                  title="Stikerni o‘chirish"
                                  onClick={async (e) => {
                                    e.stopPropagation();
                                    try {
                                      await api.deleteSticker(st.id);
                                      setStickers((prev) => prev.filter((x) => x.id !== st.id));
                                    } catch {}
                                  }}
                                  className="absolute top-1 right-1 hidden rounded-full bg-black/75 p-1 text-rose-300 hover:bg-rose-600 hover:text-white group-hover:block"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              ) : null}
                            </div>
                          );
                        })
                      )}
                    </div>

                    <div className="space-y-1.5 border-t border-slate-200 pt-2 dark:border-white/10">
                      {stickerError ? (
                        <div className="text-[11px] text-rose-400">{stickerError}</div>
                      ) : null}
                      <input
                        ref={stickerFileRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          e.target.value = '';
                          if (!f) return;
                          setStickerError(null);
                          setUploadingSticker(true);
                          try {
                            const att = await api.uploadFile(f);
                            const name = (stickerName.trim() || f.name.replace(/\.[^.]+$/, '')).slice(0, 32);
                            const res = await api.createSticker({ name, fileId: att.fileId });
                            setStickers((prev) => [res.sticker, ...prev]);
                            setStickerName('');
                          } catch (err) {
                            setStickerError(err instanceof Error ? err.message : 'Stiker yuklanmadi');
                          } finally {
                            setUploadingSticker(false);
                          }
                        }}
                      />
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          maxLength={32}
                          value={stickerName}
                          onChange={(e) => setStickerName(e.target.value)}
                          placeholder="Stiker nomi..."
                          className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-purple-500/20 dark:bg-[#0B0716]"
                        />
                        <button
                          type="button"
                          disabled={uploadingSticker}
                          onClick={() => stickerFileRef.current?.click()}
                          className="btn-violet-glow inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-white disabled:opacity-50"
                        >
                          <Upload className="h-3 w-3" />
                          {uploadingSticker ? '...' : 'Qo‘shish'}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : null}

                <textarea
                  ref={textareaRef}
                  rows={1}
                  value={draft}
                  maxLength={3000}
                  onChange={(e) => handleDraftChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit();
                    } else if (e.key === 'Escape') {
                      setReplyTo(null);
                      setEditingMsg(null);
                      setEmojiOpen(false);
                    }
                  }}
                  placeholder={
                    uploading
                      ? 'Fayl yuklanmoqda...'
                      : 'Xabar yozing... (**qalin**, ||yashirin||, /poll, /dice, /confetti)'
                  }
                  className="max-h-36 flex-1 resize-none bg-transparent py-2 text-sm focus:outline-none"
                />

                {draft.trim() ? (
                  <button
                    type="button"
                    disabled={sending}
                    onClick={handleSubmit}
                    title="Yuborish"
                    className="btn-violet-glow flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={onOpenKrujokRecorder}
                      title="Video krujok yozish"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-black/5 hover:text-[var(--accent)] dark:text-purple-200/70 dark:hover:bg-purple-500/15"
                    >
                      <Video className="h-4.5 w-4.5" />
                    </button>
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={startVoiceRecord}
                      title="Golosovoy yozish"
                      className="btn-violet-glow flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white"
                    >
                      <Mic className="h-4.5 w-4.5" />
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex h-14 shrink-0 items-center justify-center border-t border-slate-200/80 bg-slate-50 px-4 text-xs text-slate-500 dark:border-purple-500/15 dark:bg-[#100B21] dark:text-purple-200/60">
          Bu translyatsiya kanali. Faqat kanal egasi yoki admin xabar joylay oladi.
        </div>
      )}

      {/* Fullscreen Image Lightbox */}
      {lightbox ? (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/88 p-6 backdrop-blur-sm"
          onClick={() => setLightbox(null)}
        >
          <div className="mb-3 flex w-full max-w-4xl items-center justify-between text-white">
            <span className="truncate text-sm font-medium">{lightbox.name}</span>
            <div className="flex items-center gap-2">
              <a
                href={lightbox.url}
                download={lightbox.name}
                onClick={(e) => e.stopPropagation()}
                className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-medium hover:bg-white/25"
              >
                Yuklab olish
              </a>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="rounded-lg bg-white/15 p-1.5 hover:bg-white/25"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
          <img
            src={lightbox.url}
            alt={lightbox.name}
            referrerPolicy="no-referrer"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82vh] max-w-full rounded-xl object-contain"
          />
        </div>
      ) : null}
    </div>
  );
}
