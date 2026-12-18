'use client';

import { Bell, Camera, LogOut, Moon, Search, Settings, Sun, TrendingUp } from 'lucide-react';
import { TIMEFRAMES } from '@/services/symbolsCatalog';
import type { AuthUser, Timeframe } from '@/types/market';

interface TopToolbarProps {
  symbol: string;
  timeframe: Timeframe;
  dark: boolean;
  sourceLabel: string;
  user: AuthUser | null;
  chartType: 'candle' | 'line';
  onSelectTimeframe: (tf: Timeframe) => void;
  onOpenSearch: () => void;
  onToggleTheme: () => void;
  onToggleChartType: () => void;
  onFitChart: () => void;
  onOpenLogin: () => void;
  onLogout: () => void;
  onSnapshot: () => void;
  onOpenSettings: () => void;
}

export default function TopToolbar({
  symbol,
  timeframe,
  dark,
  sourceLabel,
  user,
  chartType,
  onSelectTimeframe,
  onOpenSearch,
  onToggleTheme,
  onToggleChartType,
  onFitChart,
  onOpenLogin,
  onLogout,
  onSnapshot,
  onOpenSettings,
}: TopToolbarProps) {
  return (
    <header className="glass-panel col-span-full flex items-center justify-between px-3">
      <div className="flex items-center gap-1 overflow-x-auto">
        {user ? (
          <div className="mr-1 flex items-center gap-2 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-600">
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt={user.name} className="h-5 w-5 rounded-full" />
            ) : (
              <span className="grid h-5 w-5 place-items-center rounded-full bg-emerald-600 text-[10px] text-white">
                {user.name.charAt(0).toUpperCase()}
              </span>
            )}
            <span className="max-w-[90px] truncate">{user.name}</span>
            <button onClick={onLogout} title="Sign Out" className="hover:text-rose-500">
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={onOpenLogin}
            className="mr-1 rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            Sign In
          </button>
        )}

        <button
          onClick={onOpenSearch}
          className="flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-sm font-bold hover:bg-slate-500/10"
        >
          <Search className="h-3.5 w-3.5" />
          <span>{symbol}</span>
        </button>

        <div className="mx-1.5 h-5 w-px bg-slate-400/25" />

        {TIMEFRAMES.map((tf) => (
          <button
            key={tf.value}
            onClick={() => onSelectTimeframe(tf.value)}
            className={`rounded-lg px-2 py-1 text-xs font-medium transition ${
              timeframe === tf.value
                ? 'bg-blue-600/15 font-semibold text-blue-600'
                : 'hover:bg-slate-500/10'
            }`}
          >
            {tf.label}
          </button>
        ))}

        <div className="mx-1.5 h-5 w-px bg-slate-400/25" />

        <button
          onClick={onToggleChartType}
          className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium hover:bg-slate-500/10"
        >
          <TrendingUp className="h-3.5 w-3.5" />
          <span>{chartType === 'candle' ? 'Candles' : 'Line'}</span>
        </button>

        <button
          onClick={onFitChart}
          className="rounded-lg px-2 py-1 text-xs font-medium hover:bg-slate-500/10"
        >
          Fit
        </button>
      </div>

      <div className="flex items-center gap-1.5">
        <span className="hidden text-[11px] text-slate-500 md:inline">{sourceLabel}</span>
        <button onClick={onOpenSettings} className="rounded-lg p-1.5 hover:bg-slate-500/10" title="Chart Settings">
          <Settings className="h-4 w-4" />
        </button>
        <button onClick={onToggleTheme} className="rounded-lg p-1.5 hover:bg-slate-500/10" title="Toggle Theme">
          {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        <button onClick={onSnapshot} className="rounded-lg p-1.5 hover:bg-slate-500/10" title="Save PNG">
          <Camera className="h-4 w-4" />
        </button>
        <button
          onClick={onOpenLogin}
          className="flex items-center gap-1 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1 text-xs font-semibold text-white shadow-sm"
        >
          <Bell className="h-3.5 w-3.5" />
          <span>Pro</span>
        </button>
      </div>
    </header>
  );
}
