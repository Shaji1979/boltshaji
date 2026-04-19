import { useState, useEffect, useCallback, useRef } from 'react';
import type { MarketQuote, IndexSymbol, Candle } from '../types/trading';
import { generateLiveQuote, generateCandles } from '../lib/marketData';

const SYMBOLS: IndexSymbol[] = ['NIFTY', 'BANKNIFTY', 'SENSEX'];

export function useMarketData() {
  const [quotes, setQuotes] = useState<Record<string, MarketQuote>>({});
  const [candles, setCandles] = useState<Record<string, Candle[]>>({});
  const [isConnected, setIsConnected] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const initCandles = useCallback(() => {
    const initial: Record<string, Candle[]> = {};
    SYMBOLS.forEach(sym => { initial[sym] = generateCandles(sym, 200, 5); });
    setCandles(initial);
  }, []);

  const refresh = useCallback(() => {
    setQuotes(prev => {
      const updated: Record<string, MarketQuote> = {};
      SYMBOLS.forEach(sym => { updated[sym] = generateLiveQuote(sym, prev[sym]); });
      return updated;
    });
  }, []);

  useEffect(() => {
    initCandles();
    setQuotes(() => {
      const initial: Record<string, MarketQuote> = {};
      SYMBOLS.forEach(sym => { initial[sym] = generateLiveQuote(sym); });
      return initial;
    });
    setIsConnected(true);

    timerRef.current = setInterval(() => {
      refresh();
      setCandles(prev => {
        const updated = { ...prev };
        SYMBOLS.forEach(sym => {
          const arr = prev[sym] ?? [];
          if (arr.length === 0) return;
          const last = arr[arr.length - 1];
          const newCandle: Candle = {
            time: last.time + 300,
            open: last.close,
            high: last.close * (1 + Math.random() * 0.002),
            low: last.close * (1 - Math.random() * 0.002),
            close: last.close * (1 + (Math.random() - 0.49) * 0.003),
            volume: Math.floor(Math.random() * 500000 + 100000),
          };
          updated[sym] = [...arr.slice(-199), newCandle];
        });
        return updated;
      });
    }, 3000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      setIsConnected(false);
    };
  }, [initCandles, refresh]);

  return { quotes, candles, isConnected, refresh };
}
