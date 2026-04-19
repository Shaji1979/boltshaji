import { Bell, RefreshCw, Wifi, WifiOff, AlertTriangle } from 'lucide-react';
import type { MarketQuote } from '../../types/trading';
import { formatNumber } from '../../lib/marketData';

interface HeaderProps {
  quotes: Record<string, MarketQuote>;
  isConnected: boolean;
  unreadAlerts: number;
  onRefresh: () => void;
}

function QuoteBadge({ quote }: { quote: MarketQuote }) {
  const isUp = quote.changePct >= 0;
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-800 border border-surface-700">
      <div>
        <p className="text-xs text-surface-400 font-medium">{quote.symbol}</p>
        <p className="text-sm font-bold text-white">{formatNumber(quote.ltp, 2)}</p>
      </div>
      <div className={`text-xs font-semibold ${isUp ? 'text-profit' : 'text-loss'}`}>
        {isUp ? '+' : ''}{quote.changePct.toFixed(2)}%
      </div>
    </div>
  );
}

export default function Header({ quotes, isConnected, unreadAlerts, onRefresh }: HeaderProps) {
  const now = new Date();
  const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  return (
    <header className="flex items-center justify-between px-4 py-3 bg-surface-950 border-b border-surface-800 sticky top-0 z-10">
      <div className="flex items-center gap-2 flex-wrap">
        {Object.values(quotes).map(q => (
          <QuoteBadge key={q.symbol} quote={q} />
        ))}
      </div>

      <div className="flex items-center gap-2">
        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-surface-800 text-surface-400 text-xs font-mono">
          <span>{timeStr}</span>
        </div>

        <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium
          ${isConnected ? 'bg-profit/10 text-profit border border-profit/20' : 'bg-loss/10 text-loss border border-loss/20'}`}>
          {isConnected ? <Wifi size={13} /> : <WifiOff size={13} />}
          <span className="hidden sm:inline">{isConnected ? 'Live' : 'Disconnected'}</span>
        </div>

        <button
          onClick={onRefresh}
          className="p-2 rounded-lg bg-surface-800 text-surface-400 hover:text-white hover:bg-surface-700 transition-colors"
        >
          <RefreshCw size={15} />
        </button>

        <button className="relative p-2 rounded-lg bg-surface-800 text-surface-400 hover:text-white hover:bg-surface-700 transition-colors">
          <Bell size={15} />
          {unreadAlerts > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-loss rounded-full text-white text-xs flex items-center justify-center font-bold">
              {unreadAlerts > 9 ? '9+' : unreadAlerts}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
