import { useState } from 'react';
import { Terminal, Download, Trash2 } from 'lucide-react';
import Badge from '../components/ui/Badge';

interface LogEntry {
  id: string;
  time: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG' | 'SUCCESS';
  source: string;
  message: string;
}

function generateLogs(): LogEntry[] {
  const levels: LogEntry['level'][] = ['INFO', 'INFO', 'INFO', 'DEBUG', 'SUCCESS', 'WARN', 'ERROR'];
  const sources = ['StrategyEngine', 'MarketFeed', 'OrderManager', 'RiskEngine', 'SignalGen', 'Upstox API'];
  const messages = [
    'EMA Crossover: Checking NIFTY 5m candles for signal...',
    'Market WebSocket connected successfully',
    'Paper order executed: NIFTY 22450 CE BUY x50 @ 145.50',
    'RSI(14) on BANKNIFTY: 34.2 → watching for oversold recovery',
    'Signal generated: NIFTY BUY @ 22450, SL: 22310, TGT: 22680',
    'BANKNIFTY approaching max daily loss limit (2.1%/5%)',
    'Order placement failed: Connection timeout. Retrying (1/3)...',
    'MACD bullish crossover detected on SENSEX 15m',
    'Position closed: BANKNIFTY PE +₹1,875 (paper)',
    'Kill switch check: inactive',
    'Auto square-off check: market closes in 45 minutes',
    'ATR(14) NIFTY: 98.4 - volatility normal',
    'Breakout strategy: NIFTY resistance @ 22490 - monitoring',
    'Candle data received: NIFTY 5m OHLCV updated',
    'Risk check passed: position size 1.2% of capital',
  ];

  const logs: LogEntry[] = [];
  const now = Date.now();
  for (let i = 60; i >= 0; i--) {
    const dt = new Date(now - i * 45000);
    logs.push({
      id: String(i),
      time: dt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      level: levels[Math.floor(Math.random() * levels.length)],
      source: sources[Math.floor(Math.random() * sources.length)],
      message: messages[Math.floor(Math.random() * messages.length)],
    });
  }
  return logs.reverse();
}

const LEVEL_STYLES: Record<LogEntry['level'], { badge: 'success' | 'error' | 'warning' | 'info' | 'neutral'; text: string }> = {
  INFO: { badge: 'info', text: 'text-brand-400' },
  DEBUG: { badge: 'neutral', text: 'text-surface-400' },
  SUCCESS: { badge: 'success', text: 'text-profit' },
  WARN: { badge: 'warning', text: 'text-warning' },
  ERROR: { badge: 'error', text: 'text-loss' },
};

export default function Logs() {
  const [logs] = useState<LogEntry[]>(generateLogs());
  const [filter, setFilter] = useState<'ALL' | LogEntry['level']>('ALL');
  const [search, setSearch] = useState('');

  const filtered = logs.filter(l =>
    (filter === 'ALL' || l.level === filter) &&
    (search === '' || l.message.toLowerCase().includes(search.toLowerCase()) || l.source.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Terminal size={20} className="text-brand-400" /> System Logs
          </h1>
          <p className="text-surface-400 text-sm mt-0.5">{filtered.length} entries</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-surface-400 border border-surface-700 rounded-lg hover:text-white hover:bg-surface-800 transition-colors">
            <Download size={13} /> Export
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search logs..."
          className="flex-1 min-w-48 bg-surface-900 border border-surface-700 rounded-lg px-3 py-2 text-sm text-white placeholder-surface-500 focus:outline-none focus:border-brand-500"
        />
        {(['ALL', 'INFO', 'SUCCESS', 'WARN', 'ERROR', 'DEBUG'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all
              ${filter === f ? 'bg-brand-600 text-white' : 'text-surface-400 border border-surface-700 hover:text-white hover:bg-surface-800'}`}>
            {f}
          </button>
        ))}
      </div>

      <div className="rounded-xl bg-surface-950 border border-surface-800 overflow-hidden font-mono">
        <div className="flex items-center justify-between px-4 py-2 border-b border-surface-800 bg-surface-900">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-loss" />
            <div className="w-3 h-3 rounded-full bg-warning" />
            <div className="w-3 h-3 rounded-full bg-profit" />
          </div>
          <span className="text-xs text-surface-500">AlgoTrade India - System Console</span>
          <span className="text-xs text-surface-600">{filtered.length} lines</span>
        </div>
        <div className="overflow-y-auto max-h-[520px] p-3 space-y-0.5">
          {filtered.map(log => {
            const style = LEVEL_STYLES[log.level];
            return (
              <div key={log.id} className="flex items-start gap-3 py-1 hover:bg-surface-900/50 rounded px-1 group">
                <span className="text-xs text-surface-600 shrink-0 w-20">{log.time}</span>
                <span className="shrink-0">
                  <Badge label={log.level} variant={style.badge} size="sm" />
                </span>
                <span className="text-xs text-surface-500 shrink-0 w-28 truncate">[{log.source}]</span>
                <span className={`text-xs flex-1 ${style.text}`}>{log.message}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
