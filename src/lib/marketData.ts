import type { Candle, IndexSymbol, MarketQuote } from '../types/trading';

const BASE_PRICES: Record<IndexSymbol, number> = {
  NIFTY: 22450,
  BANKNIFTY: 47820,
  SENSEX: 73950,
};

export function generateCandles(symbol: IndexSymbol, count: number, intervalMinutes = 5): Candle[] {
  const candles: Candle[] = [];
  let price = BASE_PRICES[symbol];
  const volatility = symbol === 'BANKNIFTY' ? 0.003 : symbol === 'SENSEX' ? 0.0025 : 0.002;
  const now = Date.now();
  const intervalMs = intervalMinutes * 60 * 1000;

  for (let i = count; i >= 0; i--) {
    const time = Math.floor((now - i * intervalMs) / 1000);
    const change = (Math.random() - 0.49) * price * volatility;
    const open = price;
    const close = price + change;
    const high = Math.max(open, close) + Math.random() * price * 0.001;
    const low = Math.min(open, close) - Math.random() * price * 0.001;
    const volume = Math.floor(Math.random() * 500000 + 100000);
    candles.push({ time, open, high, low, close, volume });
    price = close;
  }
  return candles;
}

export function generateLiveQuote(symbol: IndexSymbol, prevQuote?: MarketQuote): MarketQuote {
  const base = prevQuote?.ltp ?? BASE_PRICES[symbol];
  const volatility = symbol === 'BANKNIFTY' ? 0.002 : 0.0015;
  const change = (Math.random() - 0.49) * base * volatility;
  const ltp = base + change;
  const prevClose = BASE_PRICES[symbol];
  const totalChange = ltp - prevClose;
  const open = prevQuote?.open ?? prevClose * (1 + (Math.random() - 0.5) * 0.005);

  return {
    symbol,
    ltp: parseFloat(ltp.toFixed(2)),
    change: parseFloat(totalChange.toFixed(2)),
    changePct: parseFloat(((totalChange / prevClose) * 100).toFixed(2)),
    high: Math.max(prevQuote?.high ?? ltp, ltp),
    low: Math.min(prevQuote?.low ?? ltp, ltp),
    open,
    prevClose,
    volume: (prevQuote?.volume ?? 0) + Math.floor(Math.random() * 10000),
    oi: Math.floor(Math.random() * 5000000 + 1000000),
  };
}

export function calcEMA(data: number[], period: number): number[] {
  const k = 2 / (period + 1);
  const result: number[] = [];
  let ema = data[0];
  for (let i = 0; i < data.length; i++) {
    if (i === 0) { result.push(data[0]); continue; }
    ema = data[i] * k + ema * (1 - k);
    result.push(parseFloat(ema.toFixed(2)));
  }
  return result;
}

export function calcRSI(data: number[], period = 14): number[] {
  const result: number[] = new Array(period).fill(50);
  let avgGain = 0, avgLoss = 0;
  for (let i = 1; i <= period; i++) {
    const diff = data[i] - data[i - 1];
    if (diff > 0) avgGain += diff; else avgLoss += Math.abs(diff);
  }
  avgGain /= period;
  avgLoss /= period;
  for (let i = period; i < data.length; i++) {
    const diff = data[i] - data[i - 1];
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? Math.abs(diff) : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
    const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
    result.push(parseFloat((100 - 100 / (1 + rs)).toFixed(2)));
  }
  return result;
}

export function calcMACD(data: number[]): { macd: number[]; signal: number[]; hist: number[] } {
  const ema12 = calcEMA(data, 12);
  const ema26 = calcEMA(data, 26);
  const macd = ema12.map((v, i) => parseFloat((v - ema26[i]).toFixed(2)));
  const signal = calcEMA(macd, 9);
  const hist = macd.map((v, i) => parseFloat((v - signal[i]).toFixed(2)));
  return { macd, signal, hist };
}

export function calcATR(candles: Candle[], period = 14): number[] {
  const trs: number[] = [];
  for (let i = 1; i < candles.length; i++) {
    const hl = candles[i].high - candles[i].low;
    const hc = Math.abs(candles[i].high - candles[i - 1].close);
    const lc = Math.abs(candles[i].low - candles[i - 1].close);
    trs.push(Math.max(hl, hc, lc));
  }
  const result: number[] = [trs[0]];
  for (let i = 1; i < trs.length; i++) {
    result.push(parseFloat(((result[i - 1] * (period - 1) + trs[i]) / period).toFixed(2)));
  }
  return result;
}

export function generateOptionsChain(symbol: IndexSymbol, spotPrice: number) {
  const lotSize = symbol === 'BANKNIFTY' ? 15 : symbol === 'SENSEX' ? 10 : 50;
  const strikeInterval = symbol === 'BANKNIFTY' ? 100 : symbol === 'SENSEX' ? 100 : 50;
  const atmStrike = Math.round(spotPrice / strikeInterval) * strikeInterval;
  const rows = [];

  for (let i = -10; i <= 10; i++) {
    const strike = atmStrike + i * strikeInterval;
    const moneyness = (spotPrice - strike) / spotPrice;
    const callIV = 15 + Math.abs(moneyness) * 200 + Math.random() * 2;
    const putIV = callIV + (moneyness > 0 ? -1 : 1) * 0.5;
    const d = Math.max(0.01, Math.min(0.99, 0.5 - moneyness * 5));
    rows.push({
      strike,
      callLTP: parseFloat(Math.max(0.05, (spotPrice - strike) + callIV * 2 + Math.random() * 5).toFixed(1)),
      callOI: Math.floor(Math.random() * 5000 + 500) * lotSize,
      callIV: parseFloat(callIV.toFixed(2)),
      callDelta: parseFloat(d.toFixed(3)),
      putLTP: parseFloat(Math.max(0.05, (strike - spotPrice) + putIV * 2 + Math.random() * 5).toFixed(1)),
      putOI: Math.floor(Math.random() * 5000 + 500) * lotSize,
      putIV: parseFloat(putIV.toFixed(2)),
      putDelta: parseFloat(-(1 - d).toFixed(3)),
    });
  }
  return { rows, lotSize, atmStrike };
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 }).format(value);
}

export function formatNumber(value: number, decimals = 2): string {
  return new Intl.NumberFormat('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value);
}
