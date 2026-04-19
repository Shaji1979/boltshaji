export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string;
          trading_mode: string;
          capital_deployed: number;
          max_daily_loss: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database['public']['Tables']['profiles']['Row']> & { id: string };
        Update: Partial<Database['public']['Tables']['profiles']['Row']>;
      };
      strategies: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          type: string;
          index_symbol: string;
          timeframe: string;
          is_active: boolean;
          is_paper: boolean;
          config: Record<string, unknown>;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['strategies']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['strategies']['Row']>;
      };
      signals: {
        Row: {
          id: string;
          user_id: string;
          strategy_id: string | null;
          strategy_name: string;
          index_symbol: string;
          signal_type: string;
          direction: string;
          entry_price: number;
          stop_loss: number;
          target: number;
          confidence: number;
          status: string;
          timeframe: string;
          metadata: Record<string, unknown>;
          created_at: string;
          expires_at: string | null;
        };
        Insert: Omit<Database['public']['Tables']['signals']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['signals']['Row']>;
      };
      trades: {
        Row: {
          id: string;
          user_id: string;
          strategy_id: string | null;
          signal_id: string | null;
          order_id: string;
          index_symbol: string;
          instrument: string;
          trade_type: string;
          direction: string;
          quantity: number;
          entry_price: number;
          exit_price: number | null;
          stop_loss: number;
          target: number;
          pnl: number;
          status: string;
          mode: string;
          entry_time: string;
          exit_time: string | null;
          metadata: Record<string, unknown>;
        };
        Insert: Omit<Database['public']['Tables']['trades']['Row'], 'id' | 'entry_time'>;
        Update: Partial<Database['public']['Tables']['trades']['Row']>;
      };
      positions: {
        Row: {
          id: string;
          user_id: string;
          trade_id: string | null;
          index_symbol: string;
          instrument: string;
          direction: string;
          quantity: number;
          avg_entry_price: number;
          current_price: number;
          unrealized_pnl: number;
          stop_loss: number;
          target: number;
          trailing_sl: number | null;
          mode: string;
          opened_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['positions']['Row'], 'id' | 'opened_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['positions']['Row']>;
      };
      backtest_results: {
        Row: {
          id: string;
          user_id: string;
          strategy_id: string | null;
          strategy_name: string;
          index_symbol: string;
          timeframe: string;
          start_date: string;
          end_date: string;
          initial_capital: number;
          final_capital: number;
          total_trades: number;
          winning_trades: number;
          losing_trades: number;
          win_rate: number;
          profit_factor: number;
          max_drawdown: number;
          sharpe_ratio: number;
          total_pnl: number;
          config: Record<string, unknown>;
          equity_curve: unknown[];
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['backtest_results']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['backtest_results']['Row']>;
      };
      alerts: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          severity: string;
          title: string;
          message: string;
          channel: string;
          is_read: boolean;
          metadata: Record<string, unknown>;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['alerts']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['alerts']['Row']>;
      };
      system_logs: {
        Row: {
          id: string;
          user_id: string | null;
          level: string;
          source: string;
          message: string;
          metadata: Record<string, unknown>;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['system_logs']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['system_logs']['Row']>;
      };
      risk_settings: {
        Row: {
          id: string;
          user_id: string;
          max_daily_loss_pct: number;
          max_position_size_pct: number;
          max_open_positions: number;
          trailing_sl_enabled: boolean;
          trailing_sl_pct: number;
          kill_switch_active: boolean;
          auto_square_off_time: string;
          risk_reward_ratio: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['risk_settings']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['risk_settings']['Row']>;
      };
    };
  };
}
