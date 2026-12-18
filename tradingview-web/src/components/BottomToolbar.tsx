'use client';

import { useEffect, useState } from 'react';
import { Calendar, Clock } from 'lucide-react';

export type RangePreset = '1D' | '5D' | '1M' | '3M' | '6M' | 'YTD' | '1Y' | '5Y' | 'ALL';

const RANGE_PRESETS: { label: string; value: RangePreset; title: string }[] = [
  { label: '1D', value: '1D', title: '1 day' },
  { label: '5D', value: '5D', title: '5 days' },
  { label: '1M', value: '1M', title: '1 month' },
  { label: '3M', value: '3M', title: '3 months' },
  { label: '6M', value: '6M', title: '6 months' },
  { label: 'YTD', value: 'YTD', title: 'Year to date' },
  { label: '1Y', value: '1Y', title: '1 year' },
  { label: '5Y', value: '5Y', title: '5 years' },
  { label: 'All', value: 'ALL', title: 'All loaded bars' },
];

interface BottomToolbarProps {
  activeRange: RangePreset | null;
  logScale: boolean;
  ethEnabled: boolean;
  onSelectRange: (preset: RangePreset) => void;
  onGoToDate: (isoDate: string) => void;
  onToggleEth: () => void;
  onAutoScale: () => void;
  onToggleLogScale: () => void;
}

export default function BottomToolbar({
  activeRange,
  logScale,
  ethEnabled,
  onSelectRange,
  onGoToDate,
  onToggleEth,
  onAutoScale,
  onToggleLogScale,
}: BottomToolbarProps) {
  const [useUtc, setUseUtc] = useState(true);
  const [clockText, setClockText] = useState('--:--:-- UTC');
  const [dateOpen, setDateOpen] = useState(false);
  const [dateValue, setDateValue] = useState('');

  useEffect(() => {
    setDateValue((prev) => prev || new Date().toISOString().slice(0, 10));
    const updateClock = () => {
      const now = new Date();
      if (useUtc) {
        const hh = String(now.getUTCHours()).padStart(2, '0');
        const mm = String(now.getUTCMinutes()).padStart(2, '0');
        const ss = String(now.getUTCSeconds()).padStart(2, '0');
        setClockText(`${hh}:${mm}:${ss} UTC`);
      } else {
        setClockText(`${now.toLocaleTimeString([], { hour12: false })} Local`);
      }
    };
    updateClock();
    const id = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(id);
  }, [useUtc]);

  return (
    <footer className="glass-panel relative col-span-full flex items-center justify-between px-3 text-xs">
      <div className="flex items-center gap-1 overflow-x-auto">
        {RANGE_PRESETS.map((r) => (
          <button
            key={r.value}
            onClick={() => onSelectRange(r.value)}
            title={r.title}
            className={`rounded-md px-2 py-1 font-medium transition ${
              activeRange === r.value
                ? 'bg-blue-600/15 font-semibold text-blue-600'
                : 'text-slate-600 hover:bg-slate-500/10 dark:text-slate-300'
            }`}
          >
            {r.label}
          </button>
        ))}

        <div className="mx-1.5 h-4 w-px bg-slate-400/25" />

        <div className="relative">
          <button
            onClick={() => setDateOpen((v) => !v)}
            title="Go to date"
            className="flex items-center gap-1.5 rounded-md px-2 py-1 text-slate-600 hover:bg-slate-500/10 dark:text-slate-300"
          >
            <Calendar className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Go to</span>
          </button>

          {dateOpen && (
            <div className="glass-panel absolute bottom-9 left-0 z-30 flex items-center gap-2 p-2 shadow-xl">
              <input
                type="date"
                value={dateValue}
                onChange={(e) => setDateValue(e.target.value)}
                className="rounded border border-slate-400/30 bg-transparent px-2 py-1 text-xs outline-none"
              />
              <button
                onClick={() => {
                  onGoToDate(dateValue);
                  setDateOpen(false);
                }}
                className="rounded bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Go
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          onClick={() => setUseUtc((v) => !v)}
          title="Switch UTC / Local clock"
          className="flex items-center gap-1 rounded-md px-2 py-1 font-medium tabular-nums text-slate-600 hover:bg-slate-500/10 dark:text-slate-300"
        >
          <Clock className="h-3.5 w-3.5" />
          <span>{clockText}</span>
        </button>

        <button
          onClick={onToggleEth}
          title="Electronic trading hours"
          className={`rounded-md px-2 py-1 font-semibold transition ${
            ethEnabled
              ? 'bg-blue-600/15 text-blue-600'
              : 'text-slate-500 hover:bg-slate-500/10'
          }`}
        >
          ETH
        </button>

        <div className="mx-1 h-4 w-px bg-slate-400/25" />

        <button
          onClick={onAutoScale}
          title="Auto (fits data to screen)"
          className="rounded-md px-2 py-1 font-semibold text-slate-600 hover:bg-slate-500/10 dark:text-slate-300"
        >
          A
        </button>
        <button
          onClick={onToggleLogScale}
          title="Toggle logarithmic scale"
          className={`rounded-md px-2 py-1 font-semibold transition ${
            logScale
              ? 'bg-blue-600/15 text-blue-600'
              : 'text-slate-600 hover:bg-slate-500/10 dark:text-slate-300'
          }`}
        >
          L
        </button>
      </div>
    </footer>
  );
}
