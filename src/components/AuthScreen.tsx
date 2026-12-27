import {
  FileUp,
  MessageSquare,
  Mic,
  Radio,
  Shield,
  Video,
} from 'lucide-react';
import React, { useState } from 'react';
import { HERO_IMAGE_PATH } from '../constants/starterData';
import { ANIMATED_AVATAR_PRESETS, AVATAR_DECORATIONS } from '../types';
import { Avatar } from './Avatar';

interface AuthScreenProps {
  onLogin: (username: string, password: string) => Promise<void>;
  onRegister: (payload: {
    username: string;
    password: string;
    displayName: string;
    animatedAvatar: string;
    avatarDecoration: string;
  }) => Promise<void>;
  errorMessage: string | null;
}

export function AuthScreen({ onLogin, onRegister, errorMessage }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [animatedAvatar, setAnimatedAvatar] = useState('aurora');
  const [avatarDecoration, setAvatarDecoration] = useState('cosmic');
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    const cleanUser = username.trim().toLowerCase();
    if (!/^[a-z0-9_]{3,32}$/.test(cleanUser)) {
      setLocalError('Login 3–32 belgi: faqat lotin harflari, raqam va _ bo‘lishi kerak.');
      return;
    }
    if (password.length < 4) {
      setLocalError('Parol kamida 4 belgidan iborat bo‘lsin.');
      return;
    }
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await onLogin(cleanUser, password);
      } else {
        await onRegister({
          username: cleanUser,
          password,
          displayName: displayName.trim() || cleanUser,
          animatedAvatar,
          avatarDecoration,
        });
      }
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Xatolik yuz berdi');
    } finally {
      setSubmitting(false);
    }
  };

  const shownError = localError || errorMessage;

  return (
    <div className="violet-glow-bg grid min-h-screen w-full grid-cols-1 text-[#F5F3FF] lg:grid-cols-12">
      {/* Left studio hero panel */}
      <div className="relative hidden overflow-hidden border-r border-purple-500/15 lg:col-span-6 lg:flex lg:flex-col lg:justify-between">
        <img
          src={HERO_IMAGE_PATH}
          alt="Teledisc muloqot muhiti"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080512]/95 via-[#180C36]/70 to-[#0B0718]/55" />

        <div className="relative z-10 flex items-center gap-3 p-10">
          <div className="btn-violet-glow flex h-11 w-11 items-center justify-center rounded-2xl text-white">
            <MessageSquare className="h-5 w-5" />
          </div>
          <span className="font-display text-2xl font-extrabold tracking-tight text-white">
            Teledisc
          </span>
        </div>

        <div className="relative z-10 max-w-lg p-10">
          <h1
            className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-white"
            style={{ textWrap: 'balance' }}
          >
            Discord va Telegram’ning barcha kuchli tomonlari bir platformada.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-200/90">
            Hech qanday Google tekshiruvisiz — login va parol bilan darhol qo‘shiling.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/15 pt-6 text-xs text-slate-200">
            <div className="flex items-center gap-2.5">
              <Mic className="h-4 w-4 text-[#5BC4F7]" />
              <span>Golosovoy xabarlar</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Video className="h-4 w-4 text-[#5BC4F7]" />
              <span>Video krujoklar</span>
            </div>
            <div className="flex items-center gap-2.5">
              <FileUp className="h-4 w-4 text-[#5BC4F7]" />
              <span>Fayllar va rasmlar</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Radio className="h-4 w-4 text-[#5BC4F7]" />
              <span>Translyatsiya kanallari</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Shield className="h-4 w-4 text-[#5BC4F7]" />
              <span>To‘liq Admin panel</span>
            </div>
            <div className="flex items-center gap-2.5">
              <MessageSquare className="h-4 w-4 text-[#5BC4F7]" />
              <span>Animated profillar</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Login / Register panel */}
      <div className="flex flex-col items-center justify-center px-6 py-10 lg:col-span-6 lg:px-14">
        <div className="w-full max-w-md rounded-3xl border border-purple-500/25 bg-[#120C24]/90 p-7 shadow-2xl shadow-purple-950/60 backdrop-blur-xl">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-extrabold tracking-tight">
                {mode === 'register' ? 'Ro‘yxatdan o‘tish' : 'Hisobga kirish'}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Oddiy login va parol bilan darhol boshlang
              </p>
            </div>
            <Avatar
              name={displayName || username || 'TD'}
              animatedPreset={animatedAvatar}
              decoration={avatarDecoration}
              size="lg"
            />
          </div>

          {/* Mode Tabs */}
          <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-[#0F1115]">
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setLocalError(null);
              }}
              className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
                mode === 'register'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-[#222733] dark:text-white'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Yangi hisob
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setLocalError(null);
              }}
              className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
                mode === 'login'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-[#222733] dark:text-white'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Kirish
            </button>
          </div>

          {shownError ? (
            <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-600 dark:text-rose-300">
              {shownError}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Login (username)
              </label>
              <input
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                placeholder="masalan: aziz_dev"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm focus:border-[#2AABEE] focus:outline-none dark:border-white/10 dark:bg-[#0F1115]"
              />
            </div>

            {mode === 'register' ? (
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Ko‘rinadigan ism
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="masalan: Azizbek Karimov"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#2AABEE] focus:outline-none dark:border-white/10 dark:bg-[#0F1115]"
                />
              </div>
            ) : null}

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Parol
              </label>
              <input
                type="password"
                required
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Kamida 4 belgi"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#2AABEE] focus:outline-none dark:border-white/10 dark:bg-[#0F1115]"
              />
            </div>

            {mode === 'register' ? (
              <div className="space-y-2.5 pt-1">
                <div>
                  <div className="mb-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Animatsiyali avatar uslubi
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {ANIMATED_AVATAR_PRESETS.filter((p) => !p.premium).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setAnimatedAvatar(p.id)}
                        title={p.label}
                        style={{ backgroundImage: p.bg }}
                        className={`animated-avatar-bg h-8 w-8 rounded-full transition-transform ${
                          animatedAvatar === p.id
                            ? 'scale-110 ring-2 ring-purple-400 ring-offset-2 ring-offset-[#120C24]'
                            : 'opacity-75 hover:opacity-100'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <div className="mb-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Profil ramkasi (Discord Nitro uslubida)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {AVATAR_DECORATIONS.slice(0, 5).map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setAvatarDecoration(d.id)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          avatarDecoration === d.id
                            ? 'bg-[#2AABEE]/20 text-[#0284C7] dark:text-[#5BC4F7]'
                            : 'bg-slate-100 text-slate-600 dark:bg-[#0F1115] dark:text-slate-400'
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="btn-violet-glow mt-2 w-full rounded-xl py-3 text-sm font-bold text-white transition-all disabled:opacity-60"
            >
              {submitting
                ? 'Kuting...'
                : mode === 'register'
                  ? 'Hisob yaratish va kirish'
                  : 'Kirish'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
