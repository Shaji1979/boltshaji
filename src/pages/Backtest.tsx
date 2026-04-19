import { useState } from 'react';
import { FlaskConical, Play, TrendingUp, BarChart2, Award, AlertTriangle } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { generateCandles } from '../lib/marketData';
import { runBacktest } from '../lib/strategies';
import { STRATEGY_LABELS, mockBacktestResults } from '../lib/mockData';
import type { BacktestResult, IndexSymbol, StrategyType, Timeframe } from '../types/trading';
import { formatCurrency } from '../lib/marketData';
import Badge from '../components/ui/Badge';

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-800 border border-surface-700 rounded-lg p-2.5 text-xs shadow-xl">
      <p className="text-surface-400 mb-1">{label}</p>
      <p className="font-semibold text-white">{formatCurrency(payload[0].value)}</p>
    </div>
  );
};

export default function Backtest() {
  const [results, setResults] = useState<BacktestResult[]>(mockBacktestResults);
  const [selected, setSelected] = useState<BacktestResult | null>(mockBacktestResults[0]);
  const [running, setRunning] = useState(false);
  const [form, setForm] = useState({
    strategy: 'ema_crossover' as StrategyType,
    index: 'NIFTY' as IndexSymbol,
    timeframe: '5m' as Timeframe,
    startDate: '2024-01-01',
    endDate: '2024-03-31',
    capital: 100000,
    riskPct: 1.5,
  });

  const handleRun = async () => {
    setRunning(true);
    await new Promise(r => setTimeout(r, 1500));

    const candles = generateCandles(form.index, 500, parseInt(form.timeframe) || 5);
    const { trades, equityCurve } = runBacktest(candles, form.strategy, {}, form.capital, form.riskPct);

    if (trades.length === 0) {
      setRunning(false);
      return;
    }

    const wins = trades.filter(t => t.pnl > 0);
    const losses = trades.filter(t => t.pnl < 0);
    const totalPnl = trades.reduce((s, t) => s + t.pnl, 0);
    const winRate = (wins.length / trades.length) * 100;
    const grossWin = wins.reduce((s, t) => s + t.pnl, 0);
    const grossLoss = Math.abs(losses.reduce((s, t) => s + t.pnl, 0));
    const profitFactor = grossLoss > 0 ? grossWin / grossLoss : grossWin > 0 ? 99 : 0;

    let peak = form.capital, maxDD = 0, eq = form.capital;
    trades.forEach(t => {
      eq += t.pnl;
      if (eq > peak) peak = eq;
      const dd = ((peak - eq) / peak) * 100;
      if (dd > maxDD) maxDD = dd;
    });

    const result: BacktestResult = {
      id: crypto.randomUUID(),
      strategyName: STRATEGY_LABELS[form.strategy],
      indexSymbol: form.index,
      timeframe: form.timeframe,
      startDate: form.startDate,
      endDate: form.endDate,
      initialCapital: form.capital,
      finalCapital: parseFloat((form.capital + totalPnl).toFixed(2)),
      totalTrades: trades.length,
      winningTrades: wins.length,
      losingTrades: losses.length,
      winRate: parseFloat(winRate.toFixed(2)),
      profitFactor: parseFloat(profitFactor.toFixed(3)),
      maxDrawdown: parseFloat(maxDD.toFixed(2)),
      sharpeRatio: parseFloat((winRate / 20).toFixed(3)),
      totalPnl: parseFloat(totalPnl.toFixed(2)),
      equityCurve,
      createdAt: new Date().toISOString(),
    };

    setResults(prev => [result, ...prev]);
    setSelected(result);
    setRunning(false);
  };

  const returnPct = selected ? ((selected.finalCapital - selected.initialCapital) / selected.initialCapital * 100) : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold text-white">Backtesting Engine</h1>
        <p className="text-surface-400 text-sm mt-0.5">Test strategies on historical data</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="rounded-xl bg-surface-900 border border-surface-800 p-5 space-y-4">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <FlaskConical size={15} className="text-brand-400" /> Configuration
          </h3>

          <div>
            <label className="text-xs text-surface-400 mb-1 block">Strategy</label>
            <select value={form.strategy} onChange={e => setForm(f => ({ ...f, strategy: e.target.value as StrategyType }))}
              className="w-full bg-surface-800 border border-surface-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500">
              {Object.entries(STRATEGY_LABELS).filter(([k]) => !['straddle', 'strangle', 'iron_condor'].includes(k)).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-surface-400 mb-1 block">Index</label>
            <select value={form.index} onChange={e => setForm(f => ({ ...f, index: e.target.value as IndexSymbol }))}
              className="w-full bg-surface-800 border border-surface-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500">
              {['NIFTY', 'BANKNIFTY', 'SENSEX'].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div>
            <label className="text-xs text-surface-400 mb-1 block">Timeframe</label>
            <select value={form.timeframe} onChange={e => setForm(f => ({ ...f, timeframe: e.target.value as Timeframe }))}
              className="w-full bg-surface-800 border border-surface-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500">
              {['1m', '5m', '15m', '30m'].map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-surface-400 mb-1 block">Start Date</label>
              <input type="date" value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
                className="w-full bg-surface-800 border border-surface-700 rounded-lg px-2 py-2 text-xs text-white focus:outline-none focus:border-brand-500" />
            </div>
            <div>
              <label className="text-xs text-surface-400 mb-1 block">End Date</label>
              <input type="date" value={form.endDate} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))}
                className="w-full bg-surface-800 border border-surface-700 rounded-lg px-2 py-2 text-xs text-white focus:outline-none focus:border-brand-500" />
            </div>
          </div>

          <div>
            <label className="text-xs text-surface-400 mb-1 block">Capital (₹)</label>
            <input type="number" value={form.capital} onChange={e => setForm(f => ({ ...f, capital: Number(e.target.value) }))}
              className="w-full bg-surface-800 border border-surface-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500" />
          </div>

          <div>
            <label className="text-xs text-surface-400 mb-1 block">Risk Per Trade (%)</label>
            <input type="number" step="0.1" min="0.1" max="5" value={form.riskPct}
              onChange={e => setForm(f => ({ ...f, riskPct: Number(e.target.value) }))}
              className="w-full bg-surface-800 border border-surface-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500" />
          </div>

          <button
            onClick={handleRun}
            disabled={running}
            className="w-full py-2.5 bg-brand-600 text-white text-sm font-semibold rounded-lg hover:bg-brand-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-60">
            {running ? (
              <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Running...</>
            ) : (
              <><Play size={14} /> Run Backtest</>
            )}
          </button>
        </div>

        <div className="lg:col-span-3 space-y-4">
          {selected && (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <MetricCard label="Total Return" value={`${returnPct >= 0 ? '+' : ''}${returnPct.toFixed(2)}%`} positive={returnPct >= 0} />
                <MetricCard label="Win Rate" value={`${selected.winRate}%`} positive={selected.winRate >= 50} />
                <MetricCard label="Profit Factor" value={selected.profitFactor.toFixed(2)} positive={selected.profitFactor >= 1.5} />
                <MetricCard label="Max Drawdown" value={`${selected.maxDrawdown.toFixed(2)}%`} positive={selected.maxDrawdown < 10} invert />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <MetricCard label="Total Trades" value={selected.totalTrades} neutral />
                <MetricCard label="Winning" value={selected.winningTrades} positive />
                <MetricCard label="Losing" value={selected.losingTrades} positive={false} />
                <MetricCard label="Sharpe Ratio" value={selected.sharpeRatio.toFixed(3)} positive={selected.sharpeRatio >= 1} />
              </div>

              <div className="rounded-xl bg-surface-900 border border-surface-800 p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-white">Equity Curve</h3>
                  <div className="flex items-center gap-2">
                    <Badge label={selected.strategyName} variant="info" />
                    <Badge label={selected.indexSymbol} variant="neutral" />
                    <Badge label={selected.timeframe} variant="neutral" />
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={selected.equityCurve}>
                    <defs>
                      <linearGradient id="eqGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 9 }} tickLine={false} axisLine={{ stroke: '#334155' }} interval={Math.floor(selected.equityCurve.length / 8)} />
                    <YAxis tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={v => `₹${(v / 1000).toFixed(0)}K`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} fill="url(#eqGrad)" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </>
          )}

          <div className="rounded-xl bg-surface-900 border border-surface-800">
            <div className="px-4 py-3 border-b border-surface-800">
              <h3 className="text-sm font-semibold text-white">Backtest History</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-surface-800">
                    {['Strategy', 'Index', 'TF', 'Trades', 'Win%', 'P-Factor', 'Max DD', 'Return', ''].map(h => (
                      <th key={h} className="text-left py-2 px-3 text-xs font-medium text-surface-400 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {results.map(r => {
                    const ret = ((r.finalCapital - r.initialCapital) / r.initialCapital * 100).toFixed(2);
                    return (
                      <tr
                        key={r.id}
                        onClick={() => setSelected(r)}
                        className={`border-b border-surface-800/50 cursor-pointer transition-colors
                          ${selected?.id === r.id ? 'bg-brand-600/10' : 'hover:bg-surface-800/30'}`}>
                        <td className="py-2.5 px-3 font-medium text-white text-xs">{r.strategyName}</td>
                        <td className="py-2.5 px-3 text-xs text-surface-400">{r.indexSymbol}</td>
                        <td className="py-2.5 px-3 text-xs text-surface-400">{r.timeframe}</td>
                        <td className="py-2.5 px-3 font-mono text-xs text-white">{r.totalTrades}</td>
                        <td className="py-2.5 px-3 text-xs font-semibold text-profit">{r.winRate}%</td>
                        <td className="py-2.5 px-3 font-mono text-xs text-white">{r.profitFactor.toFixed(2)}</td>
                        <td className="py-2.5 px-3 text-xs text-loss">{r.maxDrawdown.toFixed(1)}%</td>
                        <td className="py-2.5 px-3 text-xs font-bold" style={{ color: Number(ret) >= 0 ? '#22c55e' : '#ef4444' }}>
                          {Number(ret) >= 0 ? '+' : ''}{ret}%
                        </td>
                        <td className="py-2.5 px-3">
                          <Badge label={selected?.id === r.id ? 'Selected' : 'View'} variant={selected?.id === r.id ? 'info' : 'neutral'} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ label, value, positive, neutral = false, invert = false }: { label: string; value: string | number; positive?: boolean; neutral?: boolean; invert?: boolean }) {
  const color = neutral ? 'text-white' : invert ? (positive ? 'text-profit' : 'text-loss') : (positive ? 'text-profit' : 'text-loss');
  return (
    <div className="rounded-xl bg-surface-900 border border-surface-800 p-3">
      <p className="text-xs text-surface-400">{label}</p>
      <p className={`text-lg font-bold mt-0.5 ${color}`}>{value}</p>
    </div>
  );
}
