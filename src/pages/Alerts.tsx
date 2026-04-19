import { useState } from 'react';
import { Bell, Check, CheckCheck, Trash2, Filter, TrendingUp, AlertTriangle, Info, ShieldAlert } from 'lucide-react';
import { mockAlerts } from '../lib/mockData';
import type { Alert, Severity } from '../types/trading';
import Badge from '../components/ui/Badge';

const SEVERITY_CONFIG: Record<Severity, { icon: typeof Bell; color: string; bg: string; border: string; badgeVariant: 'success' | 'error' | 'warning' | 'info' }> = {
  success: { icon: TrendingUp, color: 'text-profit', bg: 'bg-profit/10', border: 'border-profit/20', badgeVariant: 'success' },
  error: { icon: AlertTriangle, color: 'text-loss', bg: 'bg-loss/10', border: 'border-loss/20', badgeVariant: 'error' },
  warning: { icon: ShieldAlert, color: 'text-warning', bg: 'bg-warning/10', border: 'border-warning/20', badgeVariant: 'warning' },
  info: { icon: Info, color: 'text-brand-400', bg: 'bg-brand-400/10', border: 'border-brand-400/20', badgeVariant: 'info' },
};

export default function Alerts() {
  const [alerts, setAlerts] = useState<Alert[]>(mockAlerts);
  const [filter, setFilter] = useState<'all' | Severity>('all');

  const markRead = (id: string) => setAlerts(prev => prev.map(a => a.id === id ? { ...a, isRead: true } : a));
  const markAllRead = () => setAlerts(prev => prev.map(a => ({ ...a, isRead: true })));
  const deleteAlert = (id: string) => setAlerts(prev => prev.filter(a => a.id !== id));

  const filtered = filter === 'all' ? alerts : alerts.filter(a => a.severity === filter);
  const unread = alerts.filter(a => !a.isRead).length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Alerts</h1>
          <p className="text-surface-400 text-sm mt-0.5">{unread} unread notifications</p>
        </div>
        <div className="flex items-center gap-2">
          {unread > 0 && (
            <button onClick={markAllRead}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-surface-400 border border-surface-700 rounded-lg hover:text-white hover:bg-surface-800 transition-colors">
              <CheckCheck size={13} /> Mark all read
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {(['all', 'success', 'error', 'warning', 'info'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all capitalize
              ${filter === f ? 'bg-brand-600 text-white' : 'text-surface-400 border border-surface-700 hover:text-white hover:bg-surface-800'}`}>
            {f === 'all' ? `All (${alerts.length})` : f}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-surface-500">
            <Bell size={40} className="mb-3 opacity-20" />
            <p className="text-sm">No alerts</p>
          </div>
        )}
        {filtered.map(alert => {
          const cfg = SEVERITY_CONFIG[alert.severity];
          const Icon = cfg.icon;
          const elapsed = getElapsed(alert.createdAt);
          return (
            <div
              key={alert.id}
              className={`flex items-start gap-3 p-4 rounded-xl border transition-all
                ${alert.isRead ? 'bg-surface-900 border-surface-800 opacity-70' : `bg-surface-900 ${cfg.border}`}`}>
              <div className={`p-2 rounded-lg ${cfg.bg} shrink-0 mt-0.5`}>
                <Icon size={15} className={cfg.color} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <p className="text-sm font-semibold text-white">{alert.title}</p>
                  <Badge label={alert.severity} variant={cfg.badgeVariant} />
                  {!alert.isRead && <Badge label="New" variant="info" dot />}
                </div>
                <p className="text-sm text-surface-400 leading-relaxed">{alert.message}</p>
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-xs text-surface-500">{elapsed}</span>
                  <span className="text-xs text-surface-600">{alert.channel.replace('_', ' ')}</span>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {!alert.isRead && (
                  <button onClick={() => markRead(alert.id)}
                    className="p-1.5 rounded-lg text-surface-400 hover:text-profit hover:bg-profit/10 transition-colors">
                    <Check size={13} />
                  </button>
                )}
                <button onClick={() => deleteAlert(alert.id)}
                  className="p-1.5 rounded-lg text-surface-400 hover:text-loss hover:bg-loss/10 transition-colors">
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function getElapsed(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}
