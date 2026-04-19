import { useEffect, useRef } from 'react';
import { createChart, ColorType, CrosshairMode, LineStyle, type IChartApi, type ISeriesApi } from 'lightweight-charts';
import type { Candle } from '../../types/trading';
import { calcEMA, calcRSI, calcMACD } from '../../lib/marketData';

interface TradingChartProps {
  candles: Candle[];
  symbol: string;
  showEMA?: boolean;
  showRSI?: boolean;
  showMACD?: boolean;
  height?: number;
}

export default function TradingChart({ candles, symbol, showEMA = true, showRSI = false, showMACD = false, height = 400 }: TradingChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const ema9Ref = useRef<ISeriesApi<'Line'> | null>(null);
  const ema21Ref = useRef<ISeriesApi<'Line'> | null>(null);
  const ema50Ref = useRef<ISeriesApi<'Line'> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      layout: { background: { type: ColorType.Solid, color: 'transparent' }, textColor: '#94a3b8' },
      grid: { vertLines: { color: '#1e293b', style: LineStyle.Dotted }, horzLines: { color: '#1e293b', style: LineStyle.Dotted } },
      crosshair: { mode: CrosshairMode.Normal, vertLine: { color: '#3b82f6', labelBackgroundColor: '#1d4ed8' }, horzLine: { color: '#3b82f6', labelBackgroundColor: '#1d4ed8' } },
      rightPriceScale: { borderColor: '#334155', textColor: '#94a3b8' },
      timeScale: { borderColor: '#334155', textColor: '#94a3b8', timeVisible: true, secondsVisible: false },
      width: chartContainerRef.current.clientWidth,
      height,
    });

    chartRef.current = chart;

    const candleSeries = chart.addCandlestickSeries({
      upColor: '#22c55e', downColor: '#ef4444',
      borderUpColor: '#22c55e', borderDownColor: '#ef4444',
      wickUpColor: '#22c55e', wickDownColor: '#ef4444',
    });
    candleSeriesRef.current = candleSeries;

    const volSeries = chart.addHistogramSeries({
      priceFormat: { type: 'volume' },
      priceScaleId: 'volume',
    });
    chart.priceScale('volume').applyOptions({ scaleMargins: { top: 0.85, bottom: 0 } });
    volumeSeriesRef.current = volSeries;

    if (showEMA) {
      ema9Ref.current = chart.addLineSeries({ color: '#f59e0b', lineWidth: 1, title: 'EMA9' });
      ema21Ref.current = chart.addLineSeries({ color: '#3b82f6', lineWidth: 1, title: 'EMA21' });
      ema50Ref.current = chart.addLineSeries({ color: '#ec4899', lineWidth: 1, title: 'EMA50' });
    }

    const resizeObserver = new ResizeObserver(entries => {
      for (const entry of entries) {
        chart.applyOptions({ width: entry.contentRect.width });
      }
    });
    resizeObserver.observe(chartContainerRef.current);

    return () => {
      resizeObserver.disconnect();
      chart.remove();
    };
  }, [height, showEMA]);

  useEffect(() => {
    if (!chartRef.current || !candleSeriesRef.current || candles.length === 0) return;

    const data = candles.map(c => ({ time: c.time as number, open: c.open, high: c.high, low: c.low, close: c.close }));
    candleSeriesRef.current.setData(data);

    const volData = candles.map(c => ({
      time: c.time as number,
      value: c.volume,
      color: c.close >= c.open ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)',
    }));
    volumeSeriesRef.current?.setData(volData);

    if (showEMA && candles.length > 50) {
      const closes = candles.map(c => c.close);
      const ema9 = calcEMA(closes, 9);
      const ema21 = calcEMA(closes, 21);
      const ema50 = calcEMA(closes, 50);
      ema9Ref.current?.setData(candles.map((c, i) => ({ time: c.time as number, value: ema9[i] })));
      ema21Ref.current?.setData(candles.map((c, i) => ({ time: c.time as number, value: ema21[i] })));
      ema50Ref.current?.setData(candles.map((c, i) => ({ time: c.time as number, value: ema50[i] })));
    }
  }, [candles, showEMA]);

  return <div ref={chartContainerRef} className="w-full" style={{ height }} />;
}
