'use client';

import {
  AlarmClock,
  Camera,
  CandlestickChart,
  CheckCircle2,
  FolderOpen,
  Maximize2,
  Moon,
  PlusCircle,
  Redo2,
  Rewind,
  Search,
  Settings,
  SlidersHorizontal,
  Sun,
  TrendingUp,
  Undo2,
} from 'lucide-react';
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
  onTriggerToast?: (msg: string) => void;
}

function Divider() {
  return <div className="mx-1 h-5 w-px shrink-0 bg-[#e0e3eb] dark:bg-[#2a2e39]" />;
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
  onTriggerToast,
}: TopToolbarProps) {
  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  return (
    <header className="tv-surface col-span-full flex h-[38px] min-w-0 items-center justify-between px-1.5 text-[13px] select-none">
      <div className="flex min-w-0 items-center overflow-x-auto">
        {user ? (
          <button
            onClick={onLogout}
            title={`Signed in as ${user.name} (click to sign out)`}
            className="mr-1.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#b45309] text-xs font-bold text-white"
          >
            {user.name.charAt(0).toUpperCase()}
          </button>
        ) : (
          <button
            onClick={onOpenLogin}
            title="Sign in"
            className="mr-1.5 rounded-full bg-[#131722] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#2a2e39] dark:bg-[#2962ff]"
          >
            Sign in
          </button>
        )}

        <button
          onClick={onOpenSearch}
          title="Symbol search"
          className="flex items-center gap-1.5 rounded px-2 py-1 font-bold tracking-tight hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]"
        >
          <Search className="h-3.5 w-3.5 text-[#787b86]" />
          <span>{symbol}</span>
        </button>

        <button
          onClick={onOpenSearch}
          title="Compare or Add Symbol"
          className="rounded p-1.5 text-[#787b86] hover:bg-[#f0f3fa] hover:text-[#131722] dark:hover:bg-[#2a2e39] dark:hover:text-[#d1d4dc]"
        >
          <PlusCircle className="h-4 w-4" />
        </button>

        <Divider />

        <div className="flex items-center gap-0.5">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf.value}
              onClick={() => onSelectTimeframe(tf.value)}
              className={`rounded px-2 py-1 text-[13px] transition ${
                timeframe === tf.value
                  ? 'bg-[#f0f3fa] font-semibold text-[#131722] dark:bg-[#2a2e39] dark:text-white'
                  : 'text-[#131722] hover:bg-[#f0f3fa] dark:text-[#d1d4dc] dark:hover:bg-[#2a2e39]'
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>

        <Divider />

        <button
          onClick={onToggleChartType}
          title="Chart style"
          className="flex items-center gap-1 rounded px-2 py-1 hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]"
        >
          {chartType === 'candle' ? (
            <CandlestickChart className="h-4 w-4" />
          ) : (
            <TrendingUp className="h-4 w-4" />
          )}
        </button>

        <button
          onClick={() => onTriggerToast?.('Indicators: EMA 20 & Volume active')}
          title="Indicators, metrics, and strategies"
          className="flex items-center gap-1 rounded px-2 py-1 text-[13px] hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]"
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span className="hidden lg:inline">Indicators</span>
        </button>

        <Divider />

        <button
          onClick={() => onTriggerToast?.('Price alert shortcut')}
          title="Create alert"
          className="rounded p-1.5 hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]"
        >
          <AlarmClock className="h-4 w-4" />
        </button>

        <button
          onClick={onFitChart}
          title="Reset chart view"
          className="rounded p-1.5 hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]"
        >
          <Rewind className="h-4 w-4" />
        </button>

        <Divider />

        <button
          onClick={() => onTriggerToast?.('Undo')}
          title="Undo"
          className="rounded p-1.5 text-[#787b86] hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]"
        >
          <Undo2 className="h-4 w-4" />
        </button>
        <button
          onClick={() => onTriggerToast?.('Redo')}
          title="Redo"
          className="rounded p-1.5 text-[#787b86] hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]"
        >
          <Redo2 className="h-4 w-4" />
        </button>
      </div>

      <div className="flex items-center gap-0.5">
        <span className="mr-2 hidden items-center gap-1 text-[11px] text-[#787b86] xl:inline-flex">
          <CheckCircle2 className="h-3.5 w-3.5 text-[#089981]" />
          <span>{sourceLabel}</span>
        </span>

        <button
          onClick={() => onTriggerToast?.('Layout saved locally')}
          title="Manage layouts"
          className="hidden items-center gap-1 rounded px-2 py-1 text-[13px] font-medium hover:bg-[#f0f3fa] sm:flex dark:hover:bg-[#2a2e39]"
        >
          <FolderOpen className="h-4 w-4 text-[#787b86]" />
          <span>Unnamed</span>
        </button>

        <Divider />

        <button
          onClick={onOpenSearch}
          title="Quick search"
          className="rounded p-1.5 hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]"
        >
          <Search className="h-4 w-4" />
        </button>

        <button
          onClick={onOpenSettings}
          title="Chart settings"
          className="rounded p-1.5 hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]"
        >
          <Settings className="h-4 w-4" />
        </button>

        <button
          onClick={handleFullscreen}
          title="Fullscreen mode"
          className="rounded p-1.5 hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]"
        >
          <Maximize2 className="h-4 w-4" />
        </button>

        <button
          onClick={onSnapshot}
          title="Take a snapshot"
          className="rounded p-1.5 hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]"
        >
          <Camera className="h-4 w-4" />
        </button>

        <button
          onClick={onToggleTheme}
          title="Toggle color theme"
          className="rounded p-1.5 hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]"
        >
          {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <button
          onClick={onOpenLogin}
          className="ml-1.5 rounded-full bg-[#131722] px-3.5 py-1 text-xs font-semibold text-white hover:bg-[#2a2e39] dark:bg-[#2962ff] dark:hover:bg-[#1e53e5]"
        >
          Upgrade
        </button>
      </div>
    </header>
  );
}
