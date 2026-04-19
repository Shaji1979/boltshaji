import type { Candle, Signal, IndexSymbol, StrategyConfig } from '../types/trading';
import { calcEMA, calcRSI, calcMACD, calcATR } from './marketData';

function uuid(): string {
  return crypto.randomUUID();
}

interface StrategySignal {
  direction: 'BUY' | 'SELL';
  entryPrice: number;
  stopLoss: number;
  target: number;
  confidence: number;
  reason: string;
}

export function runEMACrossover(candles: Candle[], config: Record<string, unknown> = {}): StrategySignal | null {
  if (candles.length < 55) return null;
  const closes = candles.map(c => c.close);
  const fast = config.fast as number ?? 9;
  const slow = config.slow as number ?? 21;
  const trend = config.trend as number ?? 50;

  const emaFast = calcEMA(closes, fast);
  const emaSlow = calcEMA(closes, slow);
  const emaTrend = calcEMA(closes, trend);

  const len = candles.length;
  const currFast = emaFast[len - 1], prevFast = emaFast[len - 2];
  const currSlow = emaSlow[len - 1], prevSlow = emaSlow[len - 2];
  const currTrend = emaTrend[len - 1];
  const price = closes[len - 1];
  const atr = calcATR(candles, 14);
  const currATR = atr[atr.length - 1];

  const crossedUp = prevFast <= prevSlow && currFast > currSlow;
  const crossedDown = prevFast >= prevSlow && currFast < currSlow;
  const isTrendingUp = price > currTrend;
  const isTrendingDown = price < currTrend;

  if (crossedUp && isTrendingUp) {
    const sl = price - currATR * 1.5;
    const target = price + currATR * 3;
    return { direction: 'BUY', entryPrice: price, stopLoss: sl, target, confidence: 72 + Math.random() * 10, reason: `EMA${fast}/${slow} bullish crossover above EMA${trend}` };
  }
  if (crossedDown && isTrendingDown) {
    const sl = price + currATR * 1.5;
    const target = price - currATR * 3;
    return { direction: 'SELL', entryPrice: price, stopLoss: sl, target, confidence: 68 + Math.random() * 10, reason: `EMA${fast}/${slow} bearish crossover below EMA${trend}` };
  }
  return null;
}

export function runRSIStrategy(candles: Candle[], config: Record<string, unknown> = {}): StrategySignal | null {
  if (candles.length < 20) return null;
  const closes = candles.map(c => c.close);
  const rsi = calcRSI(closes, config.period as number ?? 14);
  const oversold = config.oversold as number ?? 30;
  const overbought = config.overbought as number ?? 70;

  const len = rsi.length;
  const curr = rsi[len - 1], prev = rsi[len - 2];
  const price = closes[closes.length - 1];
  const atr = calcATR(candles, 14);
  const currATR = atr[atr.length - 1];

  if (prev < oversold && curr > oversold) {
    return { direction: 'BUY', entryPrice: price, stopLoss: price - currATR * 1.5, target: price + currATR * 2.5, confidence: 65 + Math.random() * 15, reason: `RSI crossed above ${oversold} (oversold recovery)` };
  }
  if (prev > overbought && curr < overbought) {
    return { direction: 'SELL', entryPrice: price, stopLoss: price + currATR * 1.5, target: price - currATR * 2.5, confidence: 65 + Math.random() * 15, reason: `RSI crossed below ${overbought} (overbought reversal)` };
  }
  return null;
}

export function runMACDStrategy(candles: Candle[], config: Record<string, unknown> = {}): StrategySignal | null {
  if (candles.length < 35) return null;
  const closes = candles.map(c => c.close);
  const { macd, signal, hist } = calcMACD(closes);
  const len = macd.length;
  const currMACD = macd[len - 1], prevMACD = macd[len - 2];
  const currSig = signal[len - 1], prevSig = signal[len - 2];
  const price = closes[closes.length - 1];
  const atr = calcATR(candles, 14);
  const currATR = atr[atr.length - 1];
  const momentum = config.minHistogram as number ?? 0;

  const bullCross = prevMACD <= prevSig && currMACD > currSig && currMACD < 0 && Math.abs(hist[len - 1]) > momentum;
  const bearCross = prevMACD >= prevSig && currMACD < currSig && currMACD > 0 && Math.abs(hist[len - 1]) > momentum;

  if (bullCross) {
    return { direction: 'BUY', entryPrice: price, stopLoss: price - currATR * 1.8, target: price + currATR * 3.2, confidence: 70 + Math.random() * 12, reason: 'MACD bullish crossover below zero line' };
  }
  if (bearCross) {
    return { direction: 'SELL', entryPrice: price, stopLoss: price + currATR * 1.8, target: price - currATR * 3.2, confidence: 70 + Math.random() * 12, reason: 'MACD bearish crossover above zero line' };
  }
  return null;
}

export function runBreakoutStrategy(candles: Candle[], config: Record<string, unknown> = {}): StrategySignal | null {
  if (candles.length < 20) return null;
  const lookback = config.lookback as number ?? 20;
  const recentCandles = candles.slice(-lookback - 1);
  const priorCandles = recentCandles.slice(0, lookback);
  const latest = recentCandles[recentCandles.length - 1];

  const resistance = Math.max(...priorCandles.map(c => c.high));
  const support = Math.min(...priorCandles.map(c => c.low));
  const atr = calcATR(candles, 14);
  const currATR = atr[atr.length - 1];
  const buffer = currATR * 0.2;

  if (latest.close > resistance + buffer && latest.volume > (priorCandles.reduce((s, c) => s + c.volume, 0) / lookback) * 1.5) {
    return { direction: 'BUY', entryPrice: latest.close, stopLoss: resistance - currATR, target: latest.close + (latest.close - support) * 0.5, confidence: 75 + Math.random() * 10, reason: `Breakout above ${lookback}-period resistance ${resistance.toFixed(0)}` };
  }
  if (latest.close < support - buffer && latest.volume > (priorCandles.reduce((s, c) => s + c.volume, 0) / lookback) * 1.5) {
    return { direction: 'SELL', entryPrice: latest.close, stopLoss: support + currATR, target: latest.close - (resistance - latest.close) * 0.5, confidence: 73 + Math.random() * 10, reason: `Breakdown below ${lookback}-period support ${support.toFixed(0)}` };
  }
  return null;
}

export function runScalpingStrategy(candles: Candle[], config: Record<string, unknown> = {}): StrategySignal | null {
  if (candles.length < 10) return null;
  const closes = candles.map(c => c.close);
  const ema5 = calcEMA(closes, 5);
  const ema8 = calcEMA(closes, 8);
  const rsi = calcRSI(closes, 7);
  const atr = calcATR(candles, 7);
  const len = candles.length;
  const price = closes[len - 1];
  const currATR = atr[atr.length - 1];
  const currRSI = rsi[rsi.length - 1];
  const prevRSI = rsi[rsi.length - 2];

  const bullish = ema5[len - 1] > ema8[len - 1] && ema5[len - 2] <= ema8[len - 2];
  const bearish = ema5[len - 1] < ema8[len - 1] && ema5[len - 2] >= ema8[len - 2];

  if (bullish && currRSI > 45 && currRSI < 65) {
    return { direction: 'BUY', entryPrice: price, stopLoss: price - currATR, target: price + currATR * 2, confidence: 60 + Math.random() * 15, reason: 'Scalp: EMA5/8 crossover + RSI momentum' };
  }
  if (bearish && currRSI < 55 && currRSI > 35) {
    return { direction: 'SELL', entryPrice: price, stopLoss: price + currATR, target: price - currATR * 2, confidence: 58 + Math.random() * 15, reason: 'Scalp: EMA5/8 crossunder + RSI momentum' };
  }
  return null;
}

export function generateSignalFromStrategy(strategy: StrategyConfig, candles: Candle[]): Signal | null {
  let result: StrategySignal | null = null;

  switch (strategy.type) {
    case 'ema_crossover': result = runEMACrossover(candles, strategy.config); break;
    case 'rsi': result = runRSIStrategy(candles, strategy.config); break;
    case 'macd': result = runMACDStrategy(candles, strategy.config); break;
    case 'breakout': result = runBreakoutStrategy(candles, strategy.config); break;
    case 'scalping': result = runScalpingStrategy(candles, strategy.config); break;
    default: return null;
  }

  if (!result) return null;

  return {
    id: uuid(),
    strategyName: strategy.name,
    indexSymbol: strategy.indexSymbol,
    direction: result.direction,
    entryPrice: result.entryPrice,
    stopLoss: result.stopLoss,
    target: result.target,
    confidence: parseFloat(result.confidence.toFixed(1)),
    status: 'active',
    timeframe: strategy.timeframe,
    createdAt: new Date().toISOString(),
  };
}

export function runBacktest(
  candles: Candle[],
  strategyType: string,
  config: Record<string, unknown>,
  initialCapital: number,
  riskPct: number
): { trades: { entry: number; exit: number; pnl: number; direction: string; entryTime: number; exitTime: number }[]; equityCurve: { date: string; value: number }[] } {
  const trades: { entry: number; exit: number; pnl: number; direction: string; entryTime: number; exitTime: number }[] = [];
  let capital = initialCapital;
  const equityCurve: { date: string; value: number }[] = [];
  const windowSize = 55;

  for (let i = windowSize; i < candles.length - 5; i++) {
    const window = candles.slice(0, i + 1);
    const strategy: StrategyConfig = {
      id: 'backtest', name: 'Backtest', type: strategyType as StrategyConfig['type'],
      indexSymbol: 'NIFTY', timeframe: '5m', isActive: true, isPaper: true,
      config, createdAt: ''
    };
    const signal = generateSignalFromStrategy(strategy, window);
    if (!signal) continue;

    const riskAmount = capital * (riskPct / 100);
    const riskPerUnit = Math.abs(signal.entryPrice - signal.stopLoss);
    if (riskPerUnit === 0) continue;
    const qty = Math.floor(riskAmount / riskPerUnit);
    if (qty === 0) continue;

    const holdCandles = Math.floor(Math.random() * 10) + 3;
    if (i + holdCandles >= candles.length) continue;
    const exitCandle = candles[i + holdCandles];
    const exitPrice = exitCandle.close;

    const mult = signal.direction === 'BUY' ? 1 : -1;
    const pnl = mult * (exitPrice - signal.entryPrice) * qty;
    capital += pnl;

    trades.push({ entry: signal.entryPrice, exit: exitPrice, pnl, direction: signal.direction, entryTime: candles[i].time, exitTime: exitCandle.time });
    equityCurve.push({ date: new Date(exitCandle.time * 1000).toISOString().split('T')[0], value: parseFloat(capital.toFixed(2)) });

    i += holdCandles;
  }

  return { trades, equityCurve };
}
