import { X, TrendingUp, TrendingDown } from 'lucide-react';
import type { Position } from '../../types/trading';
import Badge from '../ui/Badge';
import { formatCurrency, formatNumber } from '../../lib/marketData';

interface PositionsTableProps {
  positions: Position[];
  onClose?: (id: string) => void;
}

export default function PositionsTable({ positions, onClose }: PositionsTableProps) {
  if (positions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-surface-500">
        <TrendingUp size={32} className="mb-2 opacity-30" />
        <p className="text-sm">No open positions</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-surface-800">
            {['Instrument', 'Dir', 'Qty', 'Entry', 'CMP', 'SL', 'Target', 'Unr. P&L', 'Mode', ''].map(h => (
              <th key={h} className="text-left py-2 px-3 text-xs font-medium text-surface-400 uppercase tracking-wide whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {positions.map(pos => {
            const isProfit = pos.unrealizedPnl >= 0;
            const pnlPct = ((pos.unrealizedPnl) / (pos.avgEntryPrice * pos.quantity)) * 100;
            return (
              <tr key={pos.id} className="border-b border-surface-800/50 hover:bg-surface-800/30 transition-colors">
                <td className="py-3 px-3">
                  <div>
                    <p className="font-medium text-white">{pos.instrument}</p>
                    <p className="text-xs text-surface-400">{pos.indexSymbol}</p>
                  </div>
                </td>
                <td className="py-3 px-3">
                  <div className={`flex items-center gap-1 font-semibold ${pos.direction === 'BUY' ? 'text-profit' : 'text-loss'}`}>
                    {pos.direction === 'BUY' ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                    {pos.direction}
                  </div>
                </td>
                <td className="py-3 px-3 font-mono text-white">{pos.quantity}</td>
                <td className="py-3 px-3 font-mono text-white">{formatNumber(pos.avgEntryPrice)}</td>
                <td className="py-3 px-3 font-mono text-white">{formatNumber(pos.currentPrice)}</td>
                <td className="py-3 px-3 font-mono text-loss">{formatNumber(pos.stopLoss)}</td>
                <td className="py-3 px-3 font-mono text-profit">{formatNumber(pos.target)}</td>
                <td className="py-3 px-3">
                  <div>
                    <p className={`font-bold font-mono ${isProfit ? 'text-profit' : 'text-loss'}`}>
                      {isProfit ? '+' : ''}{formatCurrency(pos.unrealizedPnl)}
                    </p>
                    <p className={`text-xs ${isProfit ? 'text-profit' : 'text-loss'}`}>
                      {isProfit ? '+' : ''}{pnlPct.toFixed(2)}%
                    </p>
                  </div>
                </td>
                <td className="py-3 px-3">
                  <Badge label={pos.mode.toUpperCase()} variant={pos.mode === 'live' ? 'error' : 'info'} />
                </td>
                <td className="py-3 px-3">
                  {onClose && (
                    <button
                      onClick={() => onClose(pos.id)}
                      className="p-1.5 rounded-lg text-surface-400 hover:text-loss hover:bg-loss/10 transition-colors"
                    >
                      <X size={14} />
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
