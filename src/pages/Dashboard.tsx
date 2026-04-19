import { useState, useEffect, useCallback } from 'react';
import { TrendingUp, TrendingDown, Activity, DollarSign, Zap, BarChart2, ShieldCheck, AlertTriangle } from 'lucide-react';
import TradingChart from '../components/charts/TradingChart';
import IndicatorPanel from '../components/charts/IndicatorPanel';
import SignalCard from '../components/trading/SignalCard';
import PositionsTable from '../components/trading/PositionsTable';
import StatCard from '../components/ui/StatCard';
import Badge from '../components/ui/Badge';
import { useMarketData } from '../hooks/useMarketData';
import { mockSignals, mockTrades } from '../lib/mockData';
import { generateSignalFromStrategy } from '../lib/strategies';
import { formatCurrency, formatNumber } from '../lib/marketData';
import type { IndexSymbol, Signal, Position } from '../types/trading';

const MOCK_POSITIONS: Position[] = [
  { id: 'p1', indexSymbol: 'SENSEX', instrument: 'SENSEX 73900 CE', direction: 'BUY', quantity: 10, avgEntryPrice: 280, currentPrice: 312, unrealizedPnl: 320, stopLoss: 220, target: 400, mode: 'paper', openedAt: new Date().toISOString() },
];

export default function Dashboard() {
  const { quotes, candles, isConnected } = useMarketData();
  const [selectedSymbol, setSelectedSymbol] = useState<IndexSymbol>('NIFTY');
  const [showRSI, setShowRSI] = useState(true);
  const [showMACD, setShowMACD] = useState(false);
  const [liveSignals, setLiveSignals] = useState<Signal[]>(mockSignals);
  const [positions, setPositions] = useState<Position[]>(MOCK_POSITIONS);

  const totalPnL = mockTrades.filter(t => t.status === 'closed').reduce((s, t) => s + t.pnl, 0);
  const todayPnL = totalPnL * 0.3;
  const winningTrades = mockTrades.filter(t => t.status === 'closed' && t.pnl > 0).length;
  const closedTrades = mockTrades.filter(t => t.status === 'closed').length;
  const winRate = closedTrades > 0 ? ((winningTrades / closedTrades) * 100).toFixed(1) : '0';

  useEffect(() => {
    const interval = setInterval(() => {
      const sym = selectedSymbol;
      const symCandles = candles[sym];
      if (!symCandles || symCandles.length < 55) return;

      const strategy = {
        id: 'live', name: 'EMA Crossover', type: 'ema_crossover' as const,
        indexSymbol: sym, timeframe: '5m' as const,
        isActive: true, isPaper: true, config: {}, createdAt: '',
      };
      const sig = generateSignalFromStrategy(strategy, symCandles);
      if (sig && Math.random() > 0.85) {
        setLiveSignals(prev => [sig, ...prev.slice(0, 7)]);
      }
    }, 15000);
    return () => clearInterval(interval);
  }, [candles, selectedSymbol]);

  const handleClosePosition = useCallback((id: string) => {
    setPositions(prev => prev.filter(p => p.id !== id));
  }, []);

  const selectedCandles = candles[selectedSymbol] ?? [];
  const selectedQuote = quotes[selectedSymbol];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Trading Dashboard</h1>
          <p className="text-surface-400 text-sm mt-0.5">Real-time market monitoring & signals</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge label="Paper Mode" variant="info" dot />
          <Badge label={isConnected ? 'Live Feed' : 'Connecting...'} variant={isConnected ? 'success' : 'warning'} dot />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard
          label="Total P&L"
          value={formatCurrency(totalPnL)}
          sub={`${winningTrades}/${closedTrades} wins`}
          icon={<DollarSign size={16} />}
          accent={totalPnL >= 0 ? 'profit' : 'loss'}
        />
        <StatCard
          label="Today's P&L"
          value={formatCurrency(todayPnL)}
          sub="3 trades today"
          icon={<Activity size={16} />}
          accent={todayPnL >= 0 ? 'profit' : 'loss'}
        />
        <StatCard
          label="Win Rate"
          value={`${winRate}%`}
          sub={`${closedTrades} closed trades`}
          icon={<BarChart2 size={16} />}
          accent="brand"
        />
        <StatCard
          label="Open Positions"
          value={positions.length}
          sub="Paper trading"
          icon={<Zap size={16} />}
          accent="warning"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-4">
          <div className="rounded-xl bg-surface-900 border border-surface-800">
            <div className="flex items-center justify-between px-4 py-3 border-b border-surface-800">
              <div className="flex items-center gap-2">
                {(['NIFTY', 'BANKNIFTY', 'SENSEX'] as IndexSymbol[]).map(sym => (
                  <button
                    key={sym}
                    onClick={() => setSelectedSymbol(sym)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all
                      ${selectedSymbol === sym ? 'bg-brand-600 text-white' : 'text-surface-400 hover:text-white hover:bg-surface-800'}`}>
                    {sym}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                {selectedQuote && (
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-white">{formatNumber(selectedQuote.ltp)}</span>
                    <span className={`text-sm font-semibold ${selectedQuote.changePct >= 0 ? 'text-profit' : 'text-loss'}`}>
                      {selectedQuote.changePct >= 0 ? '+' : ''}{selectedQuote.changePct.toFixed(2)}%
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setShowRSI(!showRSI)}
                    className={`px-2 py-1 text-xs rounded font-medium transition-colors
                      ${showRSI ? 'bg-warning/20 text-warning' : 'text-surface-400 hover:text-white'}`}>
                    RSI
                  </button>
                  <button
                    onClick={() => setShowMACD(!showMACD)}
                    className={`px-2 py-1 text-xs rounded font-medium transition-colors
                      ${showMACD ? 'bg-brand-600/20 text-brand-400' : 'text-surface-400 hover:text-white'}`}>
                    MACD
                  </button>
                </div>
              </div>
            </div>
            <div className="p-2">
              <TradingChart candles={selectedCandles} symbol={selectedSymbol} showEMA height={380} />
              {showRSI && <IndicatorPanel candles={selectedCandles} type="rsi" height={100} />}
              {showMACD && <IndicatorPanel candles={selectedCandles} type="macd" height={100} />}
            </div>
          </div>

          <div className="rounded-xl bg-surface-900 border border-surface-800">
            <div className="flex items-center justify-between px-4 py-3 border-b border-surface-800">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Zap size={15} className="text-brand-400" /> Open Positions
              </h3>
              <Badge label={`${positions.length} active`} variant={positions.length > 0 ? 'warning' : 'neutral'} dot />
            </div>
            <PositionsTable positions={positions} onClose={handleClosePosition} />
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl bg-surface-900 border border-surface-800">
            <div className="flex items-center justify-between px-4 py-3 border-b border-surface-800">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Activity size={15} className="text-profit" /> Live Signals
              </h3>
              <Badge label={`${liveSignals.filter(s => s.status === 'active').length} active`} variant="success" dot />
            </div>
            <div className="p-3 space-y-2 max-h-96 overflow-y-auto">
              {liveSignals.map(sig => (
                <SignalCard key={sig.id} signal={sig} />
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-surface-900 border border-surface-800">
            <div className="px-4 py-3 border-b border-surface-800">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <ShieldCheck size={15} className="text-warning" /> Risk Monitor
              </h3>
            </div>
            <div className="p-4 space-y-3">
              <RiskMetric label="Daily Loss" value={2.1} limit={5} />
              <RiskMetric label="Capital Used" value={18.5} limit={100} />
              <RiskMetric label="Open Positions" value={positions.length} limit={5} isCount />
              <div className="pt-2">
                <button className="w-full py-2 px-4 bg-loss/10 border border-loss/30 text-loss text-sm font-semibold rounded-lg hover:bg-loss/20 transition-colors flex items-center justify-center gap-2">
                  <AlertTriangle size={14} /> Kill Switch
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-surface-900 border border-surface-800">
            <div className="px-4 py-3 border-b border-surface-800">
              <h3 className="text-sm font-semibold text-white">Market Breadth</h3>
            </div>
            <div className="p-4 space-y-2">
              {Object.values(quotes).map(q => (
                <div key={q.symbol} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-white">{q.symbol}</p>
                    <p className="text-xs text-surface-400">H: {formatNumber(q.high)} L: {formatNumber(q.low)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-white">{formatNumber(q.ltp)}</p>
                    <p className={`text-xs font-semibold ${q.changePct >= 0 ? 'text-profit' : 'text-loss'}`}>
                      {q.changePct >= 0 ? '+' : ''}{q.changePct.toFixed(2)}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function RiskMetric({ label, value, limit, isCount = false }: { label: string; value: number; limit: number; isCount?: boolean }) {
  const pct = (value / limit) * 100;
  const color = pct > 80 ? 'bg-loss' : pct > 50 ? 'bg-warning' : 'bg-profit';
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="text-surface-400">{label}</span>
        <span className="text-white font-semibold">
          {isCount ? `${value}/${limit}` : `${value.toFixed(1)}% / ${limit}%`}
        </span>
      </div>
      <div className="h-1.5 bg-surface-700 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${Math.min(pct, 100)}%` }} />
      </div>
    </div>
  );
}
