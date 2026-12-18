'use client';

import { useEffect, useState } from 'react';
import {
  ArrowUpDown,
  Bell,
  Calendar,
  CandlestickChart,
  ChevronDown,
  List,
  Pencil,
  TrendingUp,
  X,
} from 'lucide-react';
import ColorPickerPopover from '@/components/ColorPickerPopover';
import { DEFAULT_CHART_SETTINGS, type ChartSettings } from '@/types/chartSettings';

interface ChartSettingsModalProps {
  open: boolean;
  settings: ChartSettings;
  onClose: () => void;
  onApply: (next: ChartSettings) => void;
}

type TabKey = 'Symbol' | 'Status line' | 'Scales and lines' | 'Canvas' | 'Trading' | 'Alerts' | 'Events';

const TABS: { key: TabKey; icon: React.ReactNode }[] = [
  { key: 'Symbol', icon: <CandlestickChart className="h-4 w-4" /> },
  { key: 'Status line', icon: <List className="h-4 w-4" /> },
  { key: 'Scales and lines', icon: <ArrowUpDown className="h-4 w-4" /> },
  { key: 'Canvas', icon: <Pencil className="h-4 w-4" /> },
  { key: 'Trading', icon: <TrendingUp className="h-4 w-4" /> },
  { key: 'Alerts', icon: <Bell className="h-4 w-4" /> },
  { key: 'Events', icon: <Calendar className="h-4 w-4" /> },
];

const SELECT_CLS =
  'w-48 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-slate-500 disabled:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:disabled:bg-slate-800/50';
const INPUT_CLS =
  'w-28 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-slate-500 disabled:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:disabled:bg-slate-800/50';

function SectionTitle({ children }: { children: string }) {
  return (
    <p className="pt-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 first:pt-0">
      {children}
    </p>
  );
}

function ColorSwatch({
  value,
  disabled,
  onChange,
}: {
  value: string;
  disabled?: boolean;
  onChange: (hex: string) => void;
}) {
  return <ColorPickerPopover value={value} disabled={disabled} onChange={onChange} />;
}

function CheckRow({
  checked,
  label,
  hint,
  onChange,
  right,
}: {
  checked: boolean;
  label: string;
  hint?: string;
  onChange: (val: boolean) => void;
  right?: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <div className="flex min-h-[32px] items-center justify-between gap-3">
        <label className="flex cursor-pointer items-center gap-2.5">
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
            className="h-4 w-4 rounded accent-slate-900 dark:accent-blue-500"
          />
          <span>{label}</span>
        </label>
        {right && <div className="flex items-center gap-2">{right}</div>}
      </div>
      {hint && <p className="pl-6 text-[11px] text-slate-400">{hint}</p>}
    </div>
  );
}

function LabelRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-[32px] items-center justify-between gap-3">
      <span>{label}</span>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  );
}

export default function ChartSettingsModal({
  open,
  settings,
  onClose,
  onApply,
}: ChartSettingsModalProps) {
  const [tab, setTab] = useState<TabKey>('Symbol');
  const [draft, setDraft] = useState<ChartSettings>(settings);
  const [templateMenu, setTemplateMenu] = useState(false);

  useEffect(() => {
    if (open) {
      setDraft(settings);
      setTemplateMenu(false);
    }
  }, [open, settings]);

  if (!open) return null;

  const update = <K extends keyof ChartSettings>(key: K, val: ChartSettings[K]) => {
    setDraft((prev) => ({ ...prev, [key]: val }));
  };

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex h-[580px] w-[620px] max-w-[96vw] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-700">
          <h2 className="text-base font-bold">Settings</h2>
          <button onClick={onClose} className="rounded-lg p-1 hover:bg-slate-500/10">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          <aside className="w-44 shrink-0 border-r border-slate-200 p-2.5 dark:border-slate-700">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`mb-1 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium transition ${
                  tab === t.key
                    ? 'bg-slate-100 font-semibold dark:bg-slate-800'
                    : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800/50'
                }`}
              >
                {t.icon}
                <span>{t.key}</span>
              </button>
            ))}
          </aside>

          <div className="flex-1 space-y-2.5 overflow-y-auto px-6 py-4 text-xs">
            {tab === 'Symbol' && (
              <>
                <SectionTitle>Candles</SectionTitle>
                <CheckRow
                  checked={draft.colorBarsBasedOnPrevClose}
                  label="Color bars based on previous close"
                  onChange={(v) => update('colorBarsBasedOnPrevClose', v)}
                />
                <CheckRow
                  checked={draft.showBody}
                  label="Body"
                  onChange={(v) => update('showBody', v)}
                  right={
                    <>
                      <ColorSwatch value={draft.upColor} disabled={!draft.showBody} onChange={(v) => update('upColor', v)} />
                      <ColorSwatch value={draft.downColor} disabled={!draft.showBody} onChange={(v) => update('downColor', v)} />
                    </>
                  }
                />
                <CheckRow
                  checked={draft.showBorders}
                  label="Borders"
                  onChange={(v) => update('showBorders', v)}
                  right={
                    <>
                      <ColorSwatch value={draft.borderUpColor} disabled={!draft.showBorders} onChange={(v) => update('borderUpColor', v)} />
                      <ColorSwatch value={draft.borderDownColor} disabled={!draft.showBorders} onChange={(v) => update('borderDownColor', v)} />
                    </>
                  }
                />
                <CheckRow
                  checked={draft.showWick}
                  label="Wick"
                  onChange={(v) => update('showWick', v)}
                  right={
                    <>
                      <ColorSwatch value={draft.wickUpColor} disabled={!draft.showWick} onChange={(v) => update('wickUpColor', v)} />
                      <ColorSwatch value={draft.wickDownColor} disabled={!draft.showWick} onChange={(v) => update('wickDownColor', v)} />
                    </>
                  }
                />

                <SectionTitle>Data modification</SectionTitle>
                <LabelRow label="Session">
                  <select
                    value={draft.session}
                    onChange={(e) => update('session', e.target.value as ChartSettings['session'])}
                    className={SELECT_CLS}
                  >
                    <option>Electronic trading hours</option>
                    <option>Regular trading hours</option>
                  </select>
                </LabelRow>
                <LabelRow label="Electronic trading hours background">
                  <ColorSwatch
                    value={draft.ethBackgroundColor}
                    disabled={draft.session !== 'Electronic trading hours'}
                    onChange={(v) => update('ethBackgroundColor', v)}
                  />
                </LabelRow>
                <LabelRow label="Precision">
                  <select
                    value={draft.precision}
                    onChange={(e) => update('precision', e.target.value as ChartSettings['precision'])}
                    className={SELECT_CLS}
                  >
                    <option>Default</option>
                    <option>1/100</option>
                    <option>1/1000</option>
                    <option>1/10000</option>
                    <option>1/100000</option>
                  </select>
                </LabelRow>
                <LabelRow label="Timezone">
                  <select
                    value={draft.timezone}
                    onChange={(e) => update('timezone', e.target.value as ChartSettings['timezone'])}
                    className={SELECT_CLS}
                  >
                    <option>UTC</option>
                    <option>Exchange</option>
                    <option>America/New_York</option>
                    <option>Europe/London</option>
                    <option>Asia/Kolkata</option>
                    <option>Asia/Tokyo</option>
                  </select>
                </LabelRow>
              </>
            )}

            {tab === 'Status line' && (
              <>
                <SectionTitle>Instrument</SectionTitle>
                <CheckRow checked={draft.showLogo} label="Logo" onChange={(v) => update('showLogo', v)} />
                <CheckRow
                  checked={draft.showTitle}
                  label="Title"
                  onChange={(v) => update('showTitle', v)}
                  right={
                    <select
                      disabled={!draft.showTitle}
                      value={draft.titleMode}
                      onChange={(e) => update('titleMode', e.target.value as ChartSettings['titleMode'])}
                      className="w-36 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-600 dark:bg-slate-800"
                    >
                      <option>Name</option>
                      <option>Ticker</option>
                      <option>Description</option>
                    </select>
                  }
                />
                <CheckRow checked={draft.showMarketStatus} label="Open market status" onChange={(v) => update('showMarketStatus', v)} />
                <CheckRow checked={draft.showOhlc} label="Chart values" onChange={(v) => update('showOhlc', v)} />
                <CheckRow checked={draft.showBarChange} label="Bar change values" onChange={(v) => update('showBarChange', v)} />
                <CheckRow checked={draft.showVolumeStatus} label="Volume" onChange={(v) => update('showVolumeStatus', v)} />
                <CheckRow checked={draft.showLastDayChange} label="Last day change values" onChange={(v) => update('showLastDayChange', v)} />
                <CheckRow
                  checked={draft.showBuySell}
                  label="Buy/sell buttons"
                  hint="Displays buy and sell buttons directly on the chart"
                  onChange={(v) => update('showBuySell', v)}
                />

                <SectionTitle>Indicators</SectionTitle>
                <CheckRow checked={draft.showIndicatorTitles} label="Titles" onChange={(v) => update('showIndicatorTitles', v)} />
                <CheckRow checked={draft.showIndicatorInputs} label="Inputs" onChange={(v) => update('showIndicatorInputs', v)} />
                <CheckRow checked={draft.showIndicatorValues} label="Values" onChange={(v) => update('showIndicatorValues', v)} />
                <CheckRow
                  checked={draft.showIndicatorBg}
                  label="Background"
                  onChange={(v) => update('showIndicatorBg', v)}
                  right={
                    <input
                      type="range"
                      min={0}
                      max={100}
                      disabled={!draft.showIndicatorBg}
                      value={draft.indicatorBgOpacity}
                      onChange={(e) => update('indicatorBgOpacity', Number(e.target.value))}
                      className="w-28 accent-slate-900 dark:accent-blue-500"
                    />
                  }
                />
              </>
            )}

            {tab === 'Scales and lines' && (
              <>
                <SectionTitle>Price Scale</SectionTitle>
                <LabelRow label="Currency and Unit">
                  <select
                    value={draft.currencyAndUnit}
                    onChange={(e) => update('currencyAndUnit', e.target.value as ChartSettings['currencyAndUnit'])}
                    className={SELECT_CLS}
                  >
                    <option>Always visible</option>
                    <option>Visible on mouse over</option>
                    <option>Hidden</option>
                  </select>
                </LabelRow>
                <LabelRow label="Scale modes (A and L)">
                  <select
                    value={draft.scaleModes}
                    onChange={(e) => update('scaleModes', e.target.value as ChartSettings['scaleModes'])}
                    className={SELECT_CLS}
                  >
                    <option>Visible on mouse over</option>
                    <option>Always visible</option>
                    <option>Hidden</option>
                  </select>
                </LabelRow>
                <CheckRow
                  checked={draft.lockRatio}
                  label="Lock price to bar ratio"
                  onChange={(v) => update('lockRatio', v)}
                  right={
                    <input
                      disabled={!draft.lockRatio}
                      value={draft.ratioValue}
                      onChange={(e) => update('ratioValue', e.target.value)}
                      className="w-36 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800"
                    />
                  }
                />
                <LabelRow label="Scales placement">
                  <select
                    value={draft.scalesPlacement}
                    onChange={(e) => update('scalesPlacement', e.target.value as ChartSettings['scalesPlacement'])}
                    className={SELECT_CLS}
                  >
                    <option>Auto</option>
                    <option>Right</option>
                    <option>Left</option>
                  </select>
                </LabelRow>
                <CheckRow checked={draft.logScale} label="Logarithmic price scale (L)" onChange={(v) => update('logScale', v)} />

                <SectionTitle>Price Labels &amp; Lines</SectionTitle>
                <CheckRow checked={draft.noOverlappingLabels} label="No overlapping labels" onChange={(v) => update('noOverlappingLabels', v)} />
                <CheckRow checked={draft.plusButton} label="Plus button" onChange={(v) => update('plusButton', v)} />
                <CheckRow checked={draft.countdownToBarClose} label="Countdown to bar close" onChange={(v) => update('countdownToBarClose', v)} />

                <LabelRow label="Symbol">
                  <select
                    value={draft.symbolLabel}
                    onChange={(e) => update('symbolLabel', e.target.value as ChartSettings['symbolLabel'])}
                    className="w-36 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-600 dark:bg-slate-800"
                  >
                    <option>Value, line</option>
                    <option>Value</option>
                    <option>Hidden</option>
                  </select>
                  <ColorSwatch value={draft.symbolLineColor} onChange={(v) => update('symbolLineColor', v)} />
                </LabelRow>

                <LabelRow label="Previous day close">
                  <select
                    value={draft.prevDayClose}
                    onChange={(e) => update('prevDayClose', e.target.value as ChartSettings['prevDayClose'])}
                    className="w-36 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-600 dark:bg-slate-800"
                  >
                    <option>Hidden</option>
                    <option>Visible</option>
                  </select>
                  <ColorSwatch
                    value={draft.prevDayCloseColor}
                    disabled={draft.prevDayClose === 'Hidden'}
                    onChange={(v) => update('prevDayCloseColor', v)}
                  />
                </LabelRow>

                <LabelRow label="Indicators and financials">
                  <select
                    value={draft.indicatorsLabel}
                    onChange={(e) => update('indicatorsLabel', e.target.value as ChartSettings['indicatorsLabel'])}
                    className={SELECT_CLS}
                  >
                    <option>Value</option>
                    <option>Name &amp; Value</option>
                    <option>Hidden</option>
                  </select>
                </LabelRow>

                <LabelRow label="High and low">
                  <select
                    value={draft.highAndLow}
                    onChange={(e) => update('highAndLow', e.target.value as ChartSettings['highAndLow'])}
                    className="w-36 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-600 dark:bg-slate-800"
                  >
                    <option>Hidden</option>
                    <option>Visible</option>
                  </select>
                  <ColorSwatch
                    value={draft.highAndLowColor}
                    disabled={draft.highAndLow === 'Hidden'}
                    onChange={(v) => update('highAndLowColor', v)}
                  />
                </LabelRow>

                <LabelRow label="Bid and ask">
                  <select
                    value={draft.bidAndAsk}
                    onChange={(e) => update('bidAndAsk', e.target.value as ChartSettings['bidAndAsk'])}
                    className="w-28 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-600 dark:bg-slate-800"
                  >
                    <option>Hidden</option>
                    <option>Visible</option>
                  </select>
                  <ColorSwatch value={draft.bidColor} disabled={draft.bidAndAsk === 'Hidden'} onChange={(v) => update('bidColor', v)} />
                  <ColorSwatch value={draft.askColor} disabled={draft.bidAndAsk === 'Hidden'} onChange={(v) => update('askColor', v)} />
                </LabelRow>

                <SectionTitle>Time Scale</SectionTitle>
                <CheckRow checked={draft.dayOfWeekOnLabels} label="Day of week on labels" onChange={(v) => update('dayOfWeekOnLabels', v)} />
                <LabelRow label="Date format">
                  <select
                    value={draft.dateFormat}
                    onChange={(e) => update('dateFormat', e.target.value as ChartSettings['dateFormat'])}
                    className={SELECT_CLS}
                  >
                    <option>Mon 29 Sep &apos;97</option>
                    <option>2026-09-29</option>
                    <option>29/09/2026</option>
                  </select>
                </LabelRow>
                <LabelRow label="Time hours format">
                  <select
                    value={draft.timeHoursFormat}
                    onChange={(e) => update('timeHoursFormat', e.target.value as ChartSettings['timeHoursFormat'])}
                    className={SELECT_CLS}
                  >
                    <option>24-hours</option>
                    <option>12-hours</option>
                  </select>
                </LabelRow>
                <CheckRow
                  checked={draft.saveLeftEdgeOnInterval}
                  label="Save chart left edge position when changing interval"
                  onChange={(v) => update('saveLeftEdgeOnInterval', v)}
                />
              </>
            )}

            {tab === 'Canvas' && (
              <>
                <SectionTitle>Chart Basic Styles</SectionTitle>
                <LabelRow label="Background">
                  <select
                    value={draft.backgroundMode}
                    onChange={(e) => update('backgroundMode', e.target.value as ChartSettings['backgroundMode'])}
                    className="w-32 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-600 dark:bg-slate-800"
                  >
                    <option>Solid</option>
                    <option>Gradient</option>
                  </select>
                  <ColorSwatch value={draft.backgroundColor} onChange={(v) => update('backgroundColor', v)} />
                  {draft.backgroundMode === 'Gradient' && (
                    <ColorSwatch value={draft.backgroundGradientBottom} onChange={(v) => update('backgroundGradientBottom', v)} />
                  )}
                </LabelRow>
                <CheckRow
                  checked={draft.showVertGrid}
                  label="Vertical grid lines"
                  onChange={(v) => {
                    update('showVertGrid', v);
                    update('showGrid', v || draft.showHorzGrid);
                  }}
                  right={<ColorSwatch value={draft.vertGridColor} disabled={!draft.showVertGrid} onChange={(v) => update('vertGridColor', v)} />}
                />
                <CheckRow
                  checked={draft.showHorzGrid}
                  label="Horizontal grid lines"
                  onChange={(v) => {
                    update('showHorzGrid', v);
                    update('showGrid', v || draft.showVertGrid);
                  }}
                  right={<ColorSwatch value={draft.horzGridColor} disabled={!draft.showHorzGrid} onChange={(v) => update('horzGridColor', v)} />}
                />
                <LabelRow label="Cursor lines">
                  <ColorSwatch value={draft.crosshairColor} onChange={(v) => update('crosshairColor', v)} />
                </LabelRow>
                <LabelRow label="Watermark">
                  <select
                    value={draft.watermarkMode}
                    onChange={(e) => update('watermarkMode', e.target.value as ChartSettings['watermarkMode'])}
                    className="w-36 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-600 dark:bg-slate-800"
                  >
                    <option>None</option>
                    <option>Symbol</option>
                    <option>Replay mode</option>
                  </select>
                  <ColorSwatch value={draft.watermarkColor} disabled={draft.watermarkMode === 'None'} onChange={(v) => update('watermarkColor', v)} />
                </LabelRow>

                <SectionTitle>Scales</SectionTitle>
                <LabelRow label="Text">
                  <ColorSwatch value={draft.scaleTextColor} onChange={(v) => update('scaleTextColor', v)} />
                  <select
                    value={draft.scaleFontSize}
                    onChange={(e) => update('scaleFontSize', Number(e.target.value) as ChartSettings['scaleFontSize'])}
                    className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-600 dark:bg-slate-800"
                  >
                    <option value={10}>10</option>
                    <option value={11}>11</option>
                    <option value={12}>12</option>
                    <option value={13}>13</option>
                    <option value={14}>14</option>
                  </select>
                </LabelRow>
                <LabelRow label="Lines">
                  <ColorSwatch value={draft.scaleLineColor} onChange={(v) => update('scaleLineColor', v)} />
                </LabelRow>

                <SectionTitle>Buttons</SectionTitle>
                <LabelRow label="Navigation">
                  <select
                    value={draft.navigationButtons}
                    onChange={(e) => update('navigationButtons', e.target.value as ChartSettings['navigationButtons'])}
                    className={SELECT_CLS}
                  >
                    <option>Visible on mouse over</option>
                    <option>Always visible</option>
                    <option>Hidden</option>
                  </select>
                </LabelRow>
                <LabelRow label="Pane">
                  <select
                    value={draft.paneButtons}
                    onChange={(e) => update('paneButtons', e.target.value as ChartSettings['paneButtons'])}
                    className={SELECT_CLS}
                  >
                    <option>Visible on mouse over</option>
                    <option>Always visible</option>
                    <option>Hidden</option>
                  </select>
                </LabelRow>

                <SectionTitle>Margins</SectionTitle>
                <LabelRow label="Top (%)">
                  <input
                    type="number"
                    min={0}
                    max={40}
                    value={draft.marginTop}
                    onChange={(e) => update('marginTop', Math.max(0, Math.min(40, Number(e.target.value) || 0)))}
                    className={INPUT_CLS}
                  />
                </LabelRow>
                <LabelRow label="Bottom (%)">
                  <input
                    type="number"
                    min={0}
                    max={40}
                    value={draft.marginBottom}
                    onChange={(e) => update('marginBottom', Math.max(0, Math.min(40, Number(e.target.value) || 0)))}
                    className={INPUT_CLS}
                  />
                </LabelRow>
                <LabelRow label="Right (bars)">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={draft.marginRightBars}
                    onChange={(e) => update('marginRightBars', Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
                    className={INPUT_CLS}
                  />
                </LabelRow>
              </>
            )}

            {tab === 'Trading' && (
              <>
                <SectionTitle>General</SectionTitle>
                <CheckRow
                  checked={draft.showBuySell}
                  label="Buy/sell buttons"
                  hint="Displays buy and sell buttons directly on the chart"
                  onChange={(v) => update('showBuySell', v)}
                />
                <CheckRow
                  checked={draft.oneClickTrading}
                  label="One-click trading"
                  hint="Instantly place, edit, cancel orders, or close positions without confirmation"
                  onChange={(v) => update('oneClickTrading', v)}
                />
                <CheckRow
                  checked={draft.switchLimitStopOnDrag}
                  label="Switch between limit and stop orders on drag"
                  onChange={(v) => update('switchLimitStopOnDrag', v)}
                />
                <CheckRow
                  checked={draft.executionSound}
                  label="Execution sound"
                  onChange={(v) => update('executionSound', v)}
                  right={
                    <>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.1}
                        disabled={!draft.executionSound}
                        value={draft.executionVolume}
                        onChange={(e) => update('executionVolume', Number(e.target.value))}
                        className="w-20 accent-slate-900 dark:accent-blue-500"
                      />
                      <select
                        disabled={!draft.executionSound}
                        value={draft.executionTone}
                        onChange={(e) => update('executionTone', e.target.value as ChartSettings['executionTone'])}
                        className="w-28 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800"
                      >
                        <option>Alarm Clock</option>
                        <option>Chime</option>
                        <option>Ping</option>
                      </select>
                    </>
                  }
                />
                <CheckRow checked={draft.onlyRejectionNotifs} label="Show only rejection notifications" onChange={(v) => update('onlyRejectionNotifs', v)} />

                <SectionTitle>Appearance</SectionTitle>
                <CheckRow checked={draft.showPositionsAndOrders} label="Positions and orders" onChange={(v) => update('showPositionsAndOrders', v)} />
                <CheckRow checked={draft.showReverseButton} label="Reverse position button" onChange={(v) => update('showReverseButton', v)} />
                <LabelRow label="Trading controls">
                  <select
                    value={draft.tradingControlsVisibility}
                    onChange={(e) => update('tradingControlsVisibility', e.target.value as ChartSettings['tradingControlsVisibility'])}
                    className={SELECT_CLS}
                  >
                    <option>Visible on mouse over</option>
                    <option>Always visible</option>
                    <option>Hidden</option>
                  </select>
                </LabelRow>
                <CheckRow checked={draft.projectMarketOrders} label="Project order for market orders" onChange={(v) => update('projectMarketOrders', v)} />
                <CheckRow checked={draft.showPnlValue} label="Profit and loss value" onChange={(v) => update('showPnlValue', v)} />
                <CheckRow
                  checked={draft.showPositionsAndOrders}
                  label="Positions"
                  onChange={(v) => update('showPositionsAndOrders', v)}
                  right={
                    <select
                      value={draft.positionsPnlMode}
                      onChange={(e) => update('positionsPnlMode', e.target.value as ChartSettings['positionsPnlMode'])}
                      className="w-32 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-600 dark:bg-slate-800"
                    >
                      <option>Money</option>
                      <option>Ticks</option>
                      <option>Percentage</option>
                    </select>
                  }
                />
                <LabelRow label="Brackets">
                  <select
                    value={draft.bracketsPnlMode}
                    onChange={(e) => update('bracketsPnlMode', e.target.value as ChartSettings['bracketsPnlMode'])}
                    className="w-32 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-600 dark:bg-slate-800"
                  >
                    <option>Money</option>
                    <option>Ticks</option>
                    <option>Percentage</option>
                  </select>
                </LabelRow>
                <CheckRow checked={draft.showExecutionMarks} label="Execution marks" onChange={(v) => update('showExecutionMarks', v)} />
                <CheckRow checked={draft.showExecutionLabels} label="Execution labels" onChange={(v) => update('showExecutionLabels', v)} />
                <CheckRow checked={draft.extendedOrderLines} label="Extended price lines across the entire chart width" onChange={(v) => update('extendedOrderLines', v)} />
                <LabelRow label="Order and position alignment">
                  <select
                    value={draft.orderAlignment}
                    onChange={(e) => update('orderAlignment', e.target.value as ChartSettings['orderAlignment'])}
                    className="w-32 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-600 dark:bg-slate-800"
                  >
                    <option>Right</option>
                    <option>Center</option>
                    <option>Left</option>
                  </select>
                </LabelRow>
                <CheckRow checked={draft.tradesInSnapshots} label="Orders, executions, and positions in chart snapshots" onChange={(v) => update('tradesInSnapshots', v)} />
              </>
            )}

            {tab === 'Alerts' && (
              <>
                <SectionTitle>Chart line visibility</SectionTitle>
                <CheckRow
                  checked={draft.showAlertLines}
                  label="Alert lines"
                  onChange={(v) => update('showAlertLines', v)}
                  right={<ColorSwatch value={draft.alertLineColor} disabled={!draft.showAlertLines} onChange={(v) => update('alertLineColor', v)} />}
                />
                <CheckRow checked={draft.onlyActiveAlerts} label="Only active alerts" onChange={(v) => update('onlyActiveAlerts', v)} />

                <SectionTitle>Notifications</SectionTitle>
                <CheckRow
                  checked={draft.alertSoundEnabled}
                  label="Alert volume"
                  onChange={(v) => update('alertSoundEnabled', v)}
                  right={
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.1}
                      disabled={!draft.alertSoundEnabled}
                      value={draft.alertVolume}
                      onChange={(e) => update('alertVolume', Number(e.target.value))}
                      className="w-32 accent-slate-900 dark:accent-blue-500"
                    />
                  }
                />
                <CheckRow checked={draft.autoHideToasts} label="Automatically hide toasts" onChange={(v) => update('autoHideToasts', v)} />
              </>
            )}

            {tab === 'Events' && (
              <>
                <SectionTitle>Events</SectionTitle>
                <CheckRow
                  checked={draft.showIdeas}
                  label="Ideas"
                  onChange={(v) => update('showIdeas', v)}
                  right={
                    <select
                      disabled={!draft.showIdeas}
                      value={draft.ideasFilter}
                      onChange={(e) => update('ideasFilter', e.target.value as ChartSettings['ideasFilter'])}
                      className="w-32 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800"
                    >
                      <option>All ideas</option>
                      <option>Following</option>
                    </select>
                  }
                />
                <CheckRow
                  checked={draft.showSessionBreaks}
                  label="Session breaks"
                  onChange={(v) => update('showSessionBreaks', v)}
                  right={<ColorSwatch value={draft.sessionBreaksColor} disabled={!draft.showSessionBreaks} onChange={(v) => update('sessionBreaksColor', v)} />}
                />
                <CheckRow checked={draft.showEconomicEvents} label="Economic events" onChange={(v) => update('showEconomicEvents', v)} />
                <CheckRow checked={draft.onlyFutureEvents} label="Only future events" onChange={(v) => update('onlyFutureEvents', v)} />
                <CheckRow
                  checked={draft.showEventsBreaks}
                  label="Events breaks"
                  onChange={(v) => update('showEventsBreaks', v)}
                  right={<ColorSwatch value={draft.eventsBreaksColor} disabled={!draft.showEventsBreaks} onChange={(v) => update('eventsBreaksColor', v)} />}
                />
                <CheckRow checked={draft.showLatestNews} label="Latest news" onChange={(v) => update('showLatestNews', v)} />
                <CheckRow checked={draft.newsNotification} label="News notification" onChange={(v) => update('newsNotification', v)} />
                <CheckRow checked={draft.showVolume} label="Show volume histogram" onChange={(v) => update('showVolume', v)} />
              </>
            )}
          </div>
        </div>

        <div className="relative flex items-center justify-between border-t border-slate-200 px-5 py-3 dark:border-slate-700">
          <div className="relative">
            <button
              onClick={() => setTemplateMenu((v) => !v)}
              className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800"
            >
              <span>Template</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {templateMenu && (
              <div className="absolute bottom-10 left-0 z-10 w-44 rounded-lg border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-slate-800">
                <button
                  onClick={() => {
                    setDraft(DEFAULT_CHART_SETTINGS);
                    setTemplateMenu(false);
                  }}
                  className="w-full rounded px-3 py-1.5 text-left text-xs hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  Apply defaults
                </button>
                <button
                  onClick={() => {
                    setDraft({
                      ...DEFAULT_CHART_SETTINGS,
                      upColor: '#26a69a',
                      downColor: '#ef5350',
                      borderUpColor: '#26a69a',
                      borderDownColor: '#ef5350',
                      wickUpColor: '#26a69a',
                      wickDownColor: '#ef5350',
                    });
                    setTemplateMenu(false);
                  }}
                  className="w-full rounded px-3 py-1.5 text-left text-xs hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  Classic Green/Red
                </button>
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-1.5 text-xs font-medium hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                onApply(draft);
                onClose();
              }}
              className="rounded-lg bg-slate-900 px-5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-700"
            >
              Ok
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
