'use client';

import { useEffect, useState } from 'react';
import { Calendar } from 'lucide-react';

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
    <footer className="tv-surface relative col-span-full flex h-[38px] items-center justify-between px-3 text-[13px] select-none">
      <div className="flex items-center gap-0.5 overflow-x-auto">
        {RANGE_PRESETS.map((r) => (
          <button
            key={r.value}
            onClick={() => onSelectRange(r.value)}
            title={r.title}
            className={`rounded px-2 py-1 font-medium transition ${
              activeRange === r.value
                ? 'bg-[#f0f3fa] font-semibold text-[#2962ff] dark:bg-[#2a2e39]'
                : 'hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]'
            }`}
          >
            {r.label}
          </button>
        ))}

        <div className="mx-2 h-4 w-px bg-[#e0e3eb] dark:bg-[#2a2e39]" />

        <div className="relative">
          <button
            onClick={() => setDateOpen((v) => !v)}
            title="Go to"
            className="flex items-center gap-1 rounded p-1.5 hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]"
          >
            <Calendar className="h-4 w-4" />
          </button>

          {dateOpen && (
            <div className="tv-surface absolute bottom-9 left-0 z-30 flex items-center gap-2 rounded-md border border-[#e0e3eb] p-2 shadow-lg dark:border-[#2a2e39]">
              <input
                type="date"
                value={dateValue}
                onChange={(e) => setDateValue(e.target.value)}
                className="rounded border border-[#e0e3eb] bg-transparent px-2 py-1 text-xs outline-none dark:border-[#2a2e39]"
              />
              <button
                onClick={() => {
                  onGoToDate(dateValue);
                  setDateOpen(false);
                }}
                className="rounded bg-[#2962ff] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#1e53e5]"
              >
                Go
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5 text-[13px]">
        <button
          onClick={() => setUseUtc((v) => !v)}
          title="Switch UTC / Local clock"
          className="rounded px-2 py-1 font-medium tabular-nums hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]"
        >
          {clockText}
        </button>

        <button
          onClick={onToggleEth}
          title="Electronic trading hours"
          className={`rounded px-2 py-1 font-medium transition ${
            ethEnabled
              ? 'text-[#131722] dark:text-[#d1d4dc]'
              : 'text-[#787b86]'
          } hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]`}
        >
          ETH
        </button>

        <div className="mx-1 h-4 w-px bg-[#e0e3eb] dark:bg-[#2a2e39]" />

        <button
          onClick={onAutoScale}
          title="Auto (fits data to screen)"
          className="rounded px-2 py-1 font-semibold hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]"
        >
          A
        </button>
        <button
          onClick={onToggleLogScale}
          title="Logarithmic"
          className={`rounded px-2 py-1 font-semibold transition ${
            logScale
              ? 'bg-[#2962ff]/15 text-[#2962ff]'
              : 'hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]'
          }`}
        >
          L
        </button>
      </div>
    </footer>
  );
}
