import React from 'react';
import { RefreshCw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    let readable = error.message || 'Kutilmagan xatolik yuz berdi.';
    try {
      const parsed = JSON.parse(readable);
      if (parsed?.error) readable = parsed.error;
    } catch {
      // Keep original message
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error): void {
    console.error('Application ErrorBoundary:', error);
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex h-full min-h-screen w-full items-center justify-center bg-[#F4F6F9] p-6 text-[#0F172A] dark:bg-[#0F1115] dark:text-[#F1F5F9]">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 dark:border-white/10 dark:bg-[#1A1E27]">
            <h1 className="font-display text-xl font-bold tracking-tight">
              Xatolik yuz berdi
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Ilovada texnik uzilish kuzatildi. Sahifani qayta yuklab ko‘ring.
            </p>
            <p className="mt-4 rounded-lg bg-slate-100 p-3 font-mono text-xs text-slate-700 break-words dark:bg-black/30 dark:text-slate-300">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#2AABEE] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1E96D1]"
            >
              <RefreshCw className="h-4 w-4" />
              Qayta yuklash
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
