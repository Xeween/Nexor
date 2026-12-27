import {
  ChevronLeft,
  ChevronRight,
  Eye,
  ImagePlus,
  Plus,
  Trash2,
  Type,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../api';
import { STORY_GRADIENTS, type StoryDoc, type UserProfile } from '../types';
import { Avatar } from './Avatar';

interface StoriesBarProps {
  me: UserProfile;
  refreshTrigger?: number;
  onInspectUser?: (userId: string) => void;
}

const STORY_REACTIONS = ['❤️', '🔥', '😍', '😂', '👏', '💀'];
const STORY_DURATION_MS = 6000;

function timeAgoShort(ts: number): string {
  const diffSec = Math.max(1, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'hozirgina';
  const min = Math.floor(diffSec / 60);
  if (min < 60) return `${min} daq oldin`;
  const hr = Math.floor(min / 60);
  return `${hr} soat oldin`;
}

export function StoriesBar({ me, refreshTrigger = 0, onInspectUser }: StoriesBarProps) {
  const [stories, setStories] = useState<StoryDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  const loadStories = () => {
    api
      .getStories()
      .then((res) => setStories(res.stories || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadStories();
  }, [refreshTrigger]);

  // Group stories by author so each user gets one ring, while viewer navigates cleanly
  const authorGroups = useMemo(() => {
    const map = new Map<string, { authorId: string; stories: StoryDoc[]; hasUnviewed: boolean }>();
    for (const s of stories) {
      const existing = map.get(s.authorId);
      const unviewed = !s.viewerIds.includes(me.uid);
      if (existing) {
        existing.stories.push(s);
        if (unviewed) existing.hasUnviewed = true;
      } else {
        map.set(s.authorId, {
          authorId: s.authorId,
          stories: [s],
          hasUnviewed: unviewed,
        });
      }
    }
    return [...map.values()].sort((a, b) => {
      if (a.authorId === me.uid && b.authorId !== me.uid) return -1;
      if (b.authorId === me.uid && a.authorId !== me.uid) return 1;
      if (a.hasUnviewed !== b.hasUnviewed) return a.hasUnviewed ? -1 : 1;
      return (b.stories[0]?.createdAt || 0) - (a.stories[0]?.createdAt || 0);
    });
  }, [stories, me.uid]);

  const orderedStories = useMemo(
    () => authorGroups.flatMap((g) => g.stories),
    [authorGroups],
  );

  const openGroup = (authorId: string) => {
    const idx = orderedStories.findIndex((s) => s.authorId === authorId);
    if (idx >= 0) setViewerIndex(idx);
  };

  const handleCreated = (story: StoryDoc) => {
    setStories((prev) => [story, ...prev.filter((s) => s.id !== story.id)]);
    setCreateOpen(false);
  };

  const handleViewed = (storyId: string, viewerIds: string[]) => {
    setStories((prev) => prev.map((s) => (s.id === storyId ? { ...s, viewerIds } : s)));
  };

  const handleReacted = (storyId: string, reactions: Record<string, string>) => {
    setStories((prev) => prev.map((s) => (s.id === storyId ? { ...s, reactions } : s)));
  };

  const handleDeleted = (storyId: string) => {
    setStories((prev) => {
      const next = prev.filter((s) => s.id !== storyId);
      if (next.length === 0) setViewerIndex(null);
      return next;
    });
  };

  return (
    <>
      <section className="rounded-2xl border border-slate-200 bg-white px-4 py-3.5 dark:border-purple-500/15 dark:bg-[#140E2A]">
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Hikoyalar <span className="ml-1 font-mono text-xs font-normal text-slate-400">24 soat</span>
          </h2>
          {stories.length > 0 ? (
            <span className="font-mono text-[11px] text-slate-400">{stories.length} ta faol</span>
          ) : null}
        </div>

        <div className="chat-scroll flex items-center gap-3.5 overflow-x-auto pb-1">
          {/* Add Story button */}
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="group flex w-16 shrink-0 flex-col items-center gap-1.5 text-center"
          >
            <div className="relative flex h-14 w-14 items-center justify-center rounded-full border-2 border-dashed border-purple-400/70 bg-purple-500/10 p-0.5 transition-transform group-hover:scale-105">
              <Avatar
                name={me.displayName}
                src={me.photoURL}
                animatedPreset={me.animatedAvatar}
                shape="circle"
                size="md"
              />
              <span className="absolute -right-0.5 -bottom-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[var(--accent)] text-white dark:border-[#140E2A]">
                <Plus className="h-3 w-3" />
              </span>
            </div>
            <span className="w-full truncate text-[11px] font-semibold text-slate-700 dark:text-purple-100">
              + Hikoya
            </span>
          </button>

          {loading ? (
            [1, 2, 3].map((n) => (
              <div key={n} className="flex w-16 shrink-0 animate-pulse flex-col items-center gap-1.5">
                <div className="h-14 w-14 rounded-full bg-slate-200 dark:bg-white/10" />
                <div className="h-2.5 w-12 rounded bg-slate-200 dark:bg-white/10" />
              </div>
            ))
          ) : authorGroups.length === 0 ? (
            <div className="flex min-h-[56px] items-center px-2 text-xs text-slate-500 dark:text-purple-200/60">
              Birinchi bo‘lib rasm, GIF, video yoki matnli 24 soatlik hikoya ulashing!
            </div>
          ) : (
            authorGroups.map((group) => {
              const latest = group.stories[0];
              return (
                <button
                  key={group.authorId}
                  type="button"
                  onClick={() => openGroup(group.authorId)}
                  className="group flex w-16 shrink-0 flex-col items-center gap-1.5 text-center"
                >
                  <div
                    className={`relative rounded-full p-[2.5px] transition-transform group-hover:scale-105 ${
                      group.hasUnviewed
                        ? 'bg-gradient-to-tr from-[#7C3AED] via-[#EC4899] to-[#F59E0B] shadow-md shadow-purple-500/30'
                        : 'bg-slate-300 dark:bg-white/20'
                    }`}
                  >
                    <div className="rounded-full bg-white p-[2px] dark:bg-[#140E2A]">
                      <Avatar
                        name={latest.authorName}
                        src={latest.authorAvatar}
                        animatedPreset={latest.authorPreset}
                        shape="circle"
                        size="md"
                      />
                    </div>
                    {group.stories.length > 1 ? (
                      <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0B0716] px-1 font-mono text-[9px] font-bold text-white ring-1 ring-white/25">
                        {group.stories.length}
                      </span>
                    ) : null}
                  </div>
                  <span className="w-full truncate text-[11px] font-medium text-slate-700 dark:text-slate-200">
                    {group.authorId === me.uid ? 'Siz' : latest.authorName}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </section>

      {createOpen ? (
        <CreateStoryModal
          onClose={() => setCreateOpen(false)}
          onCreated={handleCreated}
        />
      ) : null}

      {viewerIndex !== null && orderedStories[viewerIndex] ? (
        <StoryViewerModal
          stories={orderedStories}
          index={viewerIndex}
          me={me}
          onChangeIndex={(next) => {
            if (next < 0 || next >= orderedStories.length) setViewerIndex(null);
            else setViewerIndex(next);
          }}
          onClose={() => setViewerIndex(null)}
          onViewed={handleViewed}
          onReacted={handleReacted}
          onDeleted={handleDeleted}
          onInspectUser={onInspectUser}
        />
      ) : null}
    </>
  );
}

function CreateStoryModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (story: StoryDoc) => void;
}) {
  const [mode, setMode] = useState<'media' | 'text'>('media');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [caption, setCaption] = useState('');
  const [bgGradient, setBgGradient] = useState(STORY_GRADIENTS[0]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleFile = async (file: File) => {
    setError(null);
    setUploading(true);
    try {
      const att = await api.uploadFile(file);
      setMediaUrl(att.url);
      setMediaType(file.type.startsWith('video/') ? 'video' : 'image');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fayl yuklanmadi');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (mode === 'media' && !mediaUrl) {
      setError('Avval rasm, GIF yoki video yuklang');
      return;
    }
    if (mode === 'text' && !caption.trim()) {
      setError('Hikoya matnini kiriting');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.createStory({
        mediaType: mode === 'text' ? 'text' : mediaType,
        mediaUrl: mode === 'media' ? mediaUrl : '',
        caption: caption.trim(),
        bgGradient,
      });
      onCreated(res.story);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Hikoya qo‘shilmadi');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md space-y-4 rounded-2xl border border-purple-500/25 bg-white p-5 text-slate-900 shadow-2xl dark:bg-[#140E2A] dark:text-white"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-bold">Yangi hikoya (24 soat)</h3>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-black/10 dark:hover:bg-white/10">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-[#0B0716]">
          <button
            type="button"
            onClick={() => setMode('media')}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-colors ${
              mode === 'media' ? 'bg-[var(--accent)] text-white' : 'text-slate-500 dark:text-slate-300'
            }`}
          >
            <ImagePlus className="h-3.5 w-3.5" /> Rasm / GIF / Video
          </button>
          <button
            type="button"
            onClick={() => setMode('text')}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-colors ${
              mode === 'text' ? 'bg-[var(--accent)] text-white' : 'text-slate-500 dark:text-slate-300'
            }`}
          >
            <Type className="h-3.5 w-3.5" /> Matnli karta
          </button>
        </div>

        {error ? (
          <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-500">
            {error}
          </div>
        ) : null}

        {mode === 'media' ? (
          <div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*,video/mp4,video/webm"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
                e.target.value = '';
              }}
            />
            {mediaUrl ? (
              <div className="relative h-64 overflow-hidden rounded-2xl border border-white/10 bg-black">
                {mediaType === 'video' ? (
                  <video src={mediaUrl} controls className="h-full w-full object-contain" />
                ) : (
                  <img src={mediaUrl} alt="Story preview" className="h-full w-full object-contain" />
                )}
                <button
                  type="button"
                  onClick={() => setMediaUrl('')}
                  className="absolute top-2 right-2 rounded-full bg-black/70 p-1.5 text-white hover:bg-rose-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
                className="flex h-48 w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-purple-400/50 bg-purple-500/5 text-xs font-medium text-slate-600 hover:bg-purple-500/10 dark:text-purple-200"
              >
                <Upload className="h-6 w-6 text-[var(--accent)]" />
                {uploading ? 'Yuklanmoqda...' : 'Rasm, GIF yoki video tanlang'}
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div
              className="flex h-52 items-center justify-center rounded-2xl p-6 text-center text-lg font-bold text-white shadow-inner"
              style={{ background: bgGradient }}
            >
              {caption || 'Hikoya matnini yozing...'}
            </div>
            <div className="flex flex-wrap gap-2">
              {STORY_GRADIENTS.map((grad) => (
                <button
                  key={grad}
                  type="button"
                  onClick={() => setBgGradient(grad)}
                  style={{ background: grad }}
                  className={`h-8 w-8 rounded-full transition-transform hover:scale-110 ${
                    bgGradient === grad ? 'ring-2 ring-white ring-offset-2 ring-offset-[#140E2A]' : ''
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        <input
          type="text"
          maxLength={220}
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder={mode === 'text' ? 'Hikoya matni...' : 'Qisqa izoh (ixtiyoriy)...'}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-purple-500/20 dark:bg-[#0B0716]"
        />

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-black/5 dark:text-slate-300 dark:hover:bg-white/10"
          >
            Bekor qilish
          </button>
          <button
            type="submit"
            disabled={submitting || uploading}
            className="btn-violet-glow rounded-xl px-5 py-2 text-xs font-bold text-white disabled:opacity-50"
          >
            {submitting ? 'Joylanmoqda...' : 'Hikoyani joylash'}
          </button>
        </div>
      </form>
    </div>
  );
}

function StoryViewerModal({
  stories,
  index,
  me,
  onChangeIndex,
  onClose,
  onViewed,
  onReacted,
  onDeleted,
  onInspectUser,
}: {
  stories: StoryDoc[];
  index: number;
  me: UserProfile;
  onChangeIndex: (idx: number) => void;
  onClose: () => void;
  onViewed: (storyId: string, viewerIds: string[]) => void;
  onReacted: (storyId: string, reactions: Record<string, string>) => void;
  onDeleted: (storyId: string) => void;
  onInspectUser?: (userId: string) => void;
}) {
  const story = stories[index];
  const [progress, setProgress] = useState(0);
  const [deleting, setDeleting] = useState(false);

  // Mark story viewed
  useEffect(() => {
    if (!story) return;
    if (!story.viewerIds.includes(me.uid)) {
      api
        .viewStory(story.id)
        .then((res) => onViewed(story.id, res.viewerIds))
        .catch(() => {});
    }
  }, [story?.id]);

  // Auto-advance timer for image/text stories
  useEffect(() => {
    setProgress(0);
    if (!story || story.mediaType === 'video') return;
    const start = Date.now();
    const timer = window.setInterval(() => {
      const pct = Math.min(100, ((Date.now() - start) / STORY_DURATION_MS) * 100);
      setProgress(pct);
      if (pct >= 100) {
        window.clearInterval(timer);
        onChangeIndex(index + 1);
      }
    }, 60);
    return () => window.clearInterval(timer);
  }, [story?.id, index]);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') onChangeIndex(index + 1);
      else if (e.key === 'ArrowLeft') onChangeIndex(Math.max(0, index - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index]);

  if (!story) return null;

  const canDelete = story.authorId === me.uid || me.isAdmin;
  const myReaction = story.reactions[me.uid];
  const reactionCounts = Object.values(story.reactions).reduce<Record<string, number>>((acc, em) => {
    acc[em] = (acc[em] || 0) + 1;
    return acc;
  }, {});

  const handleReact = async (emoji: string) => {
    try {
      const res = await api.reactStory(story.id, emoji);
      onReacted(story.id, res.reactions);
    } catch {}
  };

  const handleDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      await api.deleteStory(story.id);
      onDeleted(story.id);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-3 backdrop-blur-md"
      onClick={onClose}
    >
      {/* Left/Right arrows */}
      {index > 0 ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onChangeIndex(index - 1);
          }}
          className="absolute left-3 z-20 hidden rounded-full bg-white/10 p-2.5 text-white hover:bg-white/25 sm:block"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
      ) : null}

      {index < stories.length - 1 ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onChangeIndex(index + 1);
          }}
          className="absolute right-3 z-20 hidden rounded-full bg-white/10 p-2.5 text-white hover:bg-white/25 sm:block"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      ) : null}

      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex h-[min(86vh,720px)] w-full max-w-sm flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#090612] shadow-2xl"
      >
        {/* Top Progress Bars */}
        <div className="absolute top-2.5 right-3 left-3 z-20 flex gap-1">
          {stories.map((s, idx) => (
            <div key={s.id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/25">
              <div
                className="h-full rounded-full bg-white transition-all duration-75"
                style={{
                  width: idx < index ? '100%' : idx === index ? `${progress}%` : '0%',
                }}
              />
            </div>
          ))}
        </div>

        {/* Author Header */}
        <div className="absolute top-6 right-3 left-3 z-20 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              if (onInspectUser) {
                onClose();
                onInspectUser(story.authorId);
              }
            }}
            className="flex min-w-0 items-center gap-2 rounded-full bg-black/45 py-1 pr-3 pl-1 backdrop-blur-sm"
          >
            <Avatar
              name={story.authorName}
              src={story.authorAvatar}
              animatedPreset={story.authorPreset}
              decoration={story.authorDecoration}
              size="sm"
            />
            <div className="min-w-0 text-left">
              <div className="truncate text-xs font-bold text-white">{story.authorName}</div>
              <div className="text-[10px] text-white/70">{timeAgoShort(story.createdAt)}</div>
            </div>
          </button>

          <div className="flex items-center gap-1.5">
            {canDelete ? (
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                title="Hikoyani o‘chirish"
                className="rounded-full bg-black/45 p-2 text-rose-300 backdrop-blur-sm hover:bg-rose-600 hover:text-white"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            ) : null}
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-black/45 p-2 text-white backdrop-blur-sm hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Tap zones */}
        <div
          className="relative flex flex-1 items-center justify-center overflow-hidden"
          style={story.mediaType === 'text' ? { background: story.bgGradient || STORY_GRADIENTS[0] } : undefined}
        >
          <button
            type="button"
            aria-label="Oldingi"
            onClick={() => onChangeIndex(Math.max(0, index - 1))}
            className="absolute inset-y-16 left-0 z-10 w-1/3 cursor-pointer"
          />
          <button
            type="button"
            aria-label="Keyingi"
            onClick={() => onChangeIndex(index + 1)}
            className="absolute inset-y-16 right-0 z-10 w-1/3 cursor-pointer"
          />

          {story.mediaType === 'video' ? (
            <video
              key={story.id}
              src={story.mediaUrl}
              autoPlay
              playsInline
              controls
              onEnded={() => onChangeIndex(index + 1)}
              className="h-full w-full object-contain"
            />
          ) : story.mediaType === 'text' ? (
            <div className="px-7 text-center font-display text-2xl font-extrabold leading-snug text-white drop-shadow-lg">
              {story.caption}
            </div>
          ) : (
            <img
              src={story.mediaUrl}
              alt={story.caption || story.authorName}
              className="h-full w-full object-contain"
            />
          )}

          {story.mediaType !== 'text' && story.caption ? (
            <div className="pointer-events-none absolute right-4 bottom-3 left-4 rounded-xl bg-black/55 px-3 py-2 text-center text-xs text-white backdrop-blur-xs">
              {story.caption}
            </div>
          ) : null}
        </div>

        {/* Footer: Viewers & Reactions */}
        <div className="relative z-20 space-y-2 border-t border-white/10 bg-black/75 px-3 py-2.5 backdrop-blur-md">
          <div className="flex items-center justify-between text-[11px] text-white/75">
            <span className="inline-flex items-center gap-1.5 font-mono">
              <Eye className="h-3.5 w-3.5" /> {story.viewerIds.length} ko‘rdi
            </span>
            <div className="flex items-center gap-1.5">
              {Object.entries(reactionCounts).map(([em, count]) => (
                <span key={em} className="rounded-full bg-white/10 px-1.5 py-0.5 text-[10px]">
                  {em} {count}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-1">
            {STORY_REACTIONS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => handleReact(em)}
                className={`flex h-9 flex-1 items-center justify-center rounded-xl text-lg transition-transform hover:scale-115 ${
                  myReaction === em ? 'bg-purple-500/40 ring-1 ring-purple-300' : 'bg-white/10 hover:bg-white/20'
                }`}
              >
                {em}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
