'use client';

import { useState } from 'react';
import {
  AlarmClock,
  Bell,
  Calendar,
  Eye,
  EyeOff,
  HelpCircle,
  Layers,
  LayoutGrid,
  List,
  Lock,
  MessageSquare,
  Plus,
  Radio,
  Sparkles,
  Trash2,
  TrendingUp,
  Unlock,
} from 'lucide-react';
import WatchlistPanel from '@/components/WatchlistPanel';
import type {
  ActiveIndicator,
  ChartDrawing,
  NotificationItem,
  PaperOrder,
  PriceAlert,
  RightPanelTab,
} from '@/types/chartTools';
import type { SymbolItem, TickerQuote } from '@/types/market';

interface RightSidebarProps {
  activeTab: RightPanelTab;
  symbols: SymbolItem[];
  quotes: Record<string, TickerQuote>;
  activeSymbol: string;
  lastPrice: number;
  drawings: ChartDrawing[];
  indicators: ActiveIndicator[];
  alerts: PriceAlert[];
  orders: PaperOrder[];
  notifications: NotificationItem[];
  onChangeTab: (tab: RightPanelTab) => void;
  onSelectSymbol: (symbol: string) => void;
  onAddAlert: (price: number, condition: 'above' | 'below') => void;
  onDeleteAlert: (id: string) => void;
  onToggleDrawingVisible: (id: string) => void;
  onToggleDrawingLock: (id: string) => void;
  onDeleteDrawing: (id: string) => void;
  onToggleIndicatorVisible: (id: string) => void;
  onDeleteIndicator: (id: string) => void;
  onPlaceOrder: (side: 'BUY' | 'SELL', qty: number) => void;
  onCloseOrder: (id: string) => void;
}

const RAIL_TOP: { id: Exclude<RightPanelTab, null>; label: string; icon: React.ReactNode }[] = [
  { id: 'watchlist', label: 'Watchlist, details, and news', icon: <List className="h-[18px] w-[18px]" /> },
  { id: 'alerts', label: 'Alerts', icon: <AlarmClock className="h-[18px] w-[18px]" /> },
  { id: 'objects', label: 'Object tree and data window', icon: <Layers className="h-[18px] w-[18px]" /> },
  { id: 'trading', label: 'Paper trading', icon: <TrendingUp className="h-[18px] w-[18px]" /> },
  { id: 'ideas', label: 'Ideas & Copilot', icon: <Sparkles className="h-[18px] w-[18px]" /> },
  { id: 'calendar', label: 'Economic calendar', icon: <Calendar className="h-[18px] w-[18px]" /> },
  { id: 'community', label: 'Community & streams', icon: <Radio className="h-[18px] w-[18px]" /> },
  { id: 'notifications', label: 'Notifications', icon: <Bell className="h-[18px] w-[18px]" /> },
  { id: 'chat', label: 'Chat & notes', icon: <MessageSquare className="h-[18px] w-[18px]" /> },
  { id: 'apps', label: 'Products & apps', icon: <LayoutGrid className="h-[18px] w-[18px]" /> },
];

const CALENDAR_EVENTS = [
  { time: '13:30 UTC', currency: 'USD', event: 'US Non-Farm Payrolls', impact: 'High' },
  { time: '13:30 UTC', currency: 'USD', event: 'Core CPI m/m', impact: 'High' },
  { time: '19:00 UTC', currency: 'USD', event: 'FOMC Rate Decision', impact: 'High' },
  { time: '07:00 UTC', currency: 'GBP', event: 'UK GDP m/m', impact: 'Medium' },
  { time: '12:15 UTC', currency: 'EUR', event: 'ECB Monetary Policy', impact: 'High' },
];

export default function RightSidebar({
  activeTab,
  symbols,
  quotes,
  activeSymbol,
  lastPrice,
  drawings,
  indicators,
  alerts,
  orders,
  notifications,
  onChangeTab,
  onSelectSymbol,
  onAddAlert,
  onDeleteAlert,
  onToggleDrawingVisible,
  onToggleDrawingLock,
  onDeleteDrawing,
  onToggleIndicatorVisible,
  onDeleteIndicator,
  onPlaceOrder,
  onCloseOrder,
}: RightSidebarProps) {
  const [alertPrice, setAlertPrice] = useState('');
  const [alertCond, setAlertCond] = useState<'above' | 'below'>('above');
  const [orderQty, setOrderQty] = useState('1');
  const [notes, setNotes] = useState<string[]>([
    'Watching FVG imbalance zone for pullback confirmation.',
  ]);
  const [noteInput, setNoteInput] = useState('');

  const toggleTab = (id: Exclude<RightPanelTab, null>) => {
    onChangeTab(activeTab === id ? null : id);
  };

  const livePx = quotes[activeSymbol]?.last ?? lastPrice;

  return (
    <div className="flex h-full gap-[1px]">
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
        <aside className="tv-surface flex h-full w-[255px] flex-col overflow-hidden xl:w-[290px]">
          <div className="border-b border-[#e0e3eb] px-3 py-2.5 text-[13px] font-semibold dark:border-[#2a2e39]">
            Alerts ({alerts.length})
          </div>
          <div className="space-y-2 border-b border-[#e0e3eb] p-3 text-xs dark:border-[#2a2e39]">
            <div className="flex items-center justify-between text-[#787b86]">
              <span>Symbol: <b className="text-[#131722] dark:text-[#d1d4dc]">{activeSymbol}</b></span>
              <span className="tabular-nums">Last: {livePx ? livePx.toFixed(2) : '--'}</span>
            </div>
            <div className="flex gap-1.5">
              <select
                value={alertCond}
                onChange={(e) => setAlertCond(e.target.value as 'above' | 'below')}
                className="rounded border border-[#e0e3eb] bg-transparent px-2 py-1 outline-none dark:border-[#2a2e39]"
              >
                <option value="above">Crossing Up</option>
                <option value="below">Crossing Down</option>
              </select>
              <input
                type="number"
                step="any"
                placeholder={livePx ? livePx.toFixed(2) : 'Price'}
                value={alertPrice}
                onChange={(e) => setAlertPrice(e.target.value)}
                className="w-full rounded border border-[#e0e3eb] bg-transparent px-2 py-1 outline-none dark:border-[#2a2e39]"
              />
            </div>
            <button
              onClick={() => {
                const px = Number(alertPrice) || livePx;
                if (px > 0) {
                  onAddAlert(px, alertCond);
                  setAlertPrice('');
                }
              }}
              className="flex w-full items-center justify-center gap-1 rounded bg-[#2962ff] py-1.5 text-xs font-semibold text-white hover:bg-[#1e53e5]"
            >
              <Plus className="h-3.5 w-3.5" /> Create Alert
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-2 text-xs">
            {alerts.length === 0 ? (
              <p className="p-2 text-[#787b86]">No active price alerts yet.</p>
            ) : (
              alerts.map((a) => (
                <div
                  key={a.id}
                  className="mb-1.5 flex items-center justify-between rounded border border-[#e0e3eb] p-2 dark:border-[#2a2e39]"
                >
                  <div>
                    <div className="font-semibold">{a.symbol} {a.condition === 'above' ? '≥' : '≤'} {a.price}</div>
                    <div className={`text-[10px] ${a.active ? 'text-[#089981]' : 'text-[#787b86]'}`}>
                      {a.active ? 'Active' : `Triggered ${a.triggeredAt ?? ''}`}
                    </div>
                  </div>
                  <button onClick={() => onDeleteAlert(a.id)} className="text-[#787b86] hover:text-[#f23645]">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </aside>
      )}

      {activeTab === 'objects' && (
        <aside className="tv-surface flex h-full w-[255px] flex-col overflow-hidden xl:w-[290px]">
          <div className="border-b border-[#e0e3eb] px-3 py-2.5 text-[13px] font-semibold dark:border-[#2a2e39]">
            Object Tree
          </div>
          <div className="flex-1 overflow-y-auto p-2 text-xs">
            <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#787b86]">
              Indicators ({indicators.length})
            </p>
            {indicators.map((ind) => (
              <div
                key={ind.id}
                className="mb-1 flex items-center justify-between rounded px-2 py-1.5 hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]"
              >
                <span className="truncate font-medium">{ind.name}</span>
                <div className="flex items-center gap-1">
                  <button onClick={() => onToggleIndicatorVisible(ind.id)} className="p-0.5 text-[#787b86]">
                    {ind.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  </button>
                  <button onClick={() => onDeleteIndicator(ind.id)} className="p-0.5 text-[#787b86] hover:text-[#f23645]">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}

            <p className="mt-3 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#787b86]">
              Drawings ({drawings.length})
            </p>
            {drawings.length === 0 ? (
              <p className="px-2 py-1 text-[#787b86]">Draw on the chart using left tools.</p>
            ) : (
              drawings.map((d) => (
                <div
                  key={d.id}
                  className="mb-1 flex items-center justify-between rounded px-2 py-1.5 hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]"
                >
                  <span className="truncate">{d.name}</span>
                  <div className="flex items-center gap-1">
                    <button onClick={() => onToggleDrawingVisible(d.id)} className="p-0.5 text-[#787b86]">
                      {d.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    </button>
                    <button onClick={() => onToggleDrawingLock(d.id)} className="p-0.5 text-[#787b86]">
                      {d.locked ? <Lock className="h-3.5 w-3.5 text-[#2962ff]" /> : <Unlock className="h-3.5 w-3.5" />}
                    </button>
                    <button onClick={() => onDeleteDrawing(d.id)} className="p-0.5 text-[#787b86] hover:text-[#f23645]">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </aside>
      )}

      {activeTab === 'trading' && (
        <aside className="tv-surface flex h-full w-[255px] flex-col overflow-hidden xl:w-[290px]">
          <div className="border-b border-[#e0e3eb] px-3 py-2.5 text-[13px] font-semibold dark:border-[#2a2e39]">
            Paper Trading
          </div>
          <div className="space-y-2 border-b border-[#e0e3eb] p-3 text-xs dark:border-[#2a2e39]">
            <div className="flex items-center justify-between">
              <span className="font-bold">{activeSymbol}</span>
              <span className="tabular-nums text-[#787b86]">Market: {livePx ? livePx.toFixed(2) : '--'}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[#787b86]">Qty</span>
              <input
                type="number"
                min="0.01"
                step="0.1"
                value={orderQty}
                onChange={(e) => setOrderQty(e.target.value)}
                className="w-full rounded border border-[#e0e3eb] bg-transparent px-2 py-1 text-xs outline-none dark:border-[#2a2e39]"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onPlaceOrder('SELL', Number(orderQty) || 1)}
                className="rounded bg-[#f23645] py-1.5 font-bold text-white hover:opacity-90"
              >
                SELL
              </button>
              <button
                onClick={() => onPlaceOrder('BUY', Number(orderQty) || 1)}
                className="rounded bg-[#2962ff] py-1.5 font-bold text-white hover:opacity-90"
              >
                BUY
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-2 text-xs">
            <p className="px-1 py-1 text-[10px] font-bold uppercase tracking-wider text-[#787b86]">
              Open Positions ({orders.length})
            </p>
            {orders.length === 0 ? (
              <p className="px-1 py-2 text-[#787b86]">Click BUY or SELL to place a paper order.</p>
            ) : (
              orders.map((o) => {
                const cur = quotes[o.symbol]?.last ?? livePx;
                const pnl = (o.side === 'BUY' ? cur - o.entryPrice : o.entryPrice - cur) * o.qty;
                return (
                  <div key={o.id} className="mb-1.5 rounded border border-[#e0e3eb] p-2 dark:border-[#2a2e39]">
                    <div className="flex items-center justify-between font-semibold">
                      <span className={o.side === 'BUY' ? 'text-[#2962ff]' : 'text-[#f23645]'}>
                        {o.side} {o.qty} {o.symbol}
                      </span>
                      <button onClick={() => onCloseOrder(o.id)} className="text-[11px] text-[#787b86] hover:text-[#f23645]">
                        Close
                      </button>
                    </div>
                    <div className="mt-1 flex justify-between text-[11px] tabular-nums text-[#787b86]">
                      <span>Entry: {o.entryPrice.toFixed(2)}</span>
                      <span className={pnl >= 0 ? 'font-semibold text-[#089981]' : 'font-semibold text-[#f23645]'}>
                        {pnl >= 0 ? '+' : ''}{pnl.toFixed(2)} USD
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>
      )}

      {activeTab === 'ideas' && (
        <aside className="tv-surface flex h-full w-[255px] flex-col p-3.5 text-xs xl:w-[290px]">
          <div className="border-b border-[#e0e3eb] pb-2 text-[13px] font-semibold dark:border-[#2a2e39]">
            Ideas &amp; Market Insights
          </div>
          <div className="mt-3 space-y-2.5">
            <div className="rounded border border-[#e0e3eb] p-2.5 dark:border-[#2a2e39]">
              <div className="font-semibold">{activeSymbol} FVG Structure</div>
              <p className="mt-1 text-[#787b86]">
                Active indicators: {indicators.map((i) => i.name).join(', ') || 'None'}.
              </p>
            </div>
            <div className="rounded border border-[#e0e3eb] p-2.5 dark:border-[#2a2e39]">
              <div className="font-semibold">Quick Trend Summary</div>
              <p className="mt-1 text-[#787b86]">
                Use Fib Retracement, Long/Short Position, and Bar Replay from the top &amp; left toolbars.
              </p>
            </div>
          </div>
        </aside>
      )}

      {activeTab === 'calendar' && (
        <aside className="tv-surface flex h-full w-[255px] flex-col overflow-hidden xl:w-[290px]">
          <div className="border-b border-[#e0e3eb] px-3 py-2.5 text-[13px] font-semibold dark:border-[#2a2e39]">
            Economic Calendar
          </div>
          <div className="flex-1 overflow-y-auto p-2 text-xs">
            {CALENDAR_EVENTS.map((ev, idx) => (
              <div key={idx} className="mb-1.5 rounded border border-[#e0e3eb] p-2 dark:border-[#2a2e39]">
                <div className="flex items-center justify-between text-[11px] text-[#787b86]">
                  <span>{ev.time}</span>
                  <span className={ev.impact === 'High' ? 'font-bold text-[#f23645]' : 'font-semibold text-[#ff9800]'}>
                    {ev.currency} · {ev.impact}
                  </span>
                </div>
                <div className="mt-0.5 font-semibold">{ev.event}</div>
              </div>
            ))}
          </div>
        </aside>
      )}

      {activeTab === 'community' && (
        <aside className="tv-surface flex h-full w-[255px] flex-col p-3.5 text-xs xl:w-[290px]">
          <div className="border-b border-[#e0e3eb] pb-2 text-[13px] font-semibold dark:border-[#2a2e39]">
            Community Streams
          </div>
          <p className="mt-3 text-[#787b86]">
            Live trader ideas and scripts for {activeSymbol} and major pairs appear here.
          </p>
        </aside>
      )}

      {activeTab === 'notifications' && (
        <aside className="tv-surface flex h-full w-[255px] flex-col overflow-hidden xl:w-[290px]">
          <div className="border-b border-[#e0e3eb] px-3 py-2.5 text-[13px] font-semibold dark:border-[#2a2e39]">
            Notifications ({notifications.length})
          </div>
          <div className="flex-1 overflow-y-auto p-2 text-xs">
            {notifications.length === 0 ? (
              <p className="p-2 text-[#787b86]">No notifications yet.</p>
            ) : (
              notifications.map((n) => (
                <div key={n.id} className="mb-1.5 rounded border border-[#e0e3eb] p-2 dark:border-[#2a2e39]">
                  <div className="flex justify-between font-semibold">
                    <span>{n.title}</span>
                    <span className="text-[10px] font-normal text-[#787b86]">{n.time}</span>
                  </div>
                  <p className="mt-0.5 text-[#787b86]">{n.detail}</p>
                </div>
              ))
            )}
          </div>
        </aside>
      )}

      {activeTab === 'chat' && (
        <aside className="tv-surface flex h-full w-[255px] flex-col overflow-hidden xl:w-[290px]">
          <div className="border-b border-[#e0e3eb] px-3 py-2.5 text-[13px] font-semibold dark:border-[#2a2e39]">
            Trading Notes &amp; Chat
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto p-3 text-xs">
            {notes.map((n, i) => (
              <div key={i} className="rounded bg-[#f0f3fa] p-2 dark:bg-[#2a2e39]">{n}</div>
            ))}
          </div>
          <div className="flex gap-1.5 border-t border-[#e0e3eb] p-2 dark:border-[#2a2e39]">
            <input
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="Write a trade note..."
              className="w-full rounded border border-[#e0e3eb] bg-transparent px-2 py-1 text-xs outline-none dark:border-[#2a2e39]"
            />
            <button
              onClick={() => {
                if (!noteInput.trim()) return;
                setNotes((prev) => [...prev, noteInput.trim()]);
                setNoteInput('');
              }}
              className="rounded bg-[#2962ff] px-2.5 py-1 text-xs font-semibold text-white"
            >
              Send
            </button>
          </div>
        </aside>
      )}

      {activeTab === 'apps' && (
        <aside className="tv-surface flex h-full w-[255px] flex-col p-3.5 text-xs xl:w-[290px]">
          <div className="border-b border-[#e0e3eb] pb-2 text-[13px] font-semibold dark:border-[#2a2e39]">
            Products &amp; Apps
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {['Screener', 'Pine Editor', 'Strategy Tester', 'Heatmaps', 'Economic Calendar', 'Paper Trading'].map((app) => (
              <div key={app} className="rounded border border-[#e0e3eb] p-2.5 text-center font-medium dark:border-[#2a2e39]">
                {app}
              </div>
            ))}
          </div>
        </aside>
      )}

      <nav className="tv-surface flex w-[45px] shrink-0 flex-col items-center justify-between py-2 select-none">
        <div className="flex flex-col items-center gap-0.5">
          {RAIL_TOP.slice(0, 4).map((item) => (
            <button
              key={item.id}
              onClick={() => toggleTab(item.id)}
              title={item.label}
              className={`grid h-9 w-9 place-items-center rounded-md transition ${
                activeTab === item.id
                  ? 'bg-[#f0f3fa] text-[#2962ff] dark:bg-[#2a2e39]'
                  : 'text-[#131722] hover:bg-[#f0f3fa] dark:text-[#d1d4dc] dark:hover:bg-[#2a2e39]'
              }`}
            >
              {item.icon}
            </button>
          ))}

          <div className="my-1.5 h-px w-6 bg-[#e0e3eb] dark:bg-[#2a2e39]" />

          {RAIL_TOP.slice(4).map((item) => (
            <button
              key={item.id}
              onClick={() => toggleTab(item.id)}
              title={item.label}
              className={`grid h-9 w-9 place-items-center rounded-md transition ${
                activeTab === item.id
                  ? 'bg-[#f0f3fa] text-[#2962ff] dark:bg-[#2a2e39]'
                  : 'text-[#131722] hover:bg-[#f0f3fa] dark:text-[#d1d4dc] dark:hover:bg-[#2a2e39]'
              }`}
            >
              {item.icon}
            </button>
          ))}
        </div>

        <button
          onClick={() => toggleTab('apps')}
          title="Help & shortcuts"
          className="grid h-9 w-9 place-items-center rounded-md text-[#787b86] hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]"
        >
          <HelpCircle className="h-[18px] w-[18px]" />
        </button>
      </nav>
    </div>
  );
}
