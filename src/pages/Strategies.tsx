import { useState } from 'react';
import { Plus, Play, Pause, Settings2, Trash2, TrendingUp, Zap, Activity } from 'lucide-react';
import Badge from '../components/ui/Badge';
import type { StrategyConfig, StrategyType, IndexSymbol, Timeframe } from '../types/trading';
import { STRATEGY_LABELS, STRATEGY_DEFAULTS } from '../lib/mockData';
import { formatNumber } from '../lib/marketData';

const DEFAULT_STRATEGIES: StrategyConfig[] = [
  { id: '1', name: 'NIFTY EMA Master', type: 'ema_crossover', indexSymbol: 'NIFTY', timeframe: '5m', isActive: true, isPaper: true, config: STRATEGY_DEFAULTS.ema_crossover, createdAt: '2024-04-01' },
  { id: '2', name: 'BANKNIFTY RSI Bounce', type: 'rsi', indexSymbol: 'BANKNIFTY', timeframe: '15m', isActive: true, isPaper: true, config: STRATEGY_DEFAULTS.rsi, createdAt: '2024-04-05' },
  { id: '3', name: 'NIFTY MACD Trend', type: 'macd', indexSymbol: 'NIFTY', timeframe: '15m', isActive: false, isPaper: true, config: STRATEGY_DEFAULTS.macd, createdAt: '2024-04-08' },
  { id: '4', name: 'SENSEX Breakout', type: 'breakout', indexSymbol: 'SENSEX', timeframe: '30m', isActive: false, isPaper: true, config: STRATEGY_DEFAULTS.breakout, createdAt: '2024-04-10' },
  { id: '5', name: 'NIFTY Scalper', type: 'scalping', indexSymbol: 'NIFTY', timeframe: '1m', isActive: false, isPaper: true, config: STRATEGY_DEFAULTS.scalping, createdAt: '2024-04-12' },
];

const STRATEGY_STATS: Record<string, { trades: number; winRate: number; pnl: number }> = {
  '1': { trades: 87, winRate: 59.7, pnl: 43200 },
  '2': { trades: 63, winRate: 60.3, pnl: 28500 },
  '3': { trades: 45, winRate: 53.3, pnl: 12800 },
  '4': { trades: 28, winRate: 64.2, pnl: 19600 },
  '5': { trades: 124, winRate: 52.4, pnl: 8200 },
};

const STRATEGY_ICONS: Record<StrategyType, typeof TrendingUp> = {
  ema_crossover: TrendingUp, rsi: Activity, macd: Activity, breakout: Zap,
  straddle: Zap, strangle: Zap, iron_condor: Zap, scalping: Zap,
};

function StrategyModal({ onClose, onSave }: { onClose: () => void; onSave: (s: Partial<StrategyConfig>) => void }) {
  const [form, setForm] = useState<{
    name: string; type: StrategyType; indexSymbol: IndexSymbol; timeframe: Timeframe; isPaper: boolean;
  }>({ name: '', type: 'ema_crossover', indexSymbol: 'NIFTY', timeframe: '5m', isPaper: true });

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-surface-900 border border-surface-700 rounded-xl w-full max-w-md p-6 shadow-2xl animate-slide-up">
        <h2 className="text-lg font-bold text-white mb-4">Create Strategy</h2>
        <div className="space-y-4">
          <div>
            <label className="text-xs text-surface-400 mb-1 block">Strategy Name</label>
            <input
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="e.g. NIFTY EMA Master"
              className="w-full bg-surface-800 border border-surface-700 rounded-lg px-3 py-2 text-sm text-white placeholder-surface-500 focus:outline-none focus:border-brand-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-surface-400 mb-1 block">Type</label>
              <select
                value={form.type}
                onChange={e => setForm(f => ({ ...f, type: e.target.value as StrategyType }))}
                className="w-full bg-surface-800 border border-surface-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500">
                {Object.entries(STRATEGY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-surface-400 mb-1 block">Index</label>
              <select
                value={form.indexSymbol}
                onChange={e => setForm(f => ({ ...f, indexSymbol: e.target.value as IndexSymbol }))}
                className="w-full bg-surface-800 border border-surface-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500">
                {['NIFTY', 'BANKNIFTY', 'SENSEX'].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-surface-400 mb-1 block">Timeframe</label>
              <select
                value={form.timeframe}
                onChange={e => setForm(f => ({ ...f, timeframe: e.target.value as Timeframe }))}
                className="w-full bg-surface-800 border border-surface-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500">
                {['1m', '3m', '5m', '15m', '30m', '1h'].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-surface-400 mb-1 block">Mode</label>
              <select
                value={form.isPaper ? 'paper' : 'live'}
                onChange={e => setForm(f => ({ ...f, isPaper: e.target.value === 'paper' }))}
                className="w-full bg-surface-800 border border-surface-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500">
                <option value="paper">Paper</option>
                <option value="live">Live</option>
              </select>
            </div>
          </div>
        </div>
        <div className="flex gap-2 mt-6">
          <button onClick={onClose} className="flex-1 py-2 text-sm text-surface-400 border border-surface-700 rounded-lg hover:bg-surface-800 transition-colors">Cancel</button>
          <button
            onClick={() => { if (form.name) { onSave({ ...form, config: STRATEGY_DEFAULTS[form.type] as Record<string, unknown> }); onClose(); } }}
            className="flex-1 py-2 text-sm bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors font-semibold">
            Create
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Strategies() {
  const [strategies, setStrategies] = useState<StrategyConfig[]>(DEFAULT_STRATEGIES);
  const [showModal, setShowModal] = useState(false);

  const toggleStrategy = (id: string) => {
    setStrategies(prev => prev.map(s => s.id === id ? { ...s, isActive: !s.isActive } : s));
  };

  const deleteStrategy = (id: string) => {
    setStrategies(prev => prev.filter(s => s.id !== id));
  };

  const addStrategy = (partial: Partial<StrategyConfig>) => {
    const newStrat: StrategyConfig = {
      id: crypto.randomUUID(),
      name: partial.name ?? 'New Strategy',
      type: partial.type ?? 'ema_crossover',
      indexSymbol: partial.indexSymbol ?? 'NIFTY',
      timeframe: partial.timeframe ?? '5m',
      isActive: false,
      isPaper: partial.isPaper ?? true,
      config: partial.config ?? {},
      createdAt: new Date().toISOString(),
    };
    setStrategies(prev => [newStrat, ...prev]);
  };

  const activeCount = strategies.filter(s => s.isActive).length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Strategy Engine</h1>
          <p className="text-surface-400 text-sm mt-0.5">Configure and monitor trading strategies</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-brand-600 text-white text-sm font-semibold rounded-lg hover:bg-brand-700 transition-colors">
          <Plus size={15} /> New Strategy
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="rounded-xl bg-surface-900 border border-surface-800 p-4">
          <p className="text-xs text-surface-400 uppercase tracking-wide">Total</p>
          <p className="text-2xl font-bold text-white mt-1">{strategies.length}</p>
        </div>
        <div className="rounded-xl bg-surface-900 border border-profit/20 p-4">
          <p className="text-xs text-surface-400 uppercase tracking-wide">Active</p>
          <p className="text-2xl font-bold text-profit mt-1">{activeCount}</p>
        </div>
        <div className="rounded-xl bg-surface-900 border border-surface-800 p-4">
          <p className="text-xs text-surface-400 uppercase tracking-wide">Paper</p>
          <p className="text-2xl font-bold text-brand-400 mt-1">{strategies.filter(s => s.isPaper).length}</p>
        </div>
        <div className="rounded-xl bg-surface-900 border border-warning/20 p-4">
          <p className="text-xs text-surface-400 uppercase tracking-wide">Live</p>
          <p className="text-2xl font-bold text-warning mt-1">{strategies.filter(s => !s.isPaper).length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {strategies.map(strategy => {
          const Icon = STRATEGY_ICONS[strategy.type] ?? TrendingUp;
          const stats = STRATEGY_STATS[strategy.id];
          return (
            <div key={strategy.id} className={`rounded-xl bg-surface-900 border transition-all hover:bg-surface-800
              ${strategy.isActive ? 'border-brand-600/40' : 'border-surface-800'}`}>
              <div className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className={`p-2 rounded-lg ${strategy.isActive ? 'bg-brand-600/20' : 'bg-surface-800'}`}>
                      <Icon size={16} className={strategy.isActive ? 'text-brand-400' : 'text-surface-400'} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{strategy.name}</p>
                      <p className="text-xs text-surface-400">{STRATEGY_LABELS[strategy.type]}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Badge label={strategy.indexSymbol} variant="neutral" />
                    <Badge label={strategy.timeframe} variant="neutral" />
                  </div>
                </div>

                {stats && (
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    <div className="text-center p-2 rounded-lg bg-surface-800">
                      <p className="text-xs text-surface-400">Trades</p>
                      <p className="text-sm font-bold text-white">{stats.trades}</p>
                    </div>
                    <div className="text-center p-2 rounded-lg bg-surface-800">
                      <p className="text-xs text-surface-400">Win Rate</p>
                      <p className="text-sm font-bold text-profit">{stats.winRate}%</p>
                    </div>
                    <div className="text-center p-2 rounded-lg bg-surface-800">
                      <p className="text-xs text-surface-400">P&L</p>
                      <p className={`text-sm font-bold ${stats.pnl >= 0 ? 'text-profit' : 'text-loss'}`}>
                        ₹{(stats.pnl / 1000).toFixed(0)}K
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <div className={`flex-1 flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer
                    ${strategy.isActive ? 'bg-profit/10 border border-profit/20 text-profit' : 'bg-surface-800 border border-surface-700 text-surface-400'}`}
                    onClick={() => toggleStrategy(strategy.id)}>
                    {strategy.isActive ? <><Play size={11} /> Running</> : <><Pause size={11} /> Paused</>}
                  </div>
                  <Badge label={strategy.isPaper ? 'Paper' : 'Live'} variant={strategy.isPaper ? 'info' : 'error'} />
                  <button onClick={() => toggleStrategy(strategy.id)}
                    className={`p-1.5 rounded-lg transition-colors ${strategy.isActive ? 'bg-loss/10 text-loss hover:bg-loss/20' : 'bg-profit/10 text-profit hover:bg-profit/20'}`}>
                    {strategy.isActive ? <Pause size={13} /> : <Play size={13} />}
                  </button>
                  <button onClick={() => deleteStrategy(strategy.id)}
                    className="p-1.5 rounded-lg text-surface-500 hover:text-loss hover:bg-loss/10 transition-colors">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              <div className="px-4 py-3 border-t border-surface-800 flex items-center justify-between">
                <div className="text-xs text-surface-500">
                  Config: {Object.entries(strategy.config).slice(0, 3).map(([k, v]) => `${k}=${v}`).join(', ')}
                </div>
                <button className="text-surface-400 hover:text-white transition-colors">
                  <Settings2 size={13} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {showModal && <StrategyModal onClose={() => setShowModal(false)} onSave={addStrategy} />}
    </div>
  );
}
