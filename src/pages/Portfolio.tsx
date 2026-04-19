import { useState } from 'react';
import { TrendingUp, TrendingDown, DollarSign, BarChart2, Award, Activity } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import TradeHistoryTable from '../components/trading/TradeHistoryTable';
import StatCard from '../components/ui/StatCard';
import Badge from '../components/ui/Badge';
import { mockTrades } from '../lib/mockData';
import { formatCurrency } from '../lib/marketData';

function generatePnLTimeline() {
  const data = [];
  let cumulative = 0;
  const now = Date.now();
  for (let i = 29; i >= 0; i--) {
    const dt = new Date(now - i * 86400000);
    const daily = (Math.random() - 0.42) * 6000;
    cumulative += daily;
    data.push({
      date: dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
      daily: parseFloat(daily.toFixed(0)),
      cumulative: parseFloat(cumulative.toFixed(0)),
    });
  }
  return data;
}

const pnlData = generatePnLTimeline();

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number }[]; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-800 border border-surface-700 rounded-lg p-2.5 text-xs shadow-xl">
      <p className="text-surface-400 mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.name} className={`font-semibold ${p.value >= 0 ? 'text-profit' : 'text-loss'}`}>
          {formatCurrency(p.value)}
        </p>
      ))}
    </div>
  );
};

export default function Portfolio() {
  const [activeTab, setActiveTab] = useState<'all' | 'open' | 'closed'>('all');

  const closedTrades = mockTrades.filter(t => t.status === 'closed');
  const openTrades = mockTrades.filter(t => t.status === 'open');
  const totalPnL = closedTrades.reduce((s, t) => s + t.pnl, 0);
  const winTrades = closedTrades.filter(t => t.pnl > 0);
  const lossTrades = closedTrades.filter(t => t.pnl < 0);
  const winRate = closedTrades.length > 0 ? ((winTrades.length / closedTrades.length) * 100).toFixed(1) : '0';
  const avgWin = winTrades.length > 0 ? winTrades.reduce((s, t) => s + t.pnl, 0) / winTrades.length : 0;
  const avgLoss = lossTrades.length > 0 ? Math.abs(lossTrades.reduce((s, t) => s + t.pnl, 0) / lossTrades.length) : 0;
  const profitFactor = avgLoss > 0 ? (avgWin * winTrades.length) / (avgLoss * lossTrades.length) : 0;

  const filteredTrades = activeTab === 'all' ? mockTrades : activeTab === 'open' ? openTrades : closedTrades;

  const weeklyPnL = pnlData.slice(-7).reduce((s, d) => s + d.daily, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold text-white">Portfolio</h1>
        <p className="text-surface-400 text-sm mt-0.5">P&L tracking and trade analysis</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Total P&L" value={formatCurrency(totalPnL)} sub="All time" icon={<DollarSign size={16} />} accent={totalPnL >= 0 ? 'profit' : 'loss'} />
        <StatCard label="Win Rate" value={`${winRate}%`} sub={`${winTrades.length}W / ${lossTrades.length}L`} icon={<Award size={16} />} accent="brand" />
        <StatCard label="Profit Factor" value={profitFactor.toFixed(2)} sub="Win/Loss ratio" icon={<BarChart2 size={16} />} accent={profitFactor >= 1.5 ? 'profit' : 'warning'} />
        <StatCard label="This Week" value={formatCurrency(weeklyPnL)} sub="7-day P&L" icon={<Activity size={16} />} accent={weeklyPnL >= 0 ? 'profit' : 'loss'} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl bg-surface-900 border border-surface-800 p-4">
          <h3 className="text-sm font-semibold text-white mb-4">Cumulative P&L (30 Days)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={pnlData}>
              <defs>
                <linearGradient id="pnlGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} axisLine={{ stroke: '#334155' }} interval={6} />
              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={v => `₹${(v / 1000).toFixed(0)}K`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="cumulative" stroke="#22c55e" strokeWidth={2} fill="url(#pnlGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl bg-surface-900 border border-surface-800 p-4">
          <h3 className="text-sm font-semibold text-white mb-4">Daily P&L</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={pnlData.slice(-14)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 9 }} tickLine={false} axisLine={{ stroke: '#334155' }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={v => `₹${(v / 1000).toFixed(0)}K`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="daily" radius={[2, 2, 0, 0]}>
                {pnlData.slice(-14).map((d, i) => (
                  <Cell key={i} fill={d.daily >= 0 ? '#22c55e' : '#ef4444'} fillOpacity={0.8} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="rounded-xl bg-surface-900 border border-surface-800 p-4">
          <p className="text-xs text-surface-400">Avg Win</p>
          <p className="text-lg font-bold text-profit mt-1">{formatCurrency(avgWin)}</p>
        </div>
        <div className="rounded-xl bg-surface-900 border border-surface-800 p-4">
          <p className="text-xs text-surface-400">Avg Loss</p>
          <p className="text-lg font-bold text-loss mt-1">-{formatCurrency(avgLoss)}</p>
        </div>
        <div className="rounded-xl bg-surface-900 border border-surface-800 p-4">
          <p className="text-xs text-surface-400">Best Trade</p>
          <p className="text-lg font-bold text-profit mt-1">{formatCurrency(Math.max(...closedTrades.map(t => t.pnl)))}</p>
        </div>
        <div className="rounded-xl bg-surface-900 border border-surface-800 p-4">
          <p className="text-xs text-surface-400">Worst Trade</p>
          <p className="text-lg font-bold text-loss mt-1">{formatCurrency(Math.min(...closedTrades.map(t => t.pnl)))}</p>
        </div>
      </div>

      <div className="rounded-xl bg-surface-900 border border-surface-800">
        <div className="flex items-center justify-between px-4 py-3 border-b border-surface-800">
          <h3 className="text-sm font-semibold text-white">Trade History</h3>
          <div className="flex items-center gap-1">
            {(['all', 'open', 'closed'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all capitalize
                  ${activeTab === tab ? 'bg-brand-600 text-white' : 'text-surface-400 hover:text-white hover:bg-surface-800'}`}>
                {tab}
              </button>
            ))}
          </div>
        </div>
        <TradeHistoryTable trades={filteredTrades} />
      </div>
    </div>
  );
}
