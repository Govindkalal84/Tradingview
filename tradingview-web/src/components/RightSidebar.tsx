'use client';

import {
  AlarmClock,
  Calendar,
  HelpCircle,
  Layers,
  List,
  MessageSquare,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import WatchlistPanel from '@/components/WatchlistPanel';
import type { RightPanelTab } from '@/services/storageService';
import type { SymbolItem, TickerQuote } from '@/types/market';

interface RightSidebarProps {
  activeTab: RightPanelTab;
  symbols: SymbolItem[];
  quotes: Record<string, TickerQuote>;
  activeSymbol: string;
  onChangeTab: (tab: RightPanelTab) => void;
  onSelectSymbol: (symbol: string) => void;
}

const RAIL_ITEMS: { id: Exclude<RightPanelTab, null>; label: string; icon: React.ReactNode }[] = [
  { id: 'watchlist', label: 'Watchlist, details, and news', icon: <List className="h-[18px] w-[18px]" /> },
  { id: 'alerts', label: 'Alerts', icon: <AlarmClock className="h-[18px] w-[18px]" /> },
  { id: 'objects', label: 'Object tree and data window', icon: <Layers className="h-[18px] w-[18px]" /> },
  { id: 'trading', label: 'Paper trading', icon: <TrendingUp className="h-[18px] w-[18px]" /> },
];

export default function RightSidebar({
  activeTab,
  symbols,
  quotes,
  activeSymbol,
  onChangeTab,
  onSelectSymbol,
}: RightSidebarProps) {
  const toggleTab = (id: Exclude<RightPanelTab, null>) => {
    onChangeTab(activeTab === id ? null : id);
  };

  return (
    <div className="flex h-full gap-[3px]">
      {activeTab === 'watchlist' && (
        <div className="flex h-full w-[255px] flex-col xl:w-[290px]">
          <WatchlistPanel
            symbols={symbols}
            quotes={quotes}
            activeSymbol={activeSymbol}
            onSelectSymbol={onSelectSymbol}
          />
        </div>
      )}

      {activeTab === 'alerts' && (
        <aside className="tv-surface flex h-full w-[255px] flex-col p-3.5 xl:w-[290px]">
          <div className="border-b border-[#e0e3eb] pb-2 text-[13px] font-semibold dark:border-[#2a2e39]">
            Alerts
          </div>
          <p className="mt-3 text-xs text-[#787b86]">
            Price alerts and chart alert lines can be managed here.
          </p>
        </aside>
      )}

      {activeTab === 'objects' && (
        <aside className="tv-surface flex h-full w-[290px] flex-col p-3.5">
          <div className="border-b border-[#e0e3eb] pb-2 text-[13px] font-semibold dark:border-[#2a2e39]">
            Object Tree
          </div>
          <p className="mt-3 text-xs text-[#787b86]">
            Active chart drawings and indicators will appear here.
          </p>
        </aside>
      )}

      {activeTab === 'trading' && (
        <aside className="tv-surface flex h-full w-[290px] flex-col p-3.5">
          <div className="border-b border-[#e0e3eb] pb-2 text-[13px] font-semibold dark:border-[#2a2e39]">
            Paper Trading
          </div>
          <p className="mt-3 text-xs text-[#787b86]">
            Simulated order execution and open positions will appear here.
          </p>
        </aside>
      )}

      <nav className="tv-surface flex w-[45px] flex-col items-center justify-between py-2 select-none">
        <div className="flex flex-col items-center gap-1">
          {RAIL_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => toggleTab(item.id)}
                title={item.label}
                className={`grid h-9 w-9 place-items-center rounded-md transition ${
                  active
                    ? 'bg-[#f0f3fa] text-[#2962ff] dark:bg-[#2a2e39]'
                    : 'text-[#131722] hover:bg-[#f0f3fa] dark:text-[#d1d4dc] dark:hover:bg-[#2a2e39]'
                }`}
              >
                {item.icon}
              </button>
            );
          })}

          <div className="my-1.5 h-px w-6 bg-[#e0e3eb] dark:bg-[#2a2e39]" />

          <button
            onClick={() => toggleTab('objects')}
            title="AI Copilot"
            className="grid h-9 w-9 place-items-center rounded-md text-[#131722] hover:bg-[#f0f3fa] dark:text-[#d1d4dc] dark:hover:bg-[#2a2e39]"
          >
            <Sparkles className="h-[18px] w-[18px]" />
          </button>
          <button
            onClick={() => toggleTab('alerts')}
            title="Economic Calendar"
            className="grid h-9 w-9 place-items-center rounded-md text-[#131722] hover:bg-[#f0f3fa] dark:text-[#d1d4dc] dark:hover:bg-[#2a2e39]"
          >
            <Calendar className="h-[18px] w-[18px]" />
          </button>
          <button
            onClick={() => toggleTab('watchlist')}
            title="Chats"
            className="grid h-9 w-9 place-items-center rounded-md text-[#131722] hover:bg-[#f0f3fa] dark:text-[#d1d4dc] dark:hover:bg-[#2a2e39]"
          >
            <MessageSquare className="h-[18px] w-[18px]" />
          </button>
        </div>

        <button
          title="Help"
          className="grid h-9 w-9 place-items-center rounded-md text-[#787b86] hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]"
        >
          <HelpCircle className="h-[18px] w-[18px]" />
        </button>
      </nav>
    </div>
  );
}
