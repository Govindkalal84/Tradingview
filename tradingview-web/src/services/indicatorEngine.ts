import type { UTCTimestamp } from 'lightweight-charts';
import type { Candle } from '@/types/market';

export interface LinePoint {
  time: UTCTimestamp;
  value: number;
}

export interface FvgZone {
  id: string;
  direction: 'bullish' | 'bearish';
  startTime: UTCTimestamp;
  endTime: UTCTimestamp;
  top: number;
  bottom: number;
}

export function toHeikinAshi(bars: Candle[]): Candle[] {
  const out: Candle[] = [];
  for (let i = 0; i < bars.length; i++) {
    const b = bars[i];
    const haClose = (b.open + b.high + b.low + b.close) / 4;
    const haOpen = i === 0 ? (b.open + b.close) / 2 : (out[i - 1].open + out[i - 1].close) / 2;
    const haHigh = Math.max(b.high, haOpen, haClose);
    const haLow = Math.min(b.low, haOpen, haClose);
    out.push({
      time: b.time,
      open: Number(haOpen.toFixed(4)),
      high: Number(haHigh.toFixed(4)),
      low: Number(haLow.toFixed(4)),
      close: Number(haClose.toFixed(4)),
      volume: b.volume,
    });
  }
  return out;
}

export function calcSMA(bars: Candle[], period = 20): LinePoint[] {
  const out: LinePoint[] = [];
  let sum = 0;
  for (let i = 0; i < bars.length; i++) {
    sum += bars[i].close;
    if (i >= period) sum -= bars[i - period].close;
    if (i >= period - 1) {
      out.push({
        time: bars[i].time as UTCTimestamp,
        value: Number((sum / period).toFixed(4)),
      });
    }
  }
  return out;
}

export function calcEMA(bars: Candle[], period = 20): LinePoint[] {
  const out: LinePoint[] = [];
  if (bars.length < period) return out;
  const k = 2 / (period + 1);
  let prev = bars.slice(0, period).reduce((s, b) => s + b.close, 0) / period;
  for (let i = period - 1; i < bars.length; i++) {
    if (i > period - 1) {
      prev = bars[i].close * k + prev * (1 - k);
    }
    out.push({
      time: bars[i].time as UTCTimestamp,
      value: Number(prev.toFixed(4)),
    });
  }
  return out;
}

export function calcBollinger(
  bars: Candle[],
  period = 20,
  mult = 2
): { upper: LinePoint[]; basis: LinePoint[]; lower: LinePoint[] } {
  const upper: LinePoint[] = [];
  const basis: LinePoint[] = [];
  const lower: LinePoint[] = [];

  for (let i = period - 1; i < bars.length; i++) {
    const slice = bars.slice(i - period + 1, i + 1);
    const mean = slice.reduce((s, b) => s + b.close, 0) / period;
    const variance = slice.reduce((s, b) => s + (b.close - mean) ** 2, 0) / period;
    const std = Math.sqrt(variance);
    const t = bars[i].time as UTCTimestamp;
    basis.push({ time: t, value: Number(mean.toFixed(4)) });
    upper.push({ time: t, value: Number((mean + mult * std).toFixed(4)) });
    lower.push({ time: t, value: Number((mean - mult * std).toFixed(4)) });
  }
  return { upper, basis, lower };
}

export function calcRSI(bars: Candle[], period = 14): LinePoint[] {
  const out: LinePoint[] = [];
  if (bars.length <= period) return out;

  let avgGain = 0;
  let avgLoss = 0;
  for (let i = 1; i <= period; i++) {
    const diff = bars[i].close - bars[i - 1].close;
    if (diff >= 0) avgGain += diff;
    else avgLoss -= diff;
  }
  avgGain /= period;
  avgLoss /= period;

  const toRsi = (g: number, l: number) => (l === 0 ? 100 : 100 - 100 / (1 + g / l));
  out.push({ time: bars[period].time as UTCTimestamp, value: Number(toRsi(avgGain, avgLoss).toFixed(2)) });

  for (let i = period + 1; i < bars.length; i++) {
    const diff = bars[i].close - bars[i - 1].close;
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? -diff : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
    out.push({ time: bars[i].time as UTCTimestamp, value: Number(toRsi(avgGain, avgLoss).toFixed(2)) });
  }
  return out;
}

export function detectFairValueGaps(bars: Candle[]): FvgZone[] {
  const zones: FvgZone[] = [];
  if (bars.length < 5) return zones;
  const endTime = bars[bars.length - 1].time as UTCTimestamp;

  for (let i = 2; i < bars.length; i++) {
    const c1 = bars[i - 2];
    const c3 = bars[i];
    if (c3.low > c1.high) {
      zones.push({
        id: `fvg_bull_${c1.time}`,
        direction: 'bullish',
        startTime: c1.time as UTCTimestamp,
        endTime,
        top: c3.low,
        bottom: c1.high,
      });
    } else if (c3.high < c1.low) {
      zones.push({
        id: `fvg_bear_${c1.time}`,
        direction: 'bearish',
        startTime: c1.time as UTCTimestamp,
        endTime,
        top: c1.low,
        bottom: c3.high,
      });
    }
  }
  return zones.slice(-10);
}
