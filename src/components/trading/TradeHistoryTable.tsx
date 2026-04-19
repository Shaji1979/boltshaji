import { TrendingUp, TrendingDown } from 'lucide-react';
import type { Trade } from '../../types/trading';
import Badge from '../ui/Badge';
import { formatCurrency, formatNumber } from '../../lib/marketData';

interface TradeHistoryTableProps {
  trades: Trade[];
  limit?: number;
}

export default function TradeHistoryTable({ trades, limit }: TradeHistoryTableProps) {
  const displayed = limit ? trades.slice(0, limit) : trades;

  if (displayed.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-surface-500">
        <p className="text-sm">No trades yet</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-surface-800">
            {['Time', 'Instrument', 'Dir', 'Qty', 'Entry', 'Exit', 'P&L', 'Status', 'Strategy'].map(h => (
              <th key={h} className="text-left py-2 px-3 text-xs font-medium text-surface-400 uppercase tracking-wide whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {displayed.map(trade => {
            const isProfit = trade.pnl >= 0;
            const entryDate = new Date(trade.entryTime);
            return (
              <tr key={trade.id} className="border-b border-surface-800/50 hover:bg-surface-800/30 transition-colors">
                <td className="py-2.5 px-3 text-xs text-surface-400 whitespace-nowrap">
                  {entryDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                  <br />{entryDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </td>
                <td className="py-2.5 px-3">
                  <p className="font-medium text-white text-xs">{trade.instrument}</p>
                  <p className="text-xs text-surface-500">{trade.indexSymbol}</p>
                </td>
                <td className="py-2.5 px-3">
                  <span className={`flex items-center gap-1 text-xs font-semibold ${trade.direction === 'BUY' ? 'text-profit' : 'text-loss'}`}>
                    {trade.direction === 'BUY' ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                    {trade.direction}
                  </span>
                </td>
                <td className="py-2.5 px-3 font-mono text-xs text-white">{trade.quantity}</td>
                <td className="py-2.5 px-3 font-mono text-xs text-white">{formatNumber(trade.entryPrice)}</td>
                <td className="py-2.5 px-3 font-mono text-xs text-surface-300">{trade.exitPrice ? formatNumber(trade.exitPrice) : '-'}</td>
                <td className="py-2.5 px-3">
                  {trade.status !== 'open' ? (
                    <div>
                      <p className={`font-bold font-mono text-xs ${isProfit ? 'text-profit' : 'text-loss'}`}>
                        {isProfit ? '+' : ''}{formatCurrency(trade.pnl)}
                      </p>
                    </div>
                  ) : (
                    <span className="text-xs text-surface-400">—</span>
                  )}
                </td>
                <td className="py-2.5 px-3">
                  <Badge
                    label={trade.status}
                    variant={trade.status === 'open' ? 'info' : isProfit ? 'success' : 'error'}
                    size="sm"
                  />
                </td>
                <td className="py-2.5 px-3 text-xs text-surface-400">{trade.strategyName ?? '—'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
