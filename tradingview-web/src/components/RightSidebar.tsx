'use client';

import { Bell, Layers, List, TrendingUp } from 'lucide-react';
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
  { id: 'watchlist', label: 'Watchlist, details & news', icon: <List className="h-4 w-4" /> },
  { id: 'alerts', label: 'Alerts', icon: <Bell className="h-4 w-4" /> },
  { id: 'objects', label: 'Object tree & data window', icon: <Layers className="h-4 w-4" /> },
  { id: 'trading', label: 'Paper trading', icon: <TrendingUp className="h-4 w-4" /> },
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
    <div className="flex h-full gap-2">
      {activeTab === 'watchlist' && (
        <div className="flex h-full w-[300px] flex-col [&>aside]:flex-1">
          <WatchlistPanel
            symbols={symbols}
            quotes={quotes}
            activeSymbol={activeSymbol}
            onSelectSymbol={onSelectSymbol}
          />
        </div>
      )}

      {activeTab === 'alerts' && (
        <aside className="glass-panel flex h-full w-[300px] flex-col p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Alerts</h3>
          <p className="mt-3 text-xs text-slate-500">
            Price alerts panel will be wired in Phase 4 (create alerts, sound notifications, and chart alert lines).
          </p>
        </aside>
      )}

      {activeTab === 'objects' && (
        <aside className="glass-panel flex h-full w-[300px] flex-col p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Object Tree</h3>
          <p className="mt-3 text-xs text-slate-500">
            Active drawings and indicators tree will be wired in Phases 2 &amp; 3.
          </p>
        </aside>
      )}

      {activeTab === 'trading' && (
        <aside className="glass-panel flex h-full w-[300px] flex-col p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Paper Trading</h3>
          <p className="mt-3 text-xs text-slate-500">
            Simulated orders, open positions, and P&amp;L panel will be wired in Phase 4.
          </p>
        </aside>
      )}

      <nav className="glass-panel flex w-11 flex-col items-center gap-1.5 py-2.5">
        {RAIL_ITEMS.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => toggleTab(item.id)}
              title={item.label}
              className={`rounded-lg p-2 transition ${
                active
                  ? 'bg-blue-600/15 text-blue-600'
                  : 'text-slate-500 hover:bg-slate-500/10'
              }`}
            >
              {item.icon}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
