import {
  ArrowLeft,
  Headphones,
  HeadphoneOff,
  Mic,
  MicOff,
  PhoneOff,
  Volume2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { VoiceParticipant } from '../types';
import { Avatar } from './Avatar';

interface VoiceRoomViewProps {
  channelName: string;
  topic?: string;
  participants: VoiceParticipant[];
  isJoinedHere: boolean;
  muted: boolean;
  deafened: boolean;
  onBackMobile?: () => void;
  onJoin: () => void;
  onLeave: () => void;
  onToggleMute: () => void;
  onToggleDeafen: () => void;
}

export function VoiceRoomView({
  channelName,
  topic,
  participants,
  isJoinedHere,
  muted,
  deafened,
  onBackMobile,
  onJoin,
  onLeave,
  onToggleMute,
  onToggleDeafen,
}: VoiceRoomViewProps) {
  const [micLevel, setMicLevel] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);

  useEffect(() => {
    if (!isJoinedHere || muted || deafened) {
      setMicLevel(0);
      return;
    }
    let cancelled = false;
    let stream: MediaStream | null = null;
    let audioCtx: AudioContext | null = null;
    let rafId = 0;

    async function startMeter() {
      try {
        if (!navigator.mediaDevices?.getUserMedia) return;
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        setMicError(null);
        audioCtx = new AudioContext();
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          if (cancelled) return;
          analyser.getByteFrequencyData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i += 1) sum += data[i];
          setMicLevel(Math.min(1, sum / data.length / 60));
          rafId = requestAnimationFrame(tick);
        };
        tick();
      } catch {
        setMicError('Mikrofon ruxsati berilmadi — faqat tinglovchi sifatida ulandingiz.');
      }
    }
    startMeter();
    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (stream) stream.getTracks().forEach((t) => t.stop());
      if (audioCtx) audioCtx.close().catch(() => {});
    };
  }, [isJoinedHere, muted, deafened]);

  return (
    <div className="flex h-full min-w-0 flex-1 flex-col bg-[#0B0E14] text-white">
      <header className="flex h-14 shrink-0 items-center gap-2.5 border-b border-white/[0.08] px-4">
        {onBackMobile ? (
          <button type="button" onClick={onBackMobile} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 sm:hidden">
            <ArrowLeft className="h-4.5 w-4.5" />
          </button>
        ) : null}
        <Volume2 className="h-4.5 w-4.5 text-emerald-400" />
        <div className="min-w-0">
          <h2 className="truncate font-display text-sm font-bold">{channelName}</h2>
          {topic ? <p className="truncate text-[11.5px] text-slate-400">{topic}</p> : null}
        </div>
      </header>

      <div className="flex flex-1 flex-col items-center justify-center p-6">
        {participants.length === 0 ? (
          <div className="max-w-sm text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
              <Volume2 className="h-7 w-7" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold">Xona hozircha bo‘sh</h3>
            <p className="mt-1.5 text-sm text-slate-400">Ovozli xonaga qo‘shiling va jamoa bilan suhbatlashing.</p>
          </div>
        ) : (
          <div className="grid w-full max-w-3xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {participants.map((p) => {
              const speaking = isJoinedHere && !muted && !deafened && micLevel > 0.22;
              return (
                <div
                  key={p.uid}
                  className={`flex flex-col items-center justify-center rounded-2xl border bg-[#141821] p-6 transition-colors ${speaking ? 'border-emerald-400 shadow-lg shadow-emerald-500/15' : 'border-white/[0.08]'}`}
                >
                  <Avatar
                    name={p.displayName}
                    src={p.photoURL}
                    animatedPreset={p.animatedAvatar}
                    decoration={p.avatarDecoration}
                    size="xl"
                  />
                  <div className="mt-3 truncate text-sm font-semibold text-white">{p.displayName}</div>
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                    {p.deafened ? (
                      <>
                        <HeadphoneOff className="h-3.5 w-3.5 text-rose-400" />
                        <span>Ovoz o‘chiq</span>
                      </>
                    ) : p.muted ? (
                      <>
                        <MicOff className="h-3.5 w-3.5 text-rose-400" />
                        <span>Mikrofon o‘chiq</span>
                      </>
                    ) : (
                      <>
                        <Mic className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Xonada faol</span>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {micError ? <p className="mt-4 max-w-md text-center text-xs text-amber-300">{micError}</p> : null}

        <div className="mt-8 flex items-center gap-3">
          {!isJoinedHere ? (
            <button
              type="button"
              onClick={onJoin}
              className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-500"
            >
              Ovozli xonaga qo‘shilish
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onToggleMute}
                className={`flex h-12 w-12 items-center justify-center rounded-full ${muted ? 'bg-rose-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}
              >
                {muted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
              </button>
              <button
                type="button"
                onClick={onToggleDeafen}
                className={`flex h-12 w-12 items-center justify-center rounded-full ${deafened ? 'bg-rose-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}
              >
                {deafened ? <HeadphoneOff className="h-5 w-5" /> : <Headphones className="h-5 w-5" />}
              </button>
              <button
                type="button"
                onClick={onLeave}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-600 text-white hover:bg-rose-500"
              >
                <PhoneOff className="h-5 w-5" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
