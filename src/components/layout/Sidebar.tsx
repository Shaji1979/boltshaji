import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, TrendingUp, Briefcase, FlaskConical,
  Bell, Settings, Terminal, Zap, ChevronRight
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/strategies', icon: TrendingUp, label: 'Strategies' },
  { to: '/portfolio', icon: Briefcase, label: 'Portfolio' },
  { to: '/backtest', icon: FlaskConical, label: 'Backtest' },
  { to: '/alerts', icon: Bell, label: 'Alerts' },
  { to: '/logs', icon: Terminal, label: 'Logs' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function Sidebar() {
  return (
    <aside className="flex flex-col w-16 lg:w-56 bg-surface-950 border-r border-surface-800 h-screen sticky top-0 shrink-0 transition-all duration-200">
      <div className="flex items-center gap-2.5 px-3 lg:px-4 py-4 border-b border-surface-800">
        <div className="flex items-center justify-center w-8 h-8 bg-brand-600 rounded-lg shrink-0">
          <Zap size={16} className="text-white" />
        </div>
        <div className="hidden lg:block">
          <p className="text-white font-bold text-sm leading-tight">AlgoTrade</p>
          <p className="text-surface-400 text-xs">India Pro</p>
        </div>
      </div>

      <nav className="flex-1 py-4 px-2 space-y-0.5">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-2.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group
              ${isActive
                ? 'bg-brand-600/20 text-brand-400 border border-brand-600/30'
                : 'text-surface-400 hover:text-white hover:bg-surface-800'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={18} className="shrink-0" />
                <span className="hidden lg:block flex-1">{label}</span>
                {isActive && <ChevronRight size={14} className="hidden lg:block shrink-0 text-brand-500" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="p-2 lg:p-3 border-t border-surface-800">
        <div className="hidden lg:flex items-center gap-2 px-2 py-2 rounded-lg bg-surface-900">
          <div className="w-2 h-2 bg-profit rounded-full animate-pulse-slow" />
          <span className="text-xs text-surface-400">Paper Trading</span>
        </div>
        <div className="flex lg:hidden justify-center py-1">
          <div className="w-2 h-2 bg-profit rounded-full animate-pulse-slow" />
        </div>
      </div>
    </aside>
  );
}
