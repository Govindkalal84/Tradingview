export type AssetClass = 'crypto' | 'stock' | 'forex' | 'gold';

export type Timeframe = '1m' | '3m' | '5m' | '15m' | '30m' | '1h' | '4h' | '1d' | '1w' | '1M';

export interface SymbolItem {
  symbol: string;
  name: string;
  exchange: string;
  assetClass: AssetClass;
  basePrice: number;
  color: string;
  tag: string;
  binanceSymbol?: string;
}

export interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface TickerQuote {
  symbol: string;
  last: number;
  change: number;
  changePct: number;
  low24h: number;
  high24h: number;
}

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  avatarUrl?: string;
  provider: 'GOOGLE' | 'GITHUB' | 'LINKEDIN';
}

export interface UdfHistoryResponse {
  s: 'ok' | 'no_data';
  t?: number[];
  o?: number[];
  h?: number[];
  l?: number[];
  c?: number[];
  v?: number[];
}