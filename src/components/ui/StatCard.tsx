import type { ReactNode } from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon?: ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  accent?: 'profit' | 'loss' | 'warning' | 'brand';
}

const ACCENT_STYLES = {
  profit: { icon: 'text-profit bg-profit/10', border: 'border-profit/20', value: 'text-profit' },
  loss: { icon: 'text-loss bg-loss/10', border: 'border-loss/20', value: 'text-loss' },
  warning: { icon: 'text-warning bg-warning/10', border: 'border-warning/20', value: 'text-warning' },
  brand: { icon: 'text-brand-400 bg-brand-400/10', border: 'border-brand-400/20', value: 'text-brand-400' },
};

export default function StatCard({ label, value, sub, icon, trend, accent = 'brand' }: StatCardProps) {
  const styles = ACCENT_STYLES[accent];
  return (
    <div className={`rounded-xl bg-surface-900 border ${styles.border} p-4 flex items-start gap-3 transition-all hover:bg-surface-800`}>
      {icon && (
        <div className={`p-2 rounded-lg ${styles.icon} shrink-0`}>
          {icon}
        </div>
      )}
      <div className="min-w-0">
        <p className="text-xs text-surface-400 font-medium uppercase tracking-wide truncate">{label}</p>
        <p className={`text-xl font-bold mt-0.5 ${styles.value}`}>{value}</p>
        {sub && <p className="text-xs text-surface-500 mt-0.5 truncate">{sub}</p>}
      </div>
    </div>
  );
}
