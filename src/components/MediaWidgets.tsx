import {
  BarChart2,
  Download,
  FileText,
  Pause,
  Play,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { AttachmentDoc, PollDoc } from '../types';
import { formatBytes, formatDuration } from '../utils/formatting';

const WAVE_BARS = [
  35, 65, 45, 85, 55, 95, 40, 75, 60, 90, 50, 70, 30, 80, 65, 45, 85, 55, 40, 72, 58, 92, 48, 62,
];

export function VoiceMessageBubble({
  attachment,
  isOwnBubble = false,
}: {
  attachment: AttachmentDoc;
  isOwnBubble?: boolean;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(attachment.duration || 0);
  const [speed, setSpeed] = useState(1);

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
    } else {
      el.playbackRate = speed;
      el.play().catch(() => {});
    }
  };

  const cycleSpeed = () => {
    const next = speed === 1 ? 1.5 : speed === 1.5 ? 2 : 1;
    setSpeed(next);
    if (audioRef.current) audioRef.current.playbackRate = next;
  };

  const seek = (ratio: number) => {
    const el = audioRef.current;
    if (!el || !el.duration || Number.isNaN(el.duration)) return;
    el.currentTime = ratio * el.duration;
    setProgress(ratio);
  };

  return (
    <div className="flex min-w-[230px] items-center gap-3 py-1">
      <audio
        ref={audioRef}
        src={attachment.url}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setProgress(0);
        }}
        onLoadedMetadata={(e) => {
          const d = (e.currentTarget as HTMLAudioElement).duration;
          if (d && Number.isFinite(d)) setDuration(Math.round(d));
        }}
        onTimeUpdate={(e) => {
          const el = e.currentTarget as HTMLAudioElement;
          if (el.duration && Number.isFinite(el.duration)) {
            setProgress(el.currentTime / el.duration);
          }
        }}
      />

      <button
        type="button"
        onClick={togglePlay}
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-transform active:scale-95 ${
          isOwnBubble
            ? 'bg-white text-[#2AABEE]'
            : 'bg-[var(--accent)] text-white'
        }`}
      >
        {playing ? <Pause className="h-4.5 w-4.5" /> : <Play className="h-4.5 w-4.5 translate-x-0.5" />}
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex h-7 items-center gap-[2.5px]">
          {WAVE_BARS.map((h, i) => {
            const barRatio = (i + 1) / WAVE_BARS.length;
            const active = barRatio <= progress;
            return (
              <button
                key={i}
                type="button"
                aria-label="Audio pozitsiyasi"
                onClick={() => seek(barRatio)}
                style={{ height: `${h}%` }}
                className={`w-[3px] rounded-full transition-colors ${
                  active
                    ? isOwnBubble
                      ? 'bg-white'
                      : 'bg-[var(--accent)]'
                    : isOwnBubble
                      ? 'bg-white/35'
                      : 'bg-slate-400/40 dark:bg-white/20'
                }`}
              />
            );
          })}
        </div>
        <div className={`mt-1 flex items-center justify-between text-[11px] tabular-nums ${isOwnBubble ? 'text-white/80' : 'text-slate-500 dark:text-slate-400'}`}>
          <span className="font-mono">{formatDuration(playing ? progress * duration : duration)}</span>
          <button
            type="button"
            onClick={cycleSpeed}
            className="rounded px-1 font-mono text-[10px] font-semibold hover:bg-black/10"
          >
            {speed}x
          </button>
        </div>
      </div>
    </div>
  );
}

export function KrujokBubble({ attachment }: { attachment: AttachmentDoc }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(attachment.duration || 0);

  const toggle = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  };

  const radius = 104;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  return (
    <div className="relative flex h-[218px] w-[218px] items-center justify-center">
      {/* Circular playback ring */}
      <svg className="pointer-events-none absolute inset-0 -rotate-90" viewBox="0 0 218 218">
        <circle
          cx="109"
          cy="109"
          r={radius}
          fill="none"
          stroke="rgba(42, 171, 238, 0.25)"
          strokeWidth="4"
        />
        <circle
          cx="109"
          cy="109"
          r={radius}
          fill="none"
          stroke="#2AABEE"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-100"
        />
      </svg>

      <div
        onClick={toggle}
        className="group relative h-[200px] w-[200px] cursor-pointer overflow-hidden rounded-full bg-black shadow-lg"
      >
        <video
          ref={videoRef}
          src={attachment.url}
          muted={muted}
          playsInline
          preload="metadata"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => {
            setPlaying(false);
            setProgress(0);
          }}
          onLoadedMetadata={(e) => {
            const d = (e.currentTarget as HTMLVideoElement).duration;
            if (d && Number.isFinite(d)) setDuration(Math.round(d));
          }}
          onTimeUpdate={(e) => {
            const el = e.currentTarget as HTMLVideoElement;
            if (el.duration && Number.isFinite(el.duration)) {
              setProgress(el.currentTime / el.duration);
            }
          }}
          className="h-full w-full object-cover"
        />
        {!playing ? (
          <div className="absolute inset-0 flex items-center justify-center bg-black/25">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-xs">
              <Play className="h-5 w-5 translate-x-0.5" />
            </div>
          </div>
        ) : null}

        <div className="absolute bottom-2.5 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-0.5 font-mono text-[10.5px] text-white backdrop-blur-xs tabular-nums">
          <span>{formatDuration(duration)}</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setMuted((v) => !v);
            }}
            aria-label="Ovozni yoqish/o‘chirish"
          >
            {muted ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
          </button>
        </div>
      </div>
    </div>
  );
}

export function FileAttachmentCard({
  attachment,
  isOwnBubble = false,
  onOpenImage,
}: {
  attachment: AttachmentDoc;
  isOwnBubble?: boolean;
  onOpenImage: (url: string, name: string) => void;
}) {
  if (attachment.mimeType.startsWith('image/')) {
    return (
      <button
        type="button"
        onClick={() => onOpenImage(attachment.url, attachment.name)}
        className="block max-w-xs overflow-hidden rounded-xl"
      >
        <img
          src={attachment.url}
          alt={attachment.name}
          referrerPolicy="no-referrer"
          className="max-h-72 w-full object-cover transition-transform hover:scale-[1.02]"
        />
      </button>
    );
  }

  if (attachment.mimeType.startsWith('video/')) {
    return (
      <video
        src={attachment.url}
        controls
        preload="metadata"
        className="max-h-72 w-full max-w-sm rounded-xl bg-black"
      />
    );
  }

  if (attachment.mimeType.startsWith('audio/')) {
    return <VoiceMessageBubble attachment={attachment} isOwnBubble={isOwnBubble} />;
  }

  return (
    <a
      href={attachment.url}
      download={attachment.name}
      className={`flex min-w-[220px] items-center gap-3 rounded-xl p-2.5 transition-opacity hover:opacity-90 ${
        isOwnBubble ? 'bg-black/15 text-white' : 'bg-slate-200/60 text-slate-900 dark:bg-white/[0.08] dark:text-white'
      }`}
    >
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
          isOwnBubble ? 'bg-white/20 text-white' : 'bg-[var(--accent)]/15 text-[var(--accent)]'
        }`}
      >
        <FileText className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium">{attachment.name}</div>
        <div className={`font-mono text-[11px] tabular-nums ${isOwnBubble ? 'text-white/75' : 'text-slate-500 dark:text-slate-400'}`}>
          {formatBytes(attachment.size)}
        </div>
      </div>
      <Download className="h-4 w-4 shrink-0 opacity-80" />
    </a>
  );
}

export function PollCard({
  poll,
  currentUserId,
  onVote,
  isOwnBubble = false,
}: {
  poll: PollDoc;
  currentUserId: string;
  onVote: (optionId: string) => void;
  isOwnBubble?: boolean;
}) {
  const totalVotes = poll.options.reduce((sum, o) => sum + o.voterIds.length, 0);

  return (
    <div className="min-w-[240px] max-w-sm space-y-2 py-0.5">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide opacity-80">
        <BarChart2 className="h-3.5 w-3.5" />
        So‘rovnoma {poll.multiple ? '· ko‘p tanlovli' : ''}
      </div>
      <div className="font-display text-sm font-bold">{poll.question}</div>
      <div className="space-y-1.5 pt-1">
        {poll.options.map((opt) => {
          const voted = opt.voterIds.includes(currentUserId);
          const pct = totalVotes > 0 ? Math.round((opt.voterIds.length / totalVotes) * 100) : 0;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onVote(opt.id)}
              className={`relative w-full overflow-hidden rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                voted
                  ? isOwnBubble
                    ? 'border-white/60 bg-white/20'
                    : 'border-[var(--accent)] bg-[var(--accent)]/12'
                  : isOwnBubble
                    ? 'border-white/25 bg-black/10 hover:bg-black/20'
                    : 'border-slate-300/70 bg-black/5 hover:bg-black/10 dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.08]'
              }`}
            >
              <div
                style={{ width: `${pct}%` }}
                className={`absolute inset-y-0 left-0 transition-all duration-300 ${
                  isOwnBubble ? 'bg-white/20' : 'bg-[var(--accent)]/20'
                }`}
              />
              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className="truncate">{opt.text}</span>
                <span className="shrink-0 font-mono text-[11px] tabular-nums">{pct}%</span>
              </div>
            </button>
          );
        })}
      </div>
      <div className="font-mono text-[11px] opacity-75 tabular-nums">
        {totalVotes} ovoz berilgan
      </div>
    </div>
  );
}

export function KrujokRecorderModal({
  onClose,
  onRecorded,
}: {
  onClose: () => void;
  onRecorded: (blob: Blob, duration: number) => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const startedAtRef = useRef<number>(0);

  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function initCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 480, height: 480, facingMode: 'user' },
          audio: true,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch {
        setError('Kamera yoki mikrofonga ruxsat berilmadi.');
      }
    }
    initCamera();
    return () => {
      active = false;
      recorderRef.current?.stop();
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => {
      const sec = (Date.now() - startedAtRef.current) / 1000;
      setElapsed(sec);
      if (sec >= 30) {
        recorderRef.current?.stop();
      }
    }, 100);
    return () => clearInterval(timer);
  }, [recording]);

  const startRecording = () => {
    if (!streamRef.current) return;
    chunksRef.current = [];
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')
      ? 'video/webm;codecs=vp8,opus'
      : 'video/webm';
    const rec = new MediaRecorder(streamRef.current, { mimeType, videoBitsPerSecond: 450000 });
    recorderRef.current = rec;
    rec.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
    };
    rec.onstop = () => {
      const duration = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
      const blob = new Blob(chunksRef.current, { type: 'video/webm' });
      if (blob.size > 0) {
        onRecorded(blob, duration);
      }
      onClose();
    };
    startedAtRef.current = Date.now();
    setRecording(true);
    rec.start();
  };

  const stopAndSend = () => {
    recorderRef.current?.stop();
    setRecording(false);
  };

  const radius = 128;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.min(1, elapsed / 30);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/80 p-6 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative flex h-[272px] w-[272px] items-center justify-center">
          <svg className="pointer-events-none absolute inset-0 -rotate-90" viewBox="0 0 272 272">
            <circle cx="136" cy="136" r={radius} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="5" />
            <circle
              cx="136"
              cy="136"
              r={radius}
              fill="none"
              stroke={recording ? '#EF4444' : '#2AABEE'}
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - pct)}
            />
          </svg>
          <div className="h-[246px] w-[246px] overflow-hidden rounded-full bg-slate-900 shadow-2xl">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="h-full w-full scale-x-[-1] object-cover"
            />
          </div>
        </div>

        <div className="mt-4 font-mono text-sm font-semibold text-white tabular-nums">
          {error ? error : `${formatDuration(elapsed)} / 0:30`}
        </div>

        <div className="mt-5 flex items-center gap-4">
          <button
            type="button"
            onClick={onClose}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            title="Bekor qilish"
          >
            <X className="h-5 w-5" />
          </button>

          {!recording ? (
            <button
              type="button"
              disabled={Boolean(error)}
              onClick={startRecording}
              className="rounded-full bg-[#2AABEE] px-7 py-3 text-sm font-semibold text-white hover:bg-[#1E96D1] disabled:opacity-40"
            >
              Krujok yozishni boshlash
            </button>
          ) : (
            <button
              type="button"
              onClick={stopAndSend}
              className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-7 py-3 text-sm font-semibold text-white hover:bg-rose-500"
            >
              <Square className="h-4 w-4 fill-current" />
              To‘xtatish va yuborish
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
