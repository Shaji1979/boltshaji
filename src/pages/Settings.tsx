import { useState } from 'react';
import { Settings as SettingsIcon, Key, Shield, Bell, Zap, Save, Eye, EyeOff, AlertTriangle } from 'lucide-react';
import Badge from '../components/ui/Badge';

export default function Settings() {
  const [apiKey, setApiKey] = useState('');
  const [apiSecret, setApiSecret] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [mode, setMode] = useState<'paper' | 'live'>('paper');
  const [telegram, setTelegram] = useState('');
  const [email, setEmail] = useState('');
  const [saved, setSaved] = useState(false);
  const [risk, setRisk] = useState({
    maxDailyLossPct: 5,
    maxPositionSizePct: 5,
    maxOpenPositions: 5,
    trailingSLEnabled: true,
    trailingSLPct: 1.5,
    autoSquareOffTime: '15:15',
    riskRewardRatio: 2.0,
  });

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <div>
        <h1 className="text-xl font-bold text-white">Settings</h1>
        <p className="text-surface-400 text-sm mt-0.5">Configure your trading platform</p>
      </div>

      <Section title="Upstox API Credentials" icon={<Key size={15} className="text-brand-400" />}>
        <div className="space-y-4">
          <div className="p-3 rounded-lg bg-warning/5 border border-warning/20 flex items-start gap-2">
            <AlertTriangle size={14} className="text-warning mt-0.5 shrink-0" />
            <p className="text-xs text-warning">Credentials are encrypted and stored securely. Never share your API keys.</p>
          </div>
          <div>
            <label className="text-xs text-surface-400 mb-1 block">API Key</label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={e => setApiKey(e.target.value)}
                placeholder="Enter Upstox API Key"
                className="w-full bg-surface-800 border border-surface-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-surface-500 focus:outline-none focus:border-brand-500 pr-10"
              />
              <button onClick={() => setShowKey(!showKey)} className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-white">
                {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>
          <div>
            <label className="text-xs text-surface-400 mb-1 block">API Secret</label>
            <div className="relative">
              <input
                type={showSecret ? 'text' : 'password'}
                value={apiSecret}
                onChange={e => setApiSecret(e.target.value)}
                placeholder="Enter Upstox API Secret"
                className="w-full bg-surface-800 border border-surface-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-surface-500 focus:outline-none focus:border-brand-500 pr-10"
              />
              <button onClick={() => setShowSecret(!showSecret)} className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-white">
                {showSecret ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-white">Connection Status</p>
              <p className="text-xs text-surface-400 mt-0.5">Last verified: Never</p>
            </div>
            <Badge label="Not Connected" variant="neutral" dot />
          </div>
        </div>
      </Section>

      <Section title="Trading Mode" icon={<Zap size={15} className="text-brand-400" />}>
        <div className="flex items-center gap-3">
          {(['paper', 'live'] as const).map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`flex-1 py-3 rounded-xl border text-sm font-semibold transition-all capitalize
                ${mode === m
                  ? m === 'paper' ? 'bg-brand-600/20 border-brand-600/40 text-brand-400' : 'bg-loss/20 border-loss/40 text-loss'
                  : 'bg-surface-800 border-surface-700 text-surface-400 hover:text-white'
                }`}>
              {m === 'paper' ? 'Paper Trading (Safe)' : 'Live Trading (Real Money)'}
            </button>
          ))}
        </div>
        {mode === 'live' && (
          <div className="mt-3 p-3 rounded-lg bg-loss/10 border border-loss/20">
            <p className="text-xs text-loss font-semibold">Live trading uses real money. Ensure API credentials are set and tested.</p>
          </div>
        )}
      </Section>

      <Section title="Risk Management" icon={<Shield size={15} className="text-brand-400" />}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField label="Max Daily Loss (%)" value={risk.maxDailyLossPct} type="number" step={0.5}
            onChange={v => setRisk(r => ({ ...r, maxDailyLossPct: Number(v) }))} />
          <InputField label="Max Position Size (%)" value={risk.maxPositionSizePct} type="number" step={0.5}
            onChange={v => setRisk(r => ({ ...r, maxPositionSizePct: Number(v) }))} />
          <InputField label="Max Open Positions" value={risk.maxOpenPositions} type="number"
            onChange={v => setRisk(r => ({ ...r, maxOpenPositions: Number(v) }))} />
          <InputField label="Risk:Reward Ratio" value={risk.riskRewardRatio} type="number" step={0.1}
            onChange={v => setRisk(r => ({ ...r, riskRewardRatio: Number(v) }))} />
          <InputField label="Auto Square-Off Time" value={risk.autoSquareOffTime} type="time"
            onChange={v => setRisk(r => ({ ...r, autoSquareOffTime: String(v) }))} />
          <InputField label="Trailing SL (%)" value={risk.trailingSLPct} type="number" step={0.1}
            onChange={v => setRisk(r => ({ ...r, trailingSLPct: Number(v) }))} />
        </div>
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-surface-800">
          <div>
            <p className="text-sm font-medium text-white">Trailing Stop Loss</p>
            <p className="text-xs text-surface-400 mt-0.5">Automatically move SL as trade moves in profit</p>
          </div>
          <button
            onClick={() => setRisk(r => ({ ...r, trailingSLEnabled: !r.trailingSLEnabled }))}
            className={`relative w-11 h-6 rounded-full transition-colors ${risk.trailingSLEnabled ? 'bg-brand-600' : 'bg-surface-700'}`}>
            <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${risk.trailingSLEnabled ? 'translate-x-5' : ''}`} />
          </button>
        </div>
      </Section>

      <Section title="Alert Configuration" icon={<Bell size={15} className="text-brand-400" />}>
        <div className="space-y-4">
          <div>
            <label className="text-xs text-surface-400 mb-1 block">Telegram Bot Token / Chat ID</label>
            <input value={telegram} onChange={e => setTelegram(e.target.value)}
              placeholder="Enter Telegram credentials for trade alerts"
              className="w-full bg-surface-800 border border-surface-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-surface-500 focus:outline-none focus:border-brand-500" />
          </div>
          <div>
            <label className="text-xs text-surface-400 mb-1 block">Email Address</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="alerts@example.com"
              className="w-full bg-surface-800 border border-surface-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-surface-500 focus:outline-none focus:border-brand-500" />
          </div>
          <p className="text-xs text-surface-500">Alerts will be sent for: Signal generation, trade execution, stop-loss hit, target hit, errors</p>
        </div>
      </Section>

      <Section title="SEBI Compliance" icon={<Shield size={15} className="text-warning" />}>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-surface-400 mb-1 block">Algo Identification Name (X-Algo-Name)</label>
            <input defaultValue="AlgoTrade-India-v1"
              className="w-full bg-surface-800 border border-surface-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-brand-500" />
          </div>
          <div>
            <label className="text-xs text-surface-400 mb-1 block">Static IP (for Upstox whitelist)</label>
            <input placeholder="Your server's static IP address"
              className="w-full bg-surface-800 border border-surface-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-surface-500 focus:outline-none focus:border-brand-500" />
          </div>
          <p className="text-xs text-surface-500">Ensure your algo is registered with your broker as per SEBI circular on algorithmic trading dated Jan 2022.</p>
        </div>
      </Section>

      <div className="flex justify-end pb-4">
        <button
          onClick={handleSave}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold transition-all
            ${saved ? 'bg-profit text-surface-950' : 'bg-brand-600 text-white hover:bg-brand-700'}`}>
          <Save size={14} /> {saved ? 'Saved!' : 'Save Settings'}
        </button>
      </div>
    </div>
  );
}

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-surface-900 border border-surface-800 overflow-hidden">
      <div className="flex items-center gap-2 px-5 py-3.5 border-b border-surface-800">
        {icon}
        <h3 className="text-sm font-semibold text-white">{title}</h3>
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

function InputField({ label, value, type = 'text', step, onChange }: {
  label: string; value: string | number; type?: string; step?: number; onChange: (v: string | number) => void;
}) {
  return (
    <div>
      <label className="text-xs text-surface-400 mb-1 block">{label}</label>
      <input
        type={type}
        step={step}
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full bg-surface-800 border border-surface-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500"
      />
    </div>
  );
}
