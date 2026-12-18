import type { Candle, SymbolItem, TickerQuote, Timeframe } from '@/types/market';
import { TIMEFRAMES, WATCHLIST_SYMBOLS } from './symbolsCatalog';

const GATEWAY_WS = process.env.NEXT_PUBLIC_GATEWAY_WS_URL ?? 'ws://localhost:8080/ws/market';

export function subscribeLiveCandle(
  item: SymbolItem,
  tf: Timeframe,
  lastBar: Candle | undefined,
  onBar: (bar: Candle, label: string) => void
): () => void {
  let activeWs: WebSocket | null = null;
  let timerId: number | null = null;
  let closed = false;

  const startSyntheticStream = (label: string) => {
    const tfSec = (TIMEFRAMES.find((t) => t.value === tf) ?? TIMEFRAMES[2]).seconds;
    let current: Candle = lastBar
      ? { ...lastBar }
      : { time: Math.floor(Date.now() / 1000), open: item.basePrice, high: item.basePrice, low: item.basePrice, close: item.basePrice, volume: 100 };

    timerId = window.setInterval(() => {
      if (closed) return;
      const nowBucket = Math.floor(Date.now() / 1000);
      const bucketTime = nowBucket - (nowBucket % tfSec);
      const step = item.basePrice * 0.0005 * (Math.random() - 0.49);
      const digits = item.basePrice < 5 ? 4 : 2;

      if (bucketTime > current.time) {
        current = {
          time: bucketTime,
          open: current.close,
          high: current.close,
          low: current.close,
          close: Number((current.close + step).toFixed(digits)),
          volume: 10,
        };
      } else {
        const nextClose = Number((current.close + step).toFixed(digits));
        current = {
          ...current,
          high: Math.max(current.high, nextClose),
          low: Math.min(current.low, nextClose),
          close: nextClose,
          volume: Number((current.volume + Math.random() * 8).toFixed(2)),
        };
      }
      onBar(current, label);
    }, 1000);
  };

  const connectBinance = () => {
    if (closed || !item.binanceSymbol) return;
    const ws = new WebSocket(`wss://data-stream.binance.vision/ws/${item.binanceSymbol.toLowerCase()}@kline_${tf}`);
    activeWs = ws;
    ws.onmessage = (evt) => {
      const k = JSON.parse(evt.data).k;
      if (!k) return;
      onBar(
        {
          time: Math.floor(k.t / 1000),
          open: Number(k.o),
          high: Number(k.h),
          low: Number(k.l),
          close: Number(k.c),
          volume: Number(k.v),
        },
        'Real-time'
      );
    };
    ws.onerror = () => startSyntheticStream('Simulated');
  };

  const canTryGatewayWs =
    typeof window !== 'undefined' &&
    !(window.location.protocol === 'https:' && GATEWAY_WS.startsWith('ws://'));

  if (item.symbol === 'BTCUSDT' && tf === '1m' && canTryGatewayWs) {
    try {
      const ws = new WebSocket(GATEWAY_WS);
      activeWs = ws;
      let received = false;

      ws.onopen = () => {
        ws.send(JSON.stringify({ action: 'subscribe', symbol: 'BTCUSDT', resolution: '1' }));
      };
      ws.onmessage = (evt) => {
        received = true;
        onBar(JSON.parse(evt.data) as Candle, 'Gateway');
      };
      ws.onerror = () => {
        if (!received && !closed) connectBinance();
      };
      window.setTimeout(() => {
        if (!received && !closed && ws.readyState !== WebSocket.OPEN) {
          ws.close();
          connectBinance();
        }
      }, 1800);
    } catch {
      connectBinance();
    }
  } else if (item.binanceSymbol) {
    connectBinance();
  } else {
    startSyntheticStream('Real-time');
  }

  return () => {
    closed = true;
    if (activeWs) activeWs.close();
    if (timerId !== null) window.clearInterval(timerId);
  };
}

export function subscribeWatchlistQuotes(
  onQuote: (quote: TickerQuote) => void
): () => void {
  const crypto = WATCHLIST_SYMBOLS.filter((s) => s.binanceSymbol);
  const nonCrypto = WATCHLIST_SYMBOLS.filter((s) => !s.binanceSymbol);

  const simState: Record<string, TickerQuote> = {};
  nonCrypto.forEach((s) => {
    simState[s.symbol] = {
      symbol: s.symbol,
      last: s.basePrice,
      change: 0,
      changePct: 0,
      low24h: Number((s.basePrice * 0.992).toFixed(4)),
      high24h: Number((s.basePrice * 1.008).toFixed(4)),
    };
    onQuote(simState[s.symbol]);
  });

  const simTimer = window.setInterval(() => {
    nonCrypto.forEach((s) => {
      const prev = simState[s.symbol];
      const digits = s.basePrice < 5 ? 4 : 2;
      const next = Number((prev.last + s.basePrice * 0.0003 * (Math.random() - 0.49)).toFixed(digits));
      const chg = Number((next - s.basePrice).toFixed(digits));
      const pct = Number(((chg / s.basePrice) * 100).toFixed(2));
      simState[s.symbol] = {
        symbol: s.symbol,
        last: next,
        change: chg,
        changePct: pct,
        low24h: Math.min(prev.low24h, next),
        high24h: Math.max(prev.high24h, next),
      };
      onQuote(simState[s.symbol]);
    });
  }, 1500);

  const list = encodeURIComponent(JSON.stringify(crypto.map((s) => s.binanceSymbol)));
  fetch(`https://data-api.binance.vision/api/v3/ticker/24hr?symbols=${list}`)
    .then((r) => r.json())
    .then((items: Record<string, string>[]) => {
      items.forEach((d) => {
        onQuote({
          symbol: d.symbol,
          last: Number(d.lastPrice),
          change: Number(d.priceChange),
          changePct: Number(d.priceChangePercent),
          low24h: Number(d.lowPrice),
          high24h: Number(d.highPrice),
        });
      });
    })
    .catch(() => {});

  const streams = crypto.map((s) => `${s.binanceSymbol!.toLowerCase()}@ticker`).join('/');
  const ws = new WebSocket(`wss://data-stream.binance.vision/stream?streams=${streams}`);
  ws.onmessage = (evt) => {
    const d = JSON.parse(evt.data).data;
    if (!d) return;
    onQuote({
      symbol: d.s,
      last: Number(d.c),
      change: Number(d.p),
      changePct: Number(d.P),
      low24h: Number(d.l),
      high24h: Number(d.h),
    });
  };

  return () => {
    ws.close();
    window.clearInterval(simTimer);
  };
}