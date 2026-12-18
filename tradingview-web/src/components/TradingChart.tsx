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
import {
  AlignJustify,
  BarChart2,
  Brush,
  Crosshair,
  Eye,
  EyeOff,
  GripVertical,
  Lock,
  Magnet,
  Minus,
  Ruler,
  Square,
  Trash2,
  TrendingUp,
  Type,
  ZoomIn,
} from 'lucide-react';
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

type ToolMode = 'cursor' | 'trend' | 'hline' | 'box' | 'fib' | 'measure';
interface DrawingShape {
  type: 'trend' | 'box' | 'fib' | 'measure';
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
  const [magnetOn, setMagnetOn] = useState(false);
  const [stayInDrawing, setStayInDrawing] = useState(false);
  const [lockedOn, setLockedOn] = useState(false);
  const [hideDrawings, setHideDrawings] = useState(false);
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
    if (hideDrawings) {
      svg.innerHTML = '';
      return;
    }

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
        if (d.type === 'fib') {
          const left = Math.min(x1, x2);
          const right = Math.max(x1, x2);
          const levels = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1];
          return levels
            .map((lvl) => {
              const y = y1 + (y2 - y1) * lvl;
              const priceVal = (d.p1 + (d.p2 - d.p1) * lvl).toFixed(2);
              return `<line x1="${left}" y1="${y}" x2="${right}" y2="${y}" stroke="#2962ff" stroke-width="1" stroke-dasharray="3,2" /><text x="${left + 4}" y="${y - 3}" fill="#2962ff" font-size="10">${lvl} (${priceVal})</text>`;
            })
            .join('');
        }
        if (d.type === 'measure') {
          const pct = d.p1 ? (((d.p2 - d.p1) / d.p1) * 100).toFixed(2) : '0.00';
          const diff = (d.p2 - d.p1).toFixed(2);
          const up = d.p2 >= d.p1;
          const col = up ? '#2962ff' : '#f23645';
          const fill = up ? 'rgba(41,98,255,0.12)' : 'rgba(242,54,69,0.12)';
          const rx = Math.min(x1, x2);
          const ry = Math.min(y1, y2);
          const rw = Math.abs(x2 - x1);
          const rh = Math.abs(y2 - y1);
          return `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" fill="${fill}" stroke="${col}" stroke-width="1" /><text x="${rx + 6}" y="${ry + 14}" fill="${col}" font-size="11" font-weight="600">${diff} (${pct}%)</text>`;
        }
        return `<rect x="${Math.min(x1, x2)}" y="${Math.min(y1, y2)}" width="${Math.abs(x2 - x1)}" height="${Math.abs(y2 - y1)}" fill="rgba(8,153,129,0.18)" stroke="#089981" stroke-width="1" />`;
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
      layout: { background: { color: dark ? '#131722' : '#ffffff' }, textColor: dark ? '#d1d4dc' : '#131722' },
      grid: {
        vertLines: { visible: false, color: dark ? '#2a2e39' : '#e0e3eb' },
        horzLines: { visible: false, color: dark ? '#2a2e39' : '#e0e3eb' },
      },
      crosshair: { mode: CrosshairMode.Normal },
      timeScale: { borderColor: dark ? '#2a2e39' : '#e0e3eb', timeVisible: true },
      rightPriceScale: { borderColor: dark ? '#2a2e39' : '#e0e3eb' },
    });

    const candles = chart.addCandlestickSeries({
      upColor: '#089981',
      downColor: '#f23645',
      borderUpColor: '#131722',
      borderDownColor: '#131722',
      wickUpColor: '#131722',
      wickDownColor: '#131722',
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
        mode: magnetOn ? CrosshairMode.Magnet : CrosshairMode.Normal,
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
    redrawSvg();
  }, [dark, settings, showVol, magnetOn, hideDrawings, symbolItem.symbol, timeframe]);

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
      if (!stayInDrawing) setTool('cursor');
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
      if (!stayInDrawing) setTool('cursor');
      redrawSvg();
    }
  };

  const clearDrawings = () => {
    if (lockedOn) {
      showMsg('Drawings are locked');
      return;
    }
    drawingsRef.current = [];
    priceLinesRef.current.forEach((l) => candleRef.current?.removePriceLine(l));
    priceLinesRef.current = [];
    redrawSvg();
    showMsg('Drawings cleared');
  };

  const toolBtnCls = (active: boolean) =>
    `grid h-9 w-9 place-items-center rounded-md transition ${
      active
        ? 'bg-[#f0f3fa] text-[#2962ff] dark:bg-[#2a2e39]'
        : 'text-[#131722] hover:bg-[#f0f3fa] dark:text-[#d1d4dc] dark:hover:bg-[#2a2e39]'
    }`;

  return (
    <div className="flex h-full min-w-0 gap-[3px]">
      <aside className="tv-surface flex w-[52px] flex-col items-center justify-between py-1.5 select-none">
        <div className="flex flex-col items-center gap-0.5">
          <button onClick={() => setTool('cursor')} className={toolBtnCls(tool === 'cursor')} title="Crosshair">
            <Crosshair className="h-[18px] w-[18px]" />
          </button>
          <button onClick={() => setTool('trend')} className={toolBtnCls(tool === 'trend')} title="Trend line">
            <TrendingUp className="h-[18px] w-[18px]" />
          </button>
          <button onClick={() => setTool('hline')} className={toolBtnCls(tool === 'hline')} title="Horizontal line">
            <Minus className="h-[18px] w-[18px]" />
          </button>
          <button onClick={() => setTool('fib')} className={toolBtnCls(tool === 'fib')} title="Fib retracement">
            <AlignJustify className="h-[18px] w-[18px]" />
          </button>
          <button onClick={() => setTool('box')} className={toolBtnCls(tool === 'box')} title="Rectangle / FVG Box">
            <Square className="h-[18px] w-[18px]" />
          </button>
          <button onClick={() => showMsg('Brush tool coming soon')} className={toolBtnCls(false)} title="Brush">
            <Brush className="h-[18px] w-[18px]" />
          </button>
          <button onClick={() => showMsg('Text annotation coming soon')} className={toolBtnCls(false)} title="Text">
            <Type className="h-[18px] w-[18px]" />
          </button>

          <div className="my-1 h-px w-7 bg-[#e0e3eb] dark:bg-[#2a2e39]" />

          <button onClick={() => setTool('measure')} className={toolBtnCls(tool === 'measure')} title="Measure">
            <Ruler className="h-[18px] w-[18px]" />
          </button>
          <button onClick={() => chartRef.current?.timeScale().fitContent()} className={toolBtnCls(false)} title="Zoom / Fit">
            <ZoomIn className="h-[18px] w-[18px]" />
          </button>

          <div className="my-1 h-px w-7 bg-[#e0e3eb] dark:bg-[#2a2e39]" />

          <button onClick={() => setMagnetOn((v) => !v)} className={toolBtnCls(magnetOn)} title="Magnet mode (OHLC snap)">
            <Magnet className="h-[18px] w-[18px]" />
          </button>
          <button onClick={() => setStayInDrawing((v) => !v)} className={toolBtnCls(stayInDrawing)} title="Stay in drawing mode">
            <span className="text-[11px] font-bold">Pin</span>
          </button>
          <button onClick={() => setLockedOn((v) => !v)} className={toolBtnCls(lockedOn)} title="Lock all drawings">
            <Lock className="h-[18px] w-[18px]" />
          </button>
          <button onClick={() => setHideDrawings((v) => !v)} className={toolBtnCls(hideDrawings)} title="Hide all drawings">
            {hideDrawings ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
          </button>

          <div className="my-1 h-px w-7 bg-[#e0e3eb] dark:bg-[#2a2e39]" />

          <button onClick={() => setShowEma((v) => !v)} className={toolBtnCls(showEma)} title="EMA 20">
            <span className="text-[11px] font-bold">EMA</span>
          </button>
          <button onClick={() => setShowVol((v) => !v)} className={toolBtnCls(showVol)} title="Volume">
            <BarChart2 className="h-[18px] w-[18px]" />
          </button>
        </div>

        <button
          onClick={clearDrawings}
          className="grid h-9 w-9 place-items-center rounded-md text-[#787b86] hover:bg-[#f0f3fa] hover:text-[#f23645] dark:hover:bg-[#2a2e39]"
          title="Remove drawings"
        >
          <Trash2 className="h-[18px] w-[18px]" />
        </button>
      </aside>

      <main className="tv-surface relative min-w-0 flex-1 overflow-hidden">
        {/* Top-left TradingView legend + OHLC + SELL/BUY */}
        <div className="pointer-events-none absolute left-3 top-2.5 z-10 flex flex-col gap-1">
          {settings.showTitle && (
            <div className="flex flex-wrap items-center gap-1.5 text-[13px] font-semibold">
              {settings.showLogo && (
                <span
                  className="grid h-[18px] w-[18px] place-items-center rounded-full text-[9px] font-bold text-white"
                  style={{ backgroundColor: symbolItem.color }}
                >
                  {symbolItem.tag}
                </span>
              )}
              <span className="text-[#131722] dark:text-[#d1d4dc]">
                {settings.titleMode === 'Ticker'
                  ? `${symbolItem.symbol} \u00B7 ${timeframe}`
                  : `${symbolItem.name} \u00B7 ${timeframe} \u00B7 ${symbolItem.exchange}`}
              </span>
              {settings.showMarketStatus && (
                <span
                  title={liveBadge}
                  className="inline-flex items-center gap-1 text-[11px] font-normal text-[#089981]"
                >
                  <span className="h-2 w-2 rounded-full bg-[#089981]" />
                  <span>{liveBadge}</span>
                </span>
              )}
              {settings.countdownToBarClose && (
                <span className="rounded bg-[#f0f3fa] px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-[#787b86] dark:bg-[#2a2e39]">
                  {countdown}
                </span>
              )}
            </div>
          )}

          {(settings.showOhlc || settings.showBarChange || settings.showVolumeStatus) && hudBar && (
            <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums text-[#787b86]">
              {settings.showOhlc && (
                <>
                  <span>O<b className={`ml-0.5 font-normal ${hudBar.close >= hudBar.open ? 'text-[#089981]' : 'text-[#f23645]'}`}>{hudBar.open}</b></span>
                  <span>H<b className={`ml-0.5 font-normal ${hudBar.close >= hudBar.open ? 'text-[#089981]' : 'text-[#f23645]'}`}>{hudBar.high}</b></span>
                  <span>L<b className={`ml-0.5 font-normal ${hudBar.close >= hudBar.open ? 'text-[#089981]' : 'text-[#f23645]'}`}>{hudBar.low}</b></span>
                  <span>C<b className={`ml-0.5 font-normal ${hudBar.close >= hudBar.open ? 'text-[#089981]' : 'text-[#f23645]'}`}>{hudBar.close}</b></span>
                </>
              )}
              {settings.showBarChange && (() => {
                const diff = hudBar.close - hudBar.open;
                const pct = hudBar.open ? (diff / hudBar.open) * 100 : 0;
                const sign = diff >= 0 ? '+' : '';
                return (
                  <span className={diff >= 0 ? 'text-[#089981]' : 'text-[#f23645]'}>
                    {`${sign}${diff.toFixed(2)} (${sign}${pct.toFixed(2)}%)`}
                  </span>
                );
              })()}
              {settings.showVolumeStatus && (
                <span>Vol <b className="font-normal text-[#131722] dark:text-[#d1d4dc]">{hudBar.volume.toLocaleString()}</b></span>
              )}
            </div>
          )}

          {settings.showBuySell && hudBar && (
            <div className="pointer-events-auto mt-0.5 flex items-center gap-1.5">
              <button
                onClick={() => showMsg(`SELL ${symbolItem.symbol} @ ${hudBar.close}`)}
                className="flex min-w-[70px] flex-col items-center rounded border border-[#f23645] bg-white/95 px-2 py-0.5 text-[11px] font-bold leading-tight text-[#f23645] hover:bg-[#f23645]/10 dark:bg-[#131722]/90"
              >
                <span className="tabular-nums">{hudBar.close}</span>
                <span className="text-[9px] font-semibold">SELL</span>
              </button>
              <span className="text-[11px] tabular-nums text-[#787b86]">0.0</span>
              <button
                onClick={() => showMsg(`BUY ${symbolItem.symbol} @ ${hudBar.close}`)}
                className="flex min-w-[70px] flex-col items-center rounded border border-[#2962ff] bg-white/95 px-2 py-0.5 text-[11px] font-bold leading-tight text-[#2962ff] hover:bg-[#2962ff]/10 dark:bg-[#131722]/90"
              >
                <span className="tabular-nums">{hudBar.close}</span>
                <span className="text-[9px] font-semibold">BUY</span>
              </button>
            </div>
          )}
        </div>

        {/* Floating Favorite Drawing Tools Bar */}
        <div className="absolute right-20 top-10 z-20 hidden items-center gap-0.5 rounded-md border border-[#e0e3eb] bg-white/95 px-1.5 py-1 shadow-md sm:flex dark:border-[#2a2e39] dark:bg-[#1e222d]/95">
          <GripVertical className="mr-0.5 h-3.5 w-3.5 text-[#787b86]" />
          <button onClick={() => setTool('trend')} title="Trend line" className={`rounded p-1 ${tool === 'trend' ? 'bg-[#f0f3fa] text-[#2962ff] dark:bg-[#2a2e39]' : 'hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]'}`}>
            <TrendingUp className="h-4 w-4" />
          </button>
          <button onClick={() => setTool('hline')} title="Horizontal line" className={`rounded p-1 ${tool === 'hline' ? 'bg-[#f0f3fa] text-[#2962ff] dark:bg-[#2a2e39]' : 'hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]'}`}>
            <Minus className="h-4 w-4" />
          </button>
          <button onClick={() => setTool('box')} title="Rectangle" className={`rounded p-1 ${tool === 'box' ? 'bg-[#f0f3fa] text-[#2962ff] dark:bg-[#2a2e39]' : 'hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]'}`}>
            <Square className="h-4 w-4" />
          </button>
          <button onClick={() => setTool('fib')} title="Fib retracement" className={`rounded p-1 ${tool === 'fib' ? 'bg-[#f0f3fa] text-[#2962ff] dark:bg-[#2a2e39]' : 'hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]'}`}>
            <AlignJustify className="h-4 w-4" />
          </button>
          <button onClick={() => setTool('measure')} title="Measure" className={`rounded p-1 ${tool === 'measure' ? 'bg-[#f0f3fa] text-[#2962ff] dark:bg-[#2a2e39]' : 'hover:bg-[#f0f3fa] dark:hover:bg-[#2a2e39]'}`}>
            <Ruler className="h-4 w-4" />
          </button>
        </div>

        <div ref={containerRef} className="h-full w-full" />
        <svg
          ref={svgRef}
          onClick={handleOverlayClick}
          className={`absolute inset-0 z-10 h-full w-full ${
            tool !== 'cursor' ? 'pointer-events-auto cursor-crosshair' : 'pointer-events-none'
          }`}
        />

        {/* Subtle bottom-left TradingView watermark mark */}
        <div className="pointer-events-none absolute bottom-8 left-3 z-10 text-[13px] font-bold tracking-tight text-[#131722]/75 dark:text-[#d1d4dc]/50">
          TradingView
        </div>

        {settings.currencyAndUnit !== 'Hidden' && (
          <div className="pointer-events-none absolute right-20 top-2 z-10 rounded border border-[#e0e3eb] bg-white/90 px-2 py-0.5 text-[11px] font-medium text-[#131722] dark:border-[#2a2e39] dark:bg-[#1e222d]/90 dark:text-[#d1d4dc]">
            USD
          </div>
        )}

        {settings.scaleModes !== 'Hidden' && (
          <div className="absolute bottom-8 right-20 z-10 flex gap-1">
            <button
              onClick={() => {
                const scaleId = settings.scalesPlacement === 'Left' ? 'left' : 'right';
                chartRef.current?.priceScale(scaleId).applyOptions({ autoScale: true });
              }}
              title="Auto scale"
              className="rounded border border-[#e0e3eb] bg-white/90 px-1.5 py-0.5 text-[11px] font-semibold text-[#131722] hover:bg-[#f0f3fa] dark:border-[#2a2e39] dark:bg-[#1e222d]/90 dark:text-[#d1d4dc]"
            >
              A
            </button>
            {onToggleLogScale && (
              <button
                onClick={onToggleLogScale}
                title="Logarithmic scale"
                className={`rounded border px-1.5 py-0.5 text-[11px] font-semibold ${
                  settings.logScale
                    ? 'border-[#2962ff] bg-[#2962ff]/15 text-[#2962ff]'
                    : 'border-[#e0e3eb] bg-white/90 text-[#131722] hover:bg-[#f0f3fa] dark:border-[#2a2e39] dark:bg-[#1e222d]/90 dark:text-[#d1d4dc]'
                }`}
              >
                L
              </button>
            )}
          </div>
        )}

        {toast && (
          <div className="absolute bottom-9 left-1/2 z-20 -translate-x-1/2 rounded-md bg-[#131722] px-3 py-1.5 text-xs text-white shadow-lg dark:bg-[#2a2e39]">
            {toast}
          </div>
        )}
      </main>
    </div>
  );
});

export default TradingChart;
