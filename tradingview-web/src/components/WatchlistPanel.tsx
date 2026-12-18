'use client';

import type { SymbolItem, TickerQuote } from '@/types/market';

interface WatchlistPanelProps {
  symbols: SymbolItem[];
  quotes: Record<string, TickerQuote>;
  activeSymbol: string;
  onSelectSymbol: (symbol: string) => void;
}

function formatPx(n: number): string {
  if (n >= 1000) return n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (n >= 10) return n.toFixed(2);
  return n.toFixed(4);
}

export default function WatchlistPanel({
  symbols,
  quotes,
  activeSymbol,
  onSelectSymbol,
}: WatchlistPanelProps) {
  const activeMeta = symbols.find((s) => s.symbol === activeSymbol) ?? symbols[0];
  const activeQuote = quotes[activeSymbol];

  const span = activeQuote ? Math.max(activeQuote.high24h - activeQuote.low24h, 0.0001) : 1;
  const pctPos = activeQuote
    ? Math.min(100, Math.max(0, ((activeQuote.last - activeQuote.low24h) / span) * 100))
    : 50;

  return (
    <aside className="glass-panel flex flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-400/20 px-3.5 py-2.5 text-xs font-bold">
        <span>Watchlist (Crypto · Gold · Forex · Stocks)</span>
      </div>

      <div className="grid grid-cols-[1.3fr_1fr_0.8fr_0.8fr] border-b border-slate-400/20 px-3.5 py-1.5 text-[11px] text-slate-500">
        <span>Sym</span>
        <span className="text-right">Last</span>
        <span className="text-right">Chg</span>
        <span className="text-right">Chg%</span>
      </div>

      <div className="flex-1 overflow-y-auto p-1.5">
        {symbols.map((s) => {
          const q = quotes[s.symbol];
          const up = (q?.change ?? 0) >= 0;
          return (
            <button
              key={s.symbol}
              onClick={() => onSelectSymbol(s.symbol)}
              className={`mb-0.5 grid w-full grid-cols-[1.3fr_1fr_0.8fr_0.8fr] items-center rounded-xl px-2.5 py-2 text-left text-xs tabular-nums transition ${
                s.symbol === activeSymbol ? 'bg-blue-600/15 font-semibold' : 'hover:bg-slate-500/10'
              }`}
            >
              <span className="flex items-center gap-2 font-semibold">
                <span
                  className="grid h-4 w-4 place-items-center rounded-full text-[9px] font-bold text-white"
                  style={{ backgroundColor: s.color }}
                >
                  {s.tag}
                </span>
                <span>{s.symbol.replace('USDT', '')}</span>
              </span>
              <span className="text-right">{q ? formatPx(q.last) : '--'}</span>
              <span className={`text-right ${up ? 'text-emerald-600' : 'text-rose-500'}`}>
                {q ? `${up ? '+' : ''}${formatPx(q.change)}` : '--'}
              </span>
              <span className={`text-right ${up ? 'text-emerald-600' : 'text-rose-500'}`}>
                {q ? `${up ? '+' : ''}${q.changePct.toFixed(2)}%` : '--'}
              </span>
            </button>
          );
        })}
      </div>

      <div className="border-t border-slate-400/20 p-3.5">
        <div className="flex items-center justify-between text-sm font-bold">
          <span>{activeMeta.symbol}</span>
          <span className="text-[11px] font-normal text-slate-500">{activeMeta.exchange}</span>
        </div>
        <div className="text-[11px] text-slate-500">{activeMeta.name}</div>
        <div className="mt-1 flex items-baseline gap-1.5 tabular-nums">
          <span className="text-2xl font-bold">
            {activeQuote ? formatPx(activeQuote.last) : '--'}
          </span>
          <span className="text-xs text-slate-500">USD</span>
        </div>
        <div className={`text-xs font-semibold tabular-nums ${(activeQuote?.change ?? 0) >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
          {activeQuote
            ? `${activeQuote.change >= 0 ? '+' : ''}${formatPx(activeQuote.change)} (${activeQuote.changePct.toFixed(2)}%)`
            : '--'}
        </div>
        <div className="mt-2.5 text-[11px] text-slate-500 tabular-nums">
          <div className="mb-1 flex justify-between">
            <span>{activeQuote ? formatPx(activeQuote.low24h) : '--'}</span>
            <span>Day Range</span>
            <span>{activeQuote ? formatPx(activeQuote.high24h) : '--'}</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-400/20">
            <div
              className="h-full rounded-full bg-gradient-to-r from-rose-500 to-emerald-500"
              style={{ width: `${pctPos}%` }}
            />
          </div>
        </div>
      </div>
    </aside>
  );
}