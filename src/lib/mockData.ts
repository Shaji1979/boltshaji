import type { Trade, Position, Signal, BacktestResult, Alert } from '../types/trading';

export const mockTrades: Trade[] = [
  { id: '1', indexSymbol: 'NIFTY', instrument: 'NIFTY 22400 CE', direction: 'BUY', quantity: 50, entryPrice: 145.5, exitPrice: 210.0, stopLoss: 110.0, target: 220.0, pnl: 3225, status: 'closed', mode: 'paper', entryTime: '2024-04-18T09:45:00Z', exitTime: '2024-04-18T11:30:00Z', strategyName: 'EMA Crossover' },
  { id: '2', indexSymbol: 'BANKNIFTY', instrument: 'BANKNIFTY 47800 PE', direction: 'SELL', quantity: 15, entryPrice: 320.0, exitPrice: 195.0, stopLoss: 380.0, target: 180.0, pnl: 1875, status: 'closed', mode: 'paper', entryTime: '2024-04-18T10:15:00Z', exitTime: '2024-04-18T12:00:00Z', strategyName: 'RSI Strategy' },
  { id: '3', indexSymbol: 'NIFTY', instrument: 'NIFTY 22500 CE', direction: 'BUY', quantity: 50, entryPrice: 98.0, exitPrice: 72.0, stopLoss: 70.0, target: 150.0, pnl: -1300, status: 'closed', mode: 'paper', entryTime: '2024-04-17T14:00:00Z', exitTime: '2024-04-17T14:45:00Z', strategyName: 'MACD Strategy' },
  { id: '4', indexSymbol: 'SENSEX', instrument: 'SENSEX 73900 CE', direction: 'BUY', quantity: 10, entryPrice: 280.0, stopLoss: 220.0, target: 400.0, pnl: 0, status: 'open', mode: 'paper', entryTime: new Date().toISOString(), strategyName: 'Breakout' },
  { id: '5', indexSymbol: 'BANKNIFTY', instrument: 'BANKNIFTY 48000 CE', direction: 'BUY', quantity: 15, entryPrice: 215.0, exitPrice: 380.0, stopLoss: 160.0, target: 400.0, pnl: 2475, status: 'closed', mode: 'paper', entryTime: '2024-04-16T09:30:00Z', exitTime: '2024-04-16T13:45:00Z', strategyName: 'EMA Crossover' },
  { id: '6', indexSymbol: 'NIFTY', instrument: 'NIFTY 22300 PE', direction: 'BUY', quantity: 50, entryPrice: 88.0, exitPrice: 145.0, stopLoss: 60.0, target: 150.0, pnl: 2850, status: 'closed', mode: 'paper', entryTime: '2024-04-15T11:00:00Z', exitTime: '2024-04-15T13:30:00Z', strategyName: 'RSI Strategy' },
];

export const mockSignals: Signal[] = [
  { id: 's1', strategyName: 'EMA Crossover', indexSymbol: 'NIFTY', direction: 'BUY', entryPrice: 22450, stopLoss: 22310, target: 22680, confidence: 78.5, status: 'active', timeframe: '5m', createdAt: new Date(Date.now() - 120000).toISOString() },
  { id: 's2', strategyName: 'RSI Strategy', indexSymbol: 'BANKNIFTY', direction: 'SELL', entryPrice: 47820, stopLoss: 48100, target: 47350, confidence: 72.3, status: 'active', timeframe: '15m', createdAt: new Date(Date.now() - 300000).toISOString() },
  { id: 's3', strategyName: 'MACD Strategy', indexSymbol: 'SENSEX', direction: 'BUY', entryPrice: 73950, stopLoss: 73600, target: 74450, confidence: 65.8, status: 'triggered', timeframe: '5m', createdAt: new Date(Date.now() - 600000).toISOString() },
  { id: 's4', strategyName: 'Breakout', indexSymbol: 'NIFTY', direction: 'BUY', entryPrice: 22490, stopLoss: 22380, target: 22720, confidence: 81.2, status: 'active', timeframe: '15m', createdAt: new Date(Date.now() - 60000).toISOString() },
];

export const mockAlerts: Alert[] = [
  { id: 'a1', type: 'signal', severity: 'success', title: 'BUY Signal - NIFTY', message: 'EMA Crossover generated BUY signal on NIFTY at 22,450. Entry: 22450, SL: 22310, Target: 22680', channel: 'in_app', isRead: false, createdAt: new Date(Date.now() - 120000).toISOString() },
  { id: 'a2', type: 'trade', severity: 'success', title: 'Trade Executed - BANKNIFTY PE', message: 'BANKNIFTY 47800 PE SELL order placed at 320. Quantity: 15 lots', channel: 'in_app', isRead: false, createdAt: new Date(Date.now() - 300000).toISOString() },
  { id: 'a3', type: 'risk', severity: 'warning', title: 'Drawdown Alert', message: 'Daily loss reached 2.5% of capital. Approaching max daily loss limit (5%)', channel: 'in_app', isRead: true, createdAt: new Date(Date.now() - 1800000).toISOString() },
  { id: 'a4', type: 'system', severity: 'info', title: 'Market Opening', message: 'NSE market opened. All strategies are now active and monitoring signals.', channel: 'in_app', isRead: true, createdAt: new Date(Date.now() - 7200000).toISOString() },
  { id: 'a5', type: 'trade', severity: 'error', title: 'Stop Loss Triggered', message: 'NIFTY 22500 CE stop loss triggered at 72.0. Loss: ₹1,300', channel: 'in_app', isRead: true, createdAt: new Date(Date.now() - 3600000).toISOString() },
];

export const mockBacktestResults: BacktestResult[] = [
  {
    id: 'bt1',
    strategyName: 'EMA Crossover',
    indexSymbol: 'NIFTY',
    timeframe: '5m',
    startDate: '2024-01-01',
    endDate: '2024-03-31',
    initialCapital: 100000,
    finalCapital: 143200,
    totalTrades: 87,
    winningTrades: 52,
    losingTrades: 35,
    winRate: 59.77,
    profitFactor: 1.82,
    maxDrawdown: 8.4,
    sharpeRatio: 1.35,
    totalPnl: 43200,
    equityCurve: generateEquityCurve(100000, 87),
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'bt2',
    strategyName: 'RSI Strategy',
    indexSymbol: 'BANKNIFTY',
    timeframe: '15m',
    startDate: '2024-01-01',
    endDate: '2024-03-31',
    initialCapital: 100000,
    finalCapital: 128500,
    totalTrades: 63,
    winningTrades: 38,
    losingTrades: 25,
    winRate: 60.32,
    profitFactor: 1.65,
    maxDrawdown: 6.8,
    sharpeRatio: 1.12,
    totalPnl: 28500,
    equityCurve: generateEquityCurve(100000, 63),
    createdAt: new Date(Date.now() - 172800000).toISOString(),
  },
];

function generateEquityCurve(initial: number, trades: number): { date: string; value: number }[] {
  const curve = [{ date: '2024-01-01', value: initial }];
  let val = initial;
  const start = new Date('2024-01-01').getTime();
  for (let i = 1; i <= trades; i++) {
    const dt = new Date(start + (i / trades) * 90 * 86400000);
    const change = (Math.random() - 0.42) * val * 0.015;
    val = Math.max(val * 0.7, val + change);
    curve.push({ date: dt.toISOString().split('T')[0], value: parseFloat(val.toFixed(2)) });
  }
  return curve;
}

export const STRATEGY_DEFAULTS = {
  ema_crossover: { fast: 9, slow: 21, trend: 50, riskPct: 1.5 },
  rsi: { period: 14, oversold: 30, overbought: 70, riskPct: 1.0 },
  macd: { fast: 12, slow: 26, signal: 9, minHistogram: 0, riskPct: 1.0 },
  breakout: { lookback: 20, volumeMultiplier: 1.5, riskPct: 1.5 },
  straddle: { expiry: 'weekly', riskPct: 2.0, maxLoss: 5000 },
  strangle: { callStrike: '+200', putStrike: '-200', expiry: 'weekly', riskPct: 2.0 },
  iron_condor: { callSpread: 200, putSpread: 200, expiry: 'weekly', riskPct: 2.0 },
  scalping: { fast: 5, slow: 8, rsiPeriod: 7, riskPct: 0.5 },
};

export const STRATEGY_LABELS: Record<string, string> = {
  ema_crossover: 'EMA Crossover',
  rsi: 'RSI Strategy',
  macd: 'MACD Strategy',
  breakout: 'Breakout',
  straddle: 'Straddle',
  strangle: 'Strangle',
  iron_condor: 'Iron Condor',
  scalping: 'Scalping',
};
