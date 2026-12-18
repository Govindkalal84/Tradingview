'use client';

import { X } from 'lucide-react';
import { getLoginUrl } from '@/services/authService';

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
}

export default function LoginModal({ open, onClose }: LoginModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="glass-panel w-[380px] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">Sign in to TradingView</h2>
          <button onClick={onClose} className="rounded-lg p-1 hover:bg-slate-500/10">
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mb-5 text-xs text-slate-500">
          Authenticate via your Spring Boot OAuth2 service
        </p>

        <div className="flex flex-col gap-3">
          <a
            href={getLoginUrl('google')}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-300/60 bg-white/90 py-2.5 text-sm font-semibold text-slate-900 shadow-sm transition hover:scale-[1.01]"
          >
            Continue with Google
          </a>
          <a
            href={getLoginUrl('linkedin')}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#0a66c2] py-2.5 text-sm font-semibold text-white shadow-sm transition hover:scale-[1.01]"
          >
            Continue with LinkedIn
          </a>
          <a
            href={getLoginUrl('github')}
            className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:scale-[1.01]"
          >
            Continue with GitHub
          </a>
        </div>
      </div>
    </div>
  );
}