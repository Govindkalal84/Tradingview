'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import {
  ColorType,
  createChart,
  CrosshairMode,
  PriceScaleMode,
  type IChartApi,
  type IPriceLine,
  type ISeriesApi,
  type Time,
  type UTCTimestamp,
} from 'lightweight-charts';
import { BarChart2, Crosshair, Minus, Square, Trash2, TrendingUp } from 'lucide-react';
import type { RangePreset } from '@/components/BottomToolbar';
import { fetchHistoricalCandles } from '@/services/historyApi';
import { subscribeLiveCandle } from '@/services/marketWebSocket';
import { TIMEFRAMES } from '@/services/symbolsCatalog';
import type { ChartSettings } from '@/types/chartSettings';
import type { Candle, SymbolItem, Timeframe } from '@/types/market';

export interface TradingChartHandle {
  fitContent: () => void;
  takeSnapshot: () => void;
  setVisibleRangePreset: (preset: RangePreset) => void;
  scrollToDate: (isoDate: string) => void;
  setAutoScale: () => void;
}

interface TradingChartProps {
  symbolItem: SymbolItem;
  timeframe: Timeframe;
  dark: boolean;
  chartType: 'candle' | 'line';
  settings: ChartSettings;
  onSourceChange: (source: string) => void;
  onToggleLogScale?: () => void;
}

type ToolMode = 'cursor' | 'trend' | 'hline' | 'box';
interface DrawingShape {
  type: 'trend' | 'box';
  t1: Time;
  p1: number;
  t2: Time;
  p2: number;
}

const TradingChart = forwardRef<TradingChartHandle, TradingChartProps>(function TradingChart(
  { symbolItem, timeframe, dark, chartType, settings, onSourceChange, onToggleLogScale },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const lineRef = useRef<ISeriesApi<'Line'> | null>(null);
  const volRef = useRef<ISeriesApi<'Histogram'> | null>(null);
  const emaRef = useRef<ISeriesApi<'Line'> | null>(null);
  const priceLinesRef = useRef<IPriceLine[]>([]);
  const highLowLinesRef = useRef<IPriceLine[]>([]);
  const drawingsRef = useRef<DrawingShape[]>([]);
  const draftRef = useRef<{ time: Time; price: number } | null>(null);
  const candlesDataRef = useRef<Candle[]>([]);

  const [tool, setTool] = useState<ToolMode>('cursor');
  const [showEma, setShowEma] = useState(true);
  const [showVol, setShowVol] = useState(true);
  const [liveBadge, setLiveBadge] = useState('Real-time');
  const [hudBar, setHudBar] = useState<Candle | null>(null);
  const [countdown, setCountdown] = useState('--:--');
  const [toast, setToast] = useState('');

  useImperativeHandle(ref, () => ({
    fitContent: () => chartRef.current?.timeScale().fitContent(),
    takeSnapshot: () => {
      const canvas = chartRef.current?.takeScreenshot();
      if (!canvas) return;
      const a = document.createElement('a');
      a.href = canvas.toDataURL();
      a.download = `${symbolItem.symbol}_${timeframe}.png`;
      a.click();
    },
    setVisibleRangePreset: (preset: RangePreset) => {
      const ts = chartRef.current?.timeScale();
      const bars = candlesDataRef.current;
      if (!ts || bars.length < 2) return;
      if (preset === 'ALL') {
        ts.fitContent();
        return;
      }
      const last = bars[bars.length - 1].time;
      const first = bars[0].time;
      let from = first;
      if (preset === 'YTD') {
        const yr = new Date(last * 1000).getUTCFullYear();
        from = Math.floor(Date.UTC(yr, 0, 1) / 1000);
      } else {
        const daysMap: Record<Exclude<RangePreset, 'ALL' | 'YTD'>, number> = {
          '1D': 1,
          '5D': 5,
          '1M': 30,
          '3M': 90,
          '6M': 180,
          '1Y': 365,
          '5Y': 1825,
        };
        from = last - daysMap[preset] * 86400;
      }
      const clampedFrom = Math.max(first, from);
      if (clampedFrom >= last) {
        ts.fitContent();
        return;
      }
      try {
        ts.setVisibleRange({ from: clampedFrom as UTCTimestamp, to: last as UTCTimestamp });
      } catch {
        ts.fitContent();
      }
    },
    scrollToDate: (isoDate: string) => {
      const ts = chartRef.current?.timeScale();
      const bars = candlesDataRef.current;
      if (!ts || bars.length < 2) return;
      const target = Math.floor(new Date(`${isoDate}T00:00:00Z`).getTime() / 1000);
      if (Number.isNaN(target)) return;
      const first = bars[0].time;
      const last = bars[bars.length - 1].time;
      if (target < first || target > last) {
        showMsg('Date outside loaded history');
        return;
      }
      const halfSpan = Math.max(3600, Math.floor((last - first) / 6));
      const from = Math.max(first, target - halfSpan);
      const to = Math.min(last, target + halfSpan);
      if (from < to) {
        try {
          ts.setVisibleRange({ from: from as UTCTimestamp, to: to as UTCTimestamp });
        } catch {
          ts.fitContent();
        }
      }
    },
    setAutoScale: () => {
      const scaleId = settings.scalesPlacement === 'Left' ? 'left' : 'right';
      chartRef.current?.priceScale(scaleId).applyOptions({ autoScale: true });
      chartRef.current?.timeScale().fitContent();
    },
  }));

  const showMsg = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2200);
  };

  const redrawSvg = () => {
    const svg = svgRef.current;
    const chart = chartRef.current;
    const activeSeries = candleRef.current ?? lineRef.current;
    if (!svg || !chart || !activeSeries) return;

    svg.innerHTML = drawingsRef.current
      .map((d) => {
        const x1 = chart.timeScale().timeToCoordinate(d.t1);
        const y1 = activeSeries.priceToCoordinate(d.p1);
        const x2 = chart.timeScale().timeToCoordinate(d.t2);
        const y2 = activeSeries.priceToCoordinate(d.p2);
        if (x1 === null || y1 === null || x2 === null || y2 === null) return '';
        if (d.type === 'trend') {
          return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#2962ff" stroke-width="1.8" />`;
        }
        return `<rect x="${Math.min(x1, x2)}" y="${Math.min(y1, y2)}" width="${Math.abs(x2 - x1)}" height="${Math.abs(y2 - y1)}" fill="rgba(8,153,129,0.2)" stroke="#089981" stroke-width="1" />`;
      })
      .join('');
  };

  const syncPriceLines = (bars: Candle[], s: ChartSettings) => {
    highLowLinesRef.current.forEach((l) => candleRef.current?.removePriceLine(l));
    highLowLinesRef.current = [];
    if (!bars.length || !candleRef.current) return;

    if (s.highAndLow === 'Visible') {
      let maxH = -Infinity;
      let minL = Infinity;
      for (const b of bars) {
        if (b.high > maxH) maxH = b.high;
        if (b.low < minL) minL = b.low;
      }
      highLowLinesRef.current.push(
        candleRef.current.createPriceLine({
          price: maxH,
          color: s.highAndLowColor,
          lineWidth: 1,
          lineStyle: 2,
          axisLabelVisible: true,
          title: 'High',
        }),
        candleRef.current.createPriceLine({
          price: minL,
          color: s.highAndLowColor,
          lineWidth: 1,
          lineStyle: 2,
          axisLabelVisible: true,
          title: 'Low',
        })
      );
    }

    if (s.prevDayClose === 'Visible' && bars.length > 1) {
      const prevClose = bars[bars.length - 2].close;
      highLowLinesRef.current.push(
        candleRef.current.createPriceLine({
          price: prevClose,
          color: s.prevDayCloseColor,
          lineWidth: 1,
          lineStyle: 3,
          axisLabelVisible: true,
          title: 'Prev Close',
        })
      );
    }

    if (s.bidAndAsk === 'Visible') {
      const last = bars[bars.length - 1].close;
      const spread = Math.max(last * 0.0001, 0.01);
      highLowLinesRef.current.push(
        candleRef.current.createPriceLine({
          price: last - spread / 2,
          color: s.bidColor,
          lineWidth: 1,
          lineStyle: 1,
          axisLabelVisible: true,
          title: 'Bid',
        }),
        candleRef.current.createPriceLine({
          price: last + spread / 2,
          color: s.askColor,
          lineWidth: 1,
          lineStyle: 1,
          axisLabelVisible: true,
          title: 'Ask',
        })
      );
    }
  };

  useEffect(() => {
    if (!containerRef.current) return;
    const chart = createChart(containerRef.current, {
      layout: { background: { color: 'transparent' }, textColor: dark ? '#f1f5f9' : '#0f172a' },
      grid: {
        vertLines: { color: 'rgba(148,163,184,0.14)' },
        horzLines: { color: 'rgba(148,163,184,0.14)' },
      },
      crosshair: { mode: CrosshairMode.Normal },
      timeScale: { borderColor: 'rgba(148,163,184,0.2)', timeVisible: true },
      rightPriceScale: { borderColor: 'rgba(148,163,184,0.2)' },
    });

    const candles = chart.addCandlestickSeries({
      upColor: '#089981',
      downColor: '#f23645',
      borderUpColor: '#089981',
      borderDownColor: '#f23645',
      wickUpColor: '#089981',
      wickDownColor: '#f23645',
    });
    const line = chart.addLineSeries({ color: '#2962ff', lineWidth: 2, visible: false });
    const vol = chart.addHistogramSeries({ priceFormat: { type: 'volume' }, priceScaleId: '' });
    vol.priceScale().applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } });
    const ema = chart.addLineSeries({ color: '#2962ff', lineWidth: 1, priceLineVisible: false });

    chartRef.current = chart;
    candleRef.current = candles;
    lineRef.current = line;
    volRef.current = vol;
    emaRef.current = ema;

    const ro = new ResizeObserver(() => {
      if (!containerRef.current) return;
      chart.applyOptions({
        width: containerRef.current.clientWidth,
        height: containerRef.current.clientHeight,
      });
      redrawSvg();
    });
    ro.observe(containerRef.current);
    chart.timeScale().subscribeVisibleTimeRangeChange(redrawSvg);

    return () => {
      ro.disconnect();
      chart.remove();
    };
  }, []);

  // Live countdown to bar close
  useEffect(() => {
    const tfSec = (TIMEFRAMES.find((t) => t.value === timeframe) ?? TIMEFRAMES[2]).seconds;
    const tick = () => {
      const now = Math.floor(Date.now() / 1000);
      const rem = tfSec - (now % tfSec);
      const hrs = Math.floor(rem / 3600);
      const mins = Math.floor((rem % 3600) / 60);
      const secs = rem % 60;
      const mm = String(mins).padStart(2, '0');
      const ss = String(secs).padStart(2, '0');
      setCountdown(hrs > 0 ? `${hrs}:${mm}:${ss}` : `${mm}:${ss}`);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [timeframe]);

  // Apply ChartSettings + Theme live
  useEffect(() => {
    const mode = settings.logScale ? PriceScaleMode.Logarithmic : PriceScaleMode.Normal;
    const isLeft = settings.scalesPlacement === 'Left';
    const scaleId = isLeft ? 'left' : 'right';

    const bgTop =
      dark && settings.backgroundColor === '#ffffff' ? '#0f172a' : settings.backgroundColor;
    const bgBottom =
      dark && settings.backgroundGradientBottom === '#f1f5f9'
        ? '#1e293b'
        : settings.backgroundGradientBottom;
    const textCol =
      dark && settings.scaleTextColor === '#131722' ? '#f1f5f9' : settings.scaleTextColor;

    const precisionMap: Record<ChartSettings['precision'], { precision: number; minMove: number } | null> = {
      Default: null,
      '1/100': { precision: 2, minMove: 0.01 },
      '1/1000': { precision: 3, minMove: 0.001 },
      '1/10000': { precision: 4, minMove: 0.0001 },
      '1/100000': { precision: 5, minMove: 0.00001 },
    };
    const pf = precisionMap[settings.precision];

    chartRef.current?.applyOptions({
      layout: {
        background:
          settings.backgroundMode === 'Gradient'
            ? { type: ColorType.VerticalGradient, topColor: bgTop, bottomColor: bgBottom }
            : { type: ColorType.Solid, color: bgTop },
        textColor: textCol,
        fontSize: settings.scaleFontSize,
      },
      grid: {
        vertLines: { visible: settings.showVertGrid, color: settings.vertGridColor },
        horzLines: { visible: settings.showHorzGrid, color: settings.horzGridColor },
      },
      crosshair: {
        vertLine: { color: settings.crosshairColor },
        horzLine: { color: settings.crosshairColor },
      },
      timeScale: {
        borderColor: settings.scaleLineColor,
        rightOffset: settings.marginRightBars,
        timeVisible: true,
      },
      rightPriceScale: { visible: !isLeft, mode, borderColor: settings.scaleLineColor },
      leftPriceScale: { visible: isLeft, mode, borderColor: settings.scaleLineColor },
      watermark: {
        visible: settings.watermarkMode !== 'None',
        text: settings.watermarkMode === 'Symbol' ? `${symbolItem.symbol} · ${timeframe}` : symbolItem.symbol,
        color:
          /^#[0-9a-f]{6}$/i.test(settings.watermarkColor)
            ? `${settings.watermarkColor}33`
            : settings.watermarkColor,
        fontSize: 42,
        horzAlign: 'center',
        vertAlign: 'center',
      },
    });

    chartRef.current?.priceScale(scaleId).applyOptions({
      scaleMargins: {
        top: settings.marginTop / 100,
        bottom: settings.marginBottom / 100,
      },
    });

    candleRef.current?.applyOptions({
      upColor: settings.showBody ? settings.upColor : 'rgba(0,0,0,0)',
      downColor: settings.showBody ? settings.downColor : 'rgba(0,0,0,0)',
      borderVisible: settings.showBorders,
      borderUpColor: settings.borderUpColor,
      borderDownColor: settings.borderDownColor,
      wickVisible: settings.showWick,
      wickUpColor: settings.wickUpColor,
      wickDownColor: settings.wickDownColor,
      lastValueVisible: settings.symbolLabel !== 'Hidden',
      priceLineVisible: settings.symbolLabel === 'Value, line',
      priceLineColor: settings.symbolLineColor,
      ...(pf ? { priceFormat: { type: 'price', precision: pf.precision, minMove: pf.minMove } } : {}),
    });

    volRef.current?.applyOptions({ visible: showVol && settings.showVolume });
    syncPriceLines(candlesDataRef.current, settings);
  }, [dark, settings, showVol, symbolItem.symbol, timeframe]);

  useEffect(() => {
    candleRef.current?.applyOptions({ visible: chartType === 'candle' });
    lineRef.current?.applyOptions({ visible: chartType === 'line' });
    emaRef.current?.applyOptions({
      visible: showEma && chartType === 'candle',
      lastValueVisible: settings.indicatorsLabel !== 'Hidden',
    });
  }, [chartType, showEma, settings.indicatorsLabel]);

  useEffect(() => {
    let unsub = () => {};
    let cancelled = false;

    fetchHistoricalCandles(symbolItem, timeframe).then(({ candles, source }) => {
      if (cancelled) return;
      candlesDataRef.current = candles;
      onSourceChange(source);

      const formatted = candles.map((c) => ({ ...c, time: c.time as UTCTimestamp }));
      candleRef.current?.setData(formatted);
      lineRef.current?.setData(formatted.map((c) => ({ time: c.time, value: c.close })));
      volRef.current?.setData(
        formatted.map((c) => ({
          time: c.time,
          value: c.volume,
          color: c.close >= c.open ? 'rgba(8,153,129,0.28)' : 'rgba(242,54,69,0.28)',
        }))
      );

      const emaData: { time: UTCTimestamp; value: number }[] = [];
      const k = 2 / 21;
      let prev = 0;
      for (let i = 0; i < formatted.length; i++) {
        if (i < 19) continue;
        if (i === 19) {
          prev = formatted.slice(0, 20).reduce((s, b) => s + b.close, 0) / 20;
        } else {
          prev = formatted[i].close * k + prev * (1 - k);
        }
        emaData.push({ time: formatted[i].time, value: Number(prev.toFixed(4)) });
      }
      emaRef.current?.setData(emaData);

      syncPriceLines(candles, settings);

      if (candles.length) {
        setHudBar(candles[candles.length - 1]);
        chartRef.current?.timeScale().fitContent();
      }

      unsub = subscribeLiveCandle(symbolItem, timeframe, candles[candles.length - 1], (bar, label) => {
        if (cancelled) return;
        setLiveBadge(label);
        const t = bar.time as UTCTimestamp;
        candleRef.current?.update({ ...bar, time: t });
        lineRef.current?.update({ time: t, value: bar.close });
        volRef.current?.update({
          time: t,
          value: bar.volume,
          color: bar.close >= bar.open ? 'rgba(8,153,129,0.28)' : 'rgba(242,54,69,0.28)',
        });
        setHudBar(bar);
      });
    });

    return () => {
      cancelled = true;
      unsub();
    };
  }, [symbolItem, timeframe]);

  const handleOverlayClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (tool === 'cursor' || !svgRef.current || !chartRef.current || !candleRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const price = candleRef.current.coordinateToPrice(e.clientY - rect.top);
    const time = chartRef.current.timeScale().coordinateToTime(e.clientX - rect.left);
    if (price === null || time === null) return;

    if (tool === 'hline') {
      priceLinesRef.current.push(
        candleRef.current.createPriceLine({
          price,
          color: '#2962ff',
          lineWidth: 1,
          lineStyle: 2,
          axisLabelVisible: true,
          title: 'Level',
        })
      );
      setTool('cursor');
      showMsg(`Horizontal level at ${price.toFixed(2)}`);
      return;
    }

    if (!draftRef.current) {
      draftRef.current = { time, price };
      showMsg('Click second point');
    } else {
      drawingsRef.current.push({
        type: tool,
        t1: draftRef.current.time,
        p1: draftRef.current.price,
        t2: time,
        p2: price,
      });
      draftRef.current = null;
      setTool('cursor');
      redrawSvg();
    }
  };

  const clearDrawings = () => {
    drawingsRef.current = [];
    priceLinesRef.current.forEach((l) => candleRef.current?.removePriceLine(l));
    priceLinesRef.current = [];
    redrawSvg();
    showMsg('Drawings cleared');
  };

  return (
    <div className="flex h-full gap-2">
      <aside className="glass-panel flex w-12 flex-col items-center gap-1.5 py-2.5">
        <button onClick={() => setTool('cursor')} className={`rounded-lg p-2 ${tool === 'cursor' ? 'bg-blue-600/15 text-blue-600' : 'text-slate-500 hover:bg-slate-500/10'}`} title="Crosshair">
          <Crosshair className="h-4 w-4" />
        </button>
        <button onClick={() => setTool('trend')} className={`rounded-lg p-2 ${tool === 'trend' ? 'bg-blue-600/15 text-blue-600' : 'text-slate-500 hover:bg-slate-500/10'}`} title="Trend Line">
          <TrendingUp className="h-4 w-4" />
        </button>
        <button onClick={() => setTool('hline')} className={`rounded-lg p-2 ${tool === 'hline' ? 'bg-blue-600/15 text-blue-600' : 'text-slate-500 hover:bg-slate-500/10'}`} title="Horizontal Line">
          <Minus className="h-4 w-4" />
        </button>
        <button onClick={() => setTool('box')} className={`rounded-lg p-2 ${tool === 'box' ? 'bg-blue-600/15 text-blue-600' : 'text-slate-500 hover:bg-slate-500/10'}`} title="FVG Box">
          <Square className="h-4 w-4" />
        </button>
        <div className="my-1 h-px w-6 bg-slate-400/25" />
        <button onClick={() => setShowEma((v) => !v)} className={`rounded-lg p-2 text-xs font-bold ${showEma ? 'text-blue-600' : 'text-slate-400'}`} title="EMA 20">
          EMA
        </button>
        <button onClick={() => setShowVol((v) => !v)} className={`rounded-lg p-2 ${showVol ? 'text-emerald-600' : 'text-slate-400'}`} title="Volume">
          <BarChart2 className="h-4 w-4" />
        </button>
        <div className="my-1 h-px w-6 bg-slate-400/25" />
        <button onClick={clearDrawings} className="rounded-lg p-2 text-slate-500 hover:text-rose-500" title="Clear Drawings">
          <Trash2 className="h-4 w-4" />
        </button>
      </aside>

      <main className="glass-panel relative flex-1 overflow-hidden">
        <div className="pointer-events-none absolute left-4 top-3 z-10 flex flex-col gap-1.5">
          {settings.showTitle && (
            <div className="flex items-center gap-2 text-sm font-bold">
              {settings.showLogo && (
                <span
                  className="grid h-5 w-5 place-items-center rounded-full text-[10px] font-bold text-white"
                  style={{ backgroundColor: symbolItem.color }}
                >
                  {symbolItem.tag}
                </span>
              )}
              <span>
                {settings.titleMode === 'Ticker'
                  ? `${symbolItem.symbol} \u00B7 ${timeframe}`
                  : `${symbolItem.name} \u00B7 ${timeframe} \u00B7 ${symbolItem.exchange}`}
              </span>
              {settings.showMarketStatus && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                  {liveBadge}
                </span>
              )}
              {settings.countdownToBarClose && (
                <span className="rounded-md bg-slate-500/15 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-slate-600 dark:text-slate-300">
                  {countdown}
                </span>
              )}
            </div>
          )}

          {settings.showBuySell && hudBar && (
            <div className="pointer-events-auto flex items-center gap-2">
              <button
                onClick={() => showMsg(`SELL ${symbolItem.symbol} @ ${hudBar.close}`)}
                className="flex min-w-[74px] flex-col items-center rounded-lg border border-rose-400/60 bg-white/85 px-2.5 py-0.5 text-xs font-bold text-rose-500 backdrop-blur dark:bg-slate-900/80"
              >
                <span className="tabular-nums">{hudBar.close}</span>
                <span className="text-[9px] font-semibold">SELL</span>
              </button>
              <button
                onClick={() => showMsg(`BUY ${symbolItem.symbol} @ ${hudBar.close}`)}
                className="flex min-w-[74px] flex-col items-center rounded-lg border border-blue-400/60 bg-white/85 px-2.5 py-0.5 text-xs font-bold text-blue-600 backdrop-blur dark:bg-slate-900/80"
              >
                <span className="tabular-nums">{hudBar.close}</span>
                <span className="text-[9px] font-semibold">BUY</span>
              </button>
            </div>
          )}

          {(settings.showOhlc || settings.showBarChange || settings.showVolumeStatus) && hudBar && (
            <div className="flex flex-wrap gap-3 text-xs tabular-nums text-slate-500">
              {settings.showOhlc && (
                <>
                  <span>O <b className="text-slate-800 dark:text-slate-100">{hudBar.open}</b></span>
                  <span>H <b className="text-slate-800 dark:text-slate-100">{hudBar.high}</b></span>
                  <span>L <b className="text-slate-800 dark:text-slate-100">{hudBar.low}</b></span>
                  <span>C <b className={hudBar.close >= hudBar.open ? 'text-emerald-600' : 'text-rose-500'}>{hudBar.close}</b></span>
                </>
              )}
              {settings.showBarChange && (() => {
                const diff = hudBar.close - hudBar.open;
                const pct = hudBar.open ? (diff / hudBar.open) * 100 : 0;
                const sign = diff >= 0 ? '+' : '';
                return (
                  <span className={diff >= 0 ? 'font-semibold text-emerald-600' : 'font-semibold text-rose-500'}>
                    {`${sign}${diff.toFixed(2)} (${sign}${pct.toFixed(2)}%)`}
                  </span>
                );
              })()}
              {settings.showVolumeStatus && (
                <span>Vol <b className="text-slate-800 dark:text-slate-100">{hudBar.volume.toLocaleString()}</b></span>
              )}
            </div>
          )}
        </div>

        <div ref={containerRef} className="h-full w-full" />
        <svg
          ref={svgRef}
          onClick={handleOverlayClick}
          className={`absolute inset-0 z-10 h-full w-full ${
            tool !== 'cursor' ? 'pointer-events-auto cursor-crosshair' : 'pointer-events-none'
          }`}
        />

        {settings.currencyAndUnit !== 'Hidden' && (
          <div className="pointer-events-none absolute right-14 top-2.5 z-10 rounded bg-slate-500/15 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
            USD
          </div>
        )}

        {settings.scaleModes !== 'Hidden' && (
          <div className="absolute bottom-8 right-14 z-10 flex gap-1">
            <button
              onClick={() => {
                const scaleId = settings.scalesPlacement === 'Left' ? 'left' : 'right';
                chartRef.current?.priceScale(scaleId).applyOptions({ autoScale: true });
              }}
              title="Auto scale"
              className="rounded border border-slate-400/30 bg-white/80 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 backdrop-blur hover:bg-slate-200/70 dark:bg-slate-900/80 dark:text-slate-300"
            >
              A
            </button>
            {onToggleLogScale && (
              <button
                onClick={onToggleLogScale}
                title="Logarithmic scale"
                className={`rounded border px-1.5 py-0.5 text-[10px] font-bold backdrop-blur ${
                  settings.logScale
                    ? 'border-blue-500/50 bg-blue-600/20 text-blue-600'
                    : 'border-slate-400/30 bg-white/80 text-slate-600 hover:bg-slate-200/70 dark:bg-slate-900/80 dark:text-slate-300'
                }`}
              >
                L
              </button>
            )}
          </div>
        )}

        {toast && (
          <div className="absolute bottom-4 left-4 z-20 rounded-xl bg-slate-900 px-3.5 py-2 text-xs text-white shadow-lg">
            {toast}
          </div>
        )}
      </main>
    </div>
  );
});

export default TradingChart;
