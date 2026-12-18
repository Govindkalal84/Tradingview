'use client';

import { useState } from 'react';
import {
  AlarmClock,
  BarChart3,
  Camera,
  CandlestickChart,
  ChevronDown,
  FolderOpen,
  Hexagon,
  Lightbulb,
  Maximize2,
  Moon,
  PlusCircle,
  Redo2,
  Rewind,
  Search,
  SlidersHorizontal,
  Sun,
  TrendingUp,
  Undo2,
} from 'lucide-react';
import { TIMEFRAMES } from '@/services/symbolsCatalog';
import type { ChartStyleType } from '@/types/chartTools';
import type { AuthUser, Timeframe } from '@/types/market';

interface TopToolbarProps {
  symbol: string;
  timeframe: Timeframe;
  dark: boolean;
  sourceLabel: string;
  user: AuthUser | null;
  chartType: ChartStyleType;
  layoutName: string;
  compareSymbol: string | null;
  replayActive: boolean;
  canUndo: boolean;
  canRedo: boolean;
  onSelectTimeframe: (tf: Timeframe) => void;
  onOpenSearch: () => void;
  onOpenCompare: () => void;
  onToggleTheme: () => void;
  onSelectChartType: (style: ChartStyleType) => void;
  onOpenIndicators: () => void;
  onOpenAlerts: () => void;
  onToggleReplay: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onRenameLayout: (name: string) => void;
  onOpenTrading: () => void;
  onOpenIdeas: () => void;
  onOpenLogin: () => void;
  onLogout: () => void;
  onSnapshot: () => void;
  onOpenSettings: () => void;
}

const CHART_STYLES: { id: ChartStyleType; label: string }[] = [
  { id: 'candles', label: 'Candles' },
  { id: 'hollow', label: 'Hollow candles' },
  { id: 'heikin_ashi', label: 'Heikin Ashi' },
  { id: 'bars', label: 'Bars' },
  { id: 'line', label: 'Line' },
  { id: 'area', label: 'Area' },
];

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
  layoutName,
  compareSymbol,
  replayActive,
  canUndo,
  canRedo,
  onSelectTimeframe,
  onOpenSearch,
  onOpenCompare,
  onToggleTheme,
  onSelectChartType,
  onOpenIndicators,
  onOpenAlerts,
  onToggleReplay,
  onUndo,
  onRedo,
  onRenameLayout,
  onOpenTrading,
  onOpenIdeas,
  onOpenLogin,
  onLogout,
  onSnapshot,
  onOpenSettings,
}: TopToolbarProps) {
  const [styleOpen, setStyleOpen] = useState(false);
  const [layoutOpen, setLayoutOpen] = useState(false);
  const [layoutDraft, setLayoutDraft] = useState(layoutName);

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  return (
    <header className="tv-surface relative col-span-full flex h-[38px] min-w-0 items-center justify-between px-1.5 text-[13px] select-none">
      <div className="flex min-w-0 items-center">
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
            className="mr-1.5 shrink-0 rounded-full bg-[#131722] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#2a2e39] dark:bg-[#2962ff]"
          >
            Sign in
          </button>
        )}

        <button
          onClick={onOpenSearch}
          title="Symbol search"
          className="flex shrink-0 items-center gap-1.5 rounded px-2 py-1 font-bold tracking-tight hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]"
        >
          <Search className="h-3.5 w-3.5 text-[#787b86]" />
          <span>{symbol}</span>
        </button>

        <button
          onClick={onOpenCompare}
          title={compareSymbol ? `Comparing with ${compareSymbol}` : 'Compare or Add Symbol'}
          className={`shrink-0 rounded p-1.5 transition ${
            compareSymbol
              ? 'bg-[#2962ff]/15 text-[#2962ff]'
              : 'text-[#787b86] hover:bg-[#f0f3fa] hover:text-[#131722] dark:hover:bg-[#2a2e39]'
          }`}
        >
          <PlusCircle className="h-4 w-4" />
        </button>

        <Divider />

        <div className="flex items-center gap-0.5 overflow-x-auto">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf.value}
              onClick={() => onSelectTimeframe(tf.value)}
              className={`shrink-0 rounded px-1.5 py-1 text-[12px] transition ${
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

        <div className="relative">
          <button
            onClick={() => {
              setStyleOpen((v) => !v);
              setLayoutOpen(false);
            }}
            title="Chart styles"
            className="flex items-center gap-0.5 rounded px-1.5 py-1 hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]"
          >
            {chartType === 'line' || chartType === 'area' ? (
              <TrendingUp className="h-4 w-4" />
            ) : chartType === 'bars' ? (
              <BarChart3 className="h-4 w-4" />
            ) : (
              <CandlestickChart className="h-4 w-4" />
            )}
            <ChevronDown className="h-3 w-3 text-[#787b86]" />
          </button>

          {styleOpen && (
            <div className="tv-surface absolute left-0 top-9 z-50 w-44 rounded-lg border border-[#e0e3eb] p-1 shadow-xl dark:border-[#2a2e39]">
              {CHART_STYLES.map((st) => (
                <button
                  key={st.id}
                  onClick={() => {
                    onSelectChartType(st.id);
                    setStyleOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded px-2.5 py-1.5 text-left text-xs ${
                    chartType === st.id
                      ? 'bg-[#2962ff]/12 font-semibold text-[#2962ff]'
                      : 'hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]'
                  }`}
                >
                  <span>{st.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={onOpenIndicators}
          title="Indicators, metrics, and strategies"
          className="flex shrink-0 items-center gap-1 rounded px-2 py-1 text-[12px] hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]"
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span className="hidden lg:inline">Indicators</span>
        </button>

        <Divider />

        <button
          onClick={onOpenAlerts}
          title="Create alert"
          className="shrink-0 rounded p-1.5 hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]"
        >
          <AlarmClock className="h-4 w-4" />
        </button>

        <button
          onClick={onToggleReplay}
          title="Bar Replay"
          className={`shrink-0 rounded p-1.5 transition ${
            replayActive
              ? 'bg-[#2962ff]/15 text-[#2962ff]'
              : 'hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]'
          }`}
        >
          <Rewind className="h-4 w-4" />
        </button>

        <Divider />

        <button
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo"
          className="shrink-0 rounded p-1.5 text-[#131722] hover:bg-[#f0f3fa] disabled:opacity-35 dark:text-[#d1d4dc] dark:hover:bg-[#2a2e39]"
        >
          <Undo2 className="h-4 w-4" />
        </button>
        <button
          onClick={onRedo}
          disabled={!canRedo}
          title="Redo"
          className="shrink-0 rounded p-1.5 text-[#131722] hover:bg-[#f0f3fa] disabled:opacity-35 dark:text-[#d1d4dc] dark:hover:bg-[#2a2e39]"
        >
          <Redo2 className="h-4 w-4" />
        </button>
      </div>

      <div className="flex shrink-0 items-center gap-0.5">
        <span className="mr-1.5 hidden text-[11px] text-[#787b86] 2xl:inline">{sourceLabel}</span>

        <div className="relative hidden sm:block">
          <button
            onClick={() => {
              setLayoutDraft(layoutName);
              setLayoutOpen((v) => !v);
              setStyleOpen(false);
            }}
            title="Manage layouts"
            className="flex items-center gap-1 rounded px-2 py-1 text-[12px] font-medium hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]"
          >
            <FolderOpen className="h-3.5 w-3.5 text-[#787b86]" />
            <span className="max-w-[90px] truncate">{layoutName}</span>
            <ChevronDown className="h-3 w-3 text-[#787b86]" />
          </button>

          {layoutOpen && (
            <div className="tv-surface absolute right-0 top-9 z-50 w-56 rounded-lg border border-[#e0e3eb] p-2.5 shadow-xl dark:border-[#2a2e39]">
              <p className="mb-1.5 text-[11px] font-semibold text-[#787b86]">Rename Chart Layout</p>
              <div className="flex gap-1.5">
                <input
                  value={layoutDraft}
                  onChange={(e) => setLayoutDraft(e.target.value)}
                  className="w-full rounded border border-[#e0e3eb] bg-transparent px-2 py-1 text-xs outline-none dark:border-[#2a2e39]"
                />
                <button
                  onClick={() => {
                    onRenameLayout(layoutDraft.trim() || 'Unnamed');
                    setLayoutOpen(false);
                  }}
                  className="rounded bg-[#2962ff] px-2.5 py-1 text-xs font-semibold text-white"
                >
                  Save
                </button>
              </div>
            </div>
          )}
        </div>

        <Divider />

        <button
          onClick={onOpenSettings}
          title="Chart settings"
          className="rounded p-1.5 hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]"
        >
          <Hexagon className="h-4 w-4" />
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
          onClick={onOpenIdeas}
          title="Ideas & discovery"
          className="hidden rounded p-1.5 hover:bg-[#f0f3fa] md:inline-flex dark:hover:bg-[#2a2e39]"
        >
          <Lightbulb className="h-4 w-4" />
        </button>

        <button
          onClick={onOpenTrading}
          title="Trade / Paper orders"
          className="hidden rounded px-2 py-1 text-[12px] font-medium hover:bg-[#f0f3fa] md:inline-flex dark:hover:bg-[#2a2e39]"
        >
          Trade
        </button>

        <button
          onClick={onToggleTheme}
          title="Toggle light / dark theme"
          className="rounded p-1.5 hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]"
        >
          {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <button
          onClick={onOpenLogin}
          className="ml-1 rounded-full bg-[#131722] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#2a2e39] dark:bg-[#2962ff] dark:hover:bg-[#1e53e5]"
        >
          Claim offer
        </button>
      </div>
    </header>
  );
}
