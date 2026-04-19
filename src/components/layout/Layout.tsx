import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { useMarketData } from '../../hooks/useMarketData';

export default function Layout() {
  const { quotes, isConnected, refresh } = useMarketData();

  const unreadAlerts = 3;

  return (
    <div className="flex h-screen bg-surface-950 text-white overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header quotes={quotes} isConnected={isConnected} unreadAlerts={unreadAlerts} onRefresh={refresh} />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
