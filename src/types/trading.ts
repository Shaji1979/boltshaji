export type IndexSymbol = 'NIFTY' | 'BANKNIFTY' | 'SENSEX';
export type Direction = 'BUY' | 'SELL';
export type TradeStatus = 'open' | 'closed' | 'cancelled' | 'pending';
export type TradingMode = 'paper' | 'live';
export type SignalStatus = 'active' | 'triggered' | 'expired' | 'cancelled';
export type Timeframe = '1m' | '3m' | '5m' | '15m' | '30m' | '1h' | '1d';
export type OrderType = 'MARKET' | 'LIMIT' | 'SL' | 'SL-M';
export type Severity = 'info' | 'success' | 'warning' | 'error';

export interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface MarketQuote {
  symbol: IndexSymbol;
  ltp: number;
  change: number;
  changePct: number;
  high: number;
  low: number;
  open: number;
  prevClose: number;
  volume: number;
  oi?: number;
}

export interface Signal {
  id: string;
  strategyName: string;
  indexSymbol: IndexSymbol;
  direction: Direction;
  entryPrice: number;
  stopLoss: number;
  target: number;
  confidence: number;
  status: SignalStatus;
  timeframe: Timeframe;
  createdAt: string;
}

export interface Trade {
  id: string;
  indexSymbol: IndexSymbol;
  instrument: string;
  direction: Direction;
  quantity: number;
  entryPrice: number;
  exitPrice?: number;
  stopLoss: number;
  target: number;
  pnl: number;
  status: TradeStatus;
  mode: TradingMode;
  entryTime: string;
  exitTime?: string;
  strategyName?: string;
}

export interface Position {
  id: string;
  indexSymbol: IndexSymbol;
  instrument: string;
  direction: Direction;
  quantity: number;
  avgEntryPrice: number;
  currentPrice: number;
  unrealizedPnl: number;
  stopLoss: number;
  target: number;
  trailingSl?: number;
  mode: TradingMode;
  openedAt: string;
}

export interface StrategyConfig {
  id: string;
  name: string;
  type: StrategyType;
  indexSymbol: IndexSymbol;
  timeframe: Timeframe;
  isActive: boolean;
  isPaper: boolean;
  config: Record<string, unknown>;
  createdAt: string;
}

export type StrategyType =
  | 'ema_crossover'
  | 'rsi'
  | 'macd'
  | 'breakout'
  | 'straddle'
  | 'strangle'
  | 'iron_condor'
  | 'scalping';

export interface BacktestResult {
  id: string;
  strategyName: string;
  indexSymbol: IndexSymbol;
  timeframe: Timeframe;
  startDate: string;
  endDate: string;
  initialCapital: number;
  finalCapital: number;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  winRate: number;
  profitFactor: number;
  maxDrawdown: number;
  sharpeRatio: number;
  totalPnl: number;
  equityCurve: { date: string; value: number }[];
  createdAt: string;
}

export interface RiskSettings {
  maxDailyLossPct: number;
  maxPositionSizePct: number;
  maxOpenPositions: number;
  trailingSLEnabled: boolean;
  trailingSLPct: number;
  killSwitchActive: boolean;
  autoSquareOffTime: string;
  riskRewardRatio: number;
}

export interface Alert {
  id: string;
  type: string;
  severity: Severity;
  title: string;
  message: string;
  channel: string;
  isRead: boolean;
  createdAt: string;
}

export interface IndicatorData {
  ema9: number[];
  ema21: number[];
  ema50: number[];
  rsi: number[];
  macdLine: number[];
  macdSignal: number[];
  macdHist: number[];
  atr: number[];
}

export interface OptionsChainRow {
  strike: number;
  callLTP: number;
  callOI: number;
  callIV: number;
  callDelta: number;
  putLTP: number;
  putOI: number;
  putIV: number;
  putDelta: number;
}
