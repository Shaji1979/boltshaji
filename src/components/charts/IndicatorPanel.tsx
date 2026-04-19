import { useEffect, useRef } from 'react';
import { createChart, ColorType, LineStyle, type IChartApi } from 'lightweight-charts';
import type { Candle } from '../../types/trading';
import { calcRSI, calcMACD } from '../../lib/marketData';

interface IndicatorPanelProps {
  candles: Candle[];
  type: 'rsi' | 'macd';
  height?: number;
}

export default function IndicatorPanel({ candles, type, height = 120 }: IndicatorPanelProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const chart = createChart(containerRef.current, {
      layout: { background: { type: ColorType.Solid, color: 'transparent' }, textColor: '#94a3b8' },
      grid: { vertLines: { color: '#1e293b', style: LineStyle.Dotted }, horzLines: { color: '#1e293b', style: LineStyle.Dotted } },
      rightPriceScale: { borderColor: '#334155', textColor: '#94a3b8' },
      timeScale: { borderColor: '#334155', textColor: '#94a3b8', timeVisible: true },
      width: containerRef.current.clientWidth,
      height,
    });
    chartRef.current = chart;

    const ro = new ResizeObserver(entries => {
      for (const e of entries) chart.applyOptions({ width: e.contentRect.width });
    });
    ro.observe(containerRef.current);

    return () => { ro.disconnect(); chart.remove(); };
  }, [height, type]);

  useEffect(() => {
    if (!chartRef.current || candles.length < 30) return;
    const closes = candles.map(c => c.close);

    if (type === 'rsi') {
      const rsi = calcRSI(closes, 14);
      const series = chartRef.current.addLineSeries({ color: '#f59e0b', lineWidth: 2, title: 'RSI' });
      series.setData(candles.map((c, i) => ({ time: c.time as number, value: rsi[i] ?? 50 })));
      const ob = chartRef.current.addLineSeries({ color: 'rgba(239,68,68,0.5)', lineWidth: 1, lineStyle: LineStyle.Dashed });
      ob.setData(candles.map(c => ({ time: c.time as number, value: 70 })));
      const os = chartRef.current.addLineSeries({ color: 'rgba(34,197,94,0.5)', lineWidth: 1, lineStyle: LineStyle.Dashed });
      os.setData(candles.map(c => ({ time: c.time as number, value: 30 })));
    } else {
      const { macd, signal, hist } = calcMACD(closes);
      const macdSeries = chartRef.current.addLineSeries({ color: '#3b82f6', lineWidth: 2, title: 'MACD' });
      macdSeries.setData(candles.map((c, i) => ({ time: c.time as number, value: macd[i] ?? 0 })));
      const sigSeries = chartRef.current.addLineSeries({ color: '#f59e0b', lineWidth: 1, title: 'Signal' });
      sigSeries.setData(candles.map((c, i) => ({ time: c.time as number, value: signal[i] ?? 0 })));
      const histSeries = chartRef.current.addHistogramSeries({ title: 'Histogram' });
      histSeries.setData(candles.map((c, i) => ({
        time: c.time as number, value: hist[i] ?? 0,
        color: (hist[i] ?? 0) >= 0 ? 'rgba(34,197,94,0.6)' : 'rgba(239,68,68,0.6)',
      })));
    }
  }, [candles, type]);

  return <div ref={containerRef} className="w-full" style={{ height }} />;
}
