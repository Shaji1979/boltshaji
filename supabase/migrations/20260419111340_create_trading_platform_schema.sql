/*
  # AlgoTrade India - Full Trading Platform Schema

  1. New Tables
    - `profiles` - Extended user profiles with trading preferences
    - `strategies` - Strategy configurations (EMA, RSI, MACD, etc.)
    - `signals` - Generated buy/sell signals from strategies
    - `trades` - All executed/simulated trades
    - `positions` - Current open positions
    - `backtest_results` - Backtesting run results
    - `backtest_trades` - Individual trades within a backtest
    - `risk_settings` - Per-user risk management configuration
    - `api_credentials` - Encrypted API keys for Upstox
    - `alerts` - Alert history (Telegram/Email)
    - `system_logs` - Debug and system logs

  2. Security
    - RLS enabled on all tables
    - Policies scoped to authenticated users only
    - api_credentials uses strict ownership check

  3. Notes
    - All monetary values stored in INR (paise not used; full rupees with decimals)
    - Indices: NIFTY, BANKNIFTY, SENSEX
    - Trade modes: paper, live
*/

-- Profiles
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT '',
  trading_mode text NOT NULL DEFAULT 'paper',
  capital_deployed numeric(15,2) NOT NULL DEFAULT 100000,
  max_daily_loss numeric(15,2) NOT NULL DEFAULT 5000,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- API Credentials
CREATE TABLE IF NOT EXISTS api_credentials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  provider text NOT NULL DEFAULT 'upstox',
  api_key_encrypted text NOT NULL DEFAULT '',
  api_secret_encrypted text NOT NULL DEFAULT '',
  access_token text DEFAULT '',
  token_expires_at timestamptz,
  is_active boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE api_credentials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own credentials"
  ON api_credentials FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own credentials"
  ON api_credentials FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own credentials"
  ON api_credentials FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own credentials"
  ON api_credentials FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Risk Settings
CREATE TABLE IF NOT EXISTS risk_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  max_daily_loss_pct numeric(5,2) NOT NULL DEFAULT 2.0,
  max_position_size_pct numeric(5,2) NOT NULL DEFAULT 5.0,
  max_open_positions int NOT NULL DEFAULT 5,
  trailing_sl_enabled boolean NOT NULL DEFAULT true,
  trailing_sl_pct numeric(5,2) NOT NULL DEFAULT 1.5,
  kill_switch_active boolean NOT NULL DEFAULT false,
  auto_square_off_time text NOT NULL DEFAULT '15:15',
  risk_reward_ratio numeric(4,2) NOT NULL DEFAULT 2.0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE risk_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own risk settings"
  ON risk_settings FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own risk settings"
  ON risk_settings FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own risk settings"
  ON risk_settings FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Strategies
CREATE TABLE IF NOT EXISTS strategies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  type text NOT NULL,
  index_symbol text NOT NULL DEFAULT 'NIFTY',
  timeframe text NOT NULL DEFAULT '5m',
  is_active boolean NOT NULL DEFAULT false,
  is_paper boolean NOT NULL DEFAULT true,
  config jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_strategies_user_id ON strategies(user_id);
CREATE INDEX IF NOT EXISTS idx_strategies_active ON strategies(is_active);

ALTER TABLE strategies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own strategies"
  ON strategies FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own strategies"
  ON strategies FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own strategies"
  ON strategies FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own strategies"
  ON strategies FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Signals
CREATE TABLE IF NOT EXISTS signals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  strategy_id uuid REFERENCES strategies(id) ON DELETE SET NULL,
  strategy_name text NOT NULL,
  index_symbol text NOT NULL,
  signal_type text NOT NULL,
  direction text NOT NULL,
  entry_price numeric(15,2) NOT NULL,
  stop_loss numeric(15,2) NOT NULL,
  target numeric(15,2) NOT NULL,
  confidence numeric(5,2) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'active',
  timeframe text NOT NULL DEFAULT '5m',
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_signals_user_id ON signals(user_id);
CREATE INDEX IF NOT EXISTS idx_signals_created_at ON signals(created_at DESC);

ALTER TABLE signals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own signals"
  ON signals FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own signals"
  ON signals FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own signals"
  ON signals FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Trades
CREATE TABLE IF NOT EXISTS trades (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  strategy_id uuid REFERENCES strategies(id) ON DELETE SET NULL,
  signal_id uuid REFERENCES signals(id) ON DELETE SET NULL,
  order_id text DEFAULT '',
  index_symbol text NOT NULL,
  instrument text NOT NULL,
  trade_type text NOT NULL,
  direction text NOT NULL,
  quantity int NOT NULL DEFAULT 1,
  entry_price numeric(15,2) NOT NULL,
  exit_price numeric(15,2),
  stop_loss numeric(15,2) NOT NULL,
  target numeric(15,2) NOT NULL,
  pnl numeric(15,2) DEFAULT 0,
  status text NOT NULL DEFAULT 'open',
  mode text NOT NULL DEFAULT 'paper',
  entry_time timestamptz NOT NULL DEFAULT now(),
  exit_time timestamptz,
  metadata jsonb DEFAULT '{}'
);

CREATE INDEX IF NOT EXISTS idx_trades_user_id ON trades(user_id);
CREATE INDEX IF NOT EXISTS idx_trades_status ON trades(status);
CREATE INDEX IF NOT EXISTS idx_trades_entry_time ON trades(entry_time DESC);

ALTER TABLE trades ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own trades"
  ON trades FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own trades"
  ON trades FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own trades"
  ON trades FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Positions
CREATE TABLE IF NOT EXISTS positions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  trade_id uuid REFERENCES trades(id) ON DELETE CASCADE,
  index_symbol text NOT NULL,
  instrument text NOT NULL,
  direction text NOT NULL,
  quantity int NOT NULL,
  avg_entry_price numeric(15,2) NOT NULL,
  current_price numeric(15,2) NOT NULL,
  unrealized_pnl numeric(15,2) NOT NULL DEFAULT 0,
  stop_loss numeric(15,2) NOT NULL,
  target numeric(15,2) NOT NULL,
  trailing_sl numeric(15,2),
  mode text NOT NULL DEFAULT 'paper',
  opened_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_positions_user_id ON positions(user_id);

ALTER TABLE positions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own positions"
  ON positions FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own positions"
  ON positions FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own positions"
  ON positions FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own positions"
  ON positions FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Backtest Results
CREATE TABLE IF NOT EXISTS backtest_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  strategy_id uuid REFERENCES strategies(id) ON DELETE SET NULL,
  strategy_name text NOT NULL,
  index_symbol text NOT NULL,
  timeframe text NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  initial_capital numeric(15,2) NOT NULL,
  final_capital numeric(15,2) NOT NULL,
  total_trades int NOT NULL DEFAULT 0,
  winning_trades int NOT NULL DEFAULT 0,
  losing_trades int NOT NULL DEFAULT 0,
  win_rate numeric(5,2) NOT NULL DEFAULT 0,
  profit_factor numeric(6,3) NOT NULL DEFAULT 0,
  max_drawdown numeric(5,2) NOT NULL DEFAULT 0,
  sharpe_ratio numeric(6,3) DEFAULT 0,
  total_pnl numeric(15,2) NOT NULL DEFAULT 0,
  config jsonb DEFAULT '{}',
  equity_curve jsonb DEFAULT '[]',
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_backtest_user_id ON backtest_results(user_id);

ALTER TABLE backtest_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own backtests"
  ON backtest_results FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own backtests"
  ON backtest_results FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own backtests"
  ON backtest_results FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Alerts
CREATE TABLE IF NOT EXISTS alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL,
  severity text NOT NULL DEFAULT 'info',
  title text NOT NULL,
  message text NOT NULL,
  channel text NOT NULL DEFAULT 'in_app',
  is_read boolean NOT NULL DEFAULT false,
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_alerts_user_id ON alerts(user_id);
CREATE INDEX IF NOT EXISTS idx_alerts_created_at ON alerts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_unread ON alerts(user_id, is_read);

ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own alerts"
  ON alerts FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own alerts"
  ON alerts FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own alerts"
  ON alerts FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- System Logs
CREATE TABLE IF NOT EXISTS system_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  level text NOT NULL DEFAULT 'info',
  source text NOT NULL DEFAULT 'system',
  message text NOT NULL,
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_logs_user_id ON system_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_logs_created_at ON system_logs(created_at DESC);

ALTER TABLE system_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own logs"
  ON system_logs FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own logs"
  ON system_logs FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
