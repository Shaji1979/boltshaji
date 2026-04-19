import { TrendingUp, TrendingDown, Target, ShieldAlert, Clock } from 'lucide-react';
import type { Signal } from '../../types/trading';
import Badge from '../ui/Badge';
import { formatNumber } from '../../lib/marketData';

interface SignalCardProps {
  signal: Signal;
  onTrade?: (signal: Signal) => void;
}

export default function SignalCard({ signal, onTrade }: SignalCardProps) {
  const isBuy = signal.direction === 'BUY';
  const rr = Math.abs((signal.target - signal.entryPrice) / (signal.entryPrice - signal.stopLoss));
  const elapsed = Math.floor((Date.now() - new Date(signal.createdAt).getTime()) / 60000);

  return (
    <div className={`rounded-xl border p-4 bg-surface-900 transition-all hover:bg-surface-800 animate-slide-up
      ${isBuy ? 'border-profit/20' : 'border-loss/20'}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-lg ${isBuy ? 'bg-profit/10' : 'bg-loss/10'}`}>
            {isBuy ? <TrendingUp size={14} className="text-profit" /> : <TrendingDown size={14} className="text-loss" />}
          </div>
          <div>
            <p className="text-sm font-semibold text-white">{signal.indexSymbol}</p>
            <p className="text-xs text-surface-400">{signal.strategyName}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <Badge label={signal.direction} variant={isBuy ? 'success' : 'error'} dot />
          <Badge label={signal.timeframe} variant="neutral" />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-3">
        <div className="text-center p-2 rounded-lg bg-surface-800">
          <p className="text-xs text-surface-400">Entry</p>
          <p className="text-sm font-bold text-white">{formatNumber(signal.entryPrice, 0)}</p>
        </div>
        <div className="text-center p-2 rounded-lg bg-loss/5 border border-loss/10">
          <p className="text-xs text-surface-400 flex items-center justify-center gap-1"><ShieldAlert size={9} /> SL</p>
          <p className="text-sm font-bold text-loss">{formatNumber(signal.stopLoss, 0)}</p>
        </div>
        <div className="text-center p-2 rounded-lg bg-profit/5 border border-profit/10">
          <p className="text-xs text-surface-400 flex items-center justify-center gap-1"><Target size={9} /> TGT</p>
          <p className="text-sm font-bold text-profit">{formatNumber(signal.target, 0)}</p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 text-xs text-surface-400">
          <span className="flex items-center gap-1"><Clock size={10} /> {elapsed}m ago</span>
          <span>R:R {rr.toFixed(1)}x</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <div className="text-xs text-surface-400">Conf</div>
            <div className="w-16 h-1.5 bg-surface-700 rounded-full overflow-hidden">
              <div className="h-full bg-brand-500 rounded-full" style={{ width: `${signal.confidence}%` }} />
            </div>
            <div className="text-xs font-semibold text-brand-400">{signal.confidence.toFixed(0)}%</div>
          </div>
          {onTrade && signal.status === 'active' && (
            <button
              onClick={() => onTrade(signal)}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all
                ${isBuy ? 'bg-profit text-surface-950 hover:bg-profit-dark' : 'bg-loss text-white hover:bg-loss-dark'}`}>
              Trade
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
