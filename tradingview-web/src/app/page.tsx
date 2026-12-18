'use client';

import { useEffect, useRef, useState } from 'react';
import BottomToolbar, { type RangePreset } from '@/components/BottomToolbar';
import ChartSettingsModal from '@/components/ChartSettingsModal';
import LoginModal from '@/components/LoginModal';
import RightSidebar from '@/components/RightSidebar';
import TopToolbar from '@/components/TopToolbar';
import TradingChart, { type TradingChartHandle } from '@/components/TradingChart';
import { fetchCurrentUser, logoutUser } from '@/services/authService';
import { subscribeWatchlistQuotes } from '@/services/marketWebSocket';
import {
  DEFAULT_WORKSPACE_STATE,
  loadWorkspaceState,
  saveWorkspaceState,
  type RightPanelTab,
} from '@/services/storageService';
import { WATCHLIST_SYMBOLS } from '@/services/symbolsCatalog';
import { type ChartSettings } from '@/types/chartSettings';
import type { AuthUser, TickerQuote, Timeframe } from '@/types/market';

export default function HomePage() {
  const chartRef = useRef<TradingChartHandle>(null);

  const [hydrated, setHydrated] = useState(false);
  const [symbol, setSymbol] = useState(DEFAULT_WORKSPACE_STATE.symbol);
  const [timeframe, setTimeframe] = useState<Timeframe>(DEFAULT_WORKSPACE_STATE.timeframe);
  const [dark, setDark] = useState(DEFAULT_WORKSPACE_STATE.dark);
  const [chartType, setChartType] = useState<'candle' | 'line'>(DEFAULT_WORKSPACE_STATE.chartType);
  const [ethEnabled, setEthEnabled] = useState(DEFAULT_WORKSPACE_STATE.ethEnabled);
  const [rightTab, setRightTab] = useState<RightPanelTab>(DEFAULT_WORKSPACE_STATE.rightTab);
  const [chartSettings, setChartSettings] = useState<ChartSettings>(DEFAULT_WORKSPACE_STATE.settings);
  const [activeRange, setActiveRange] = useState<RangePreset | null>(null);

  const [sourceLabel, setSourceLabel] = useState('Connecting...');
  const [quotes, setQuotes] = useState<Record<string, TickerQuote>>({});
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const saved = loadWorkspaceState();
    setSymbol(saved.symbol);
    setTimeframe(saved.timeframe);
    setDark(saved.dark);
    setChartType(saved.chartType);
    setEthEnabled(saved.ethEnabled);
    setRightTab(saved.rightTab);
    setChartSettings(saved.settings);
    setHydrated(true);

    fetchCurrentUser().then(setUser);
    return subscribeWatchlistQuotes((quote) => {
      setQuotes((prev) => ({ ...prev, [quote.symbol]: quote }));
    });
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  useEffect(() => {
    if (!hydrated) return;
    saveWorkspaceState({
      symbol,
      timeframe,
      dark,
      chartType,
      ethEnabled,
      rightTab,
      settings: chartSettings,
    });
  }, [hydrated, symbol, timeframe, dark, chartType, ethEnabled, rightTab, chartSettings]);

  const activeItem = WATCHLIST_SYMBOLS.find((s) => s.symbol === symbol) ?? WATCHLIST_SYMBOLS[0];

  const handleToggleLogScale = () => {
    setChartSettings((prev) => ({ ...prev, logScale: !prev.logScale }));
  };

  return (
    <div className="grid h-screen w-screen grid-cols-[minmax(0,1fr)_auto] grid-rows-[38px_minmax(0,1fr)_38px] gap-[3px] overflow-hidden bg-[#e0e3eb] dark:bg-[#2a2e39]">
      <TopToolbar
        symbol={symbol}
        timeframe={timeframe}
        dark={dark}
        sourceLabel={sourceLabel}
        user={user}
        chartType={chartType}
        onSelectTimeframe={(tf) => {
          setActiveRange(null);
          setTimeframe(tf);
        }}
        onOpenSearch={() => {
          setQuery('');
          setSearchOpen(true);
        }}
        onToggleTheme={() => setDark((d) => !d)}
        onToggleChartType={() => setChartType((t) => (t === 'candle' ? 'line' : 'candle'))}
        onFitChart={() => chartRef.current?.fitContent()}
        onOpenLogin={() => setLoginOpen(true)}
        onLogout={() => {
          logoutUser();
          setUser(null);
        }}
        onSnapshot={() => chartRef.current?.takeSnapshot()}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <TradingChart
        ref={chartRef}
        symbolItem={activeItem}
        timeframe={timeframe}
        dark={dark}
        chartType={chartType}
        settings={chartSettings}
        onSourceChange={setSourceLabel}
        onToggleLogScale={handleToggleLogScale}
      />

      <RightSidebar
        activeTab={rightTab}
        symbols={WATCHLIST_SYMBOLS}
        quotes={quotes}
        activeSymbol={symbol}
        onChangeTab={setRightTab}
        onSelectSymbol={setSymbol}
      />

      <BottomToolbar
        activeRange={activeRange}
        logScale={chartSettings.logScale}
        ethEnabled={ethEnabled}
        onSelectRange={(preset) => {
          setActiveRange(preset);
          chartRef.current?.setVisibleRangePreset(preset);
        }}
        onGoToDate={(iso) => chartRef.current?.scrollToDate(iso)}
        onToggleEth={() => setEthEnabled((v) => !v)}
        onAutoScale={() => chartRef.current?.setAutoScale()}
        onToggleLogScale={handleToggleLogScale}
      />

      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />

      <ChartSettingsModal
        open={settingsOpen}
        settings={chartSettings}
        onClose={() => setSettingsOpen(false)}
        onApply={setChartSettings}
      />

      {searchOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45"
          onClick={() => setSearchOpen(false)}
        >
          <div className="tv-surface w-[480px] max-w-[94vw] overflow-hidden rounded-lg border border-[#e0e3eb] shadow-2xl dark:border-[#2a2e39]" onClick={(e) => e.stopPropagation()}>
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Symbol search (BTCUSDT, XAUUSD, EURUSD, AAPL...)"
              className="w-full border-b border-[#e0e3eb] bg-transparent px-4 py-3 text-sm outline-none dark:border-[#2a2e39]"
            />
            <div className="max-h-72 overflow-y-auto p-1.5">
              {WATCHLIST_SYMBOLS.filter(
                (s) =>
                  s.symbol.includes(query.toUpperCase()) ||
                  s.name.toUpperCase().includes(query.toUpperCase())
              ).map((s) => (
                <button
                  key={s.symbol}
                  onClick={() => {
                    setSymbol(s.symbol);
                    setSearchOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded px-3 py-2 text-left text-xs hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]"
                >
                  <span className="font-bold">{s.symbol}</span>
                  <span className="text-[#787b86]">{`${s.name} \u00B7 ${s.exchange}`}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
