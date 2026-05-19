export interface Database {
  public: {
    Tables: {
      user_preferences: {
        Row: {
          created_at: string;
          default_layout: string;
          default_symbol: string;
          default_timeframe: string;
          id: string;
          provider_mode: string;
          theme: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          default_layout?: string;
          default_symbol?: string;
          default_timeframe?: string;
          id?: string;
          provider_mode?: string;
          theme?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["user_preferences"]["Insert"]>;
        Relationships: [];
      };
      watchlists: {
        Row: {
          created_at: string;
          id: string;
          name: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          name?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["watchlists"]["Insert"]>;
        Relationships: [];
      };
      watchlist_items: {
        Row: {
          created_at: string;
          id: string;
          instrument_id: string;
          watchlist_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          instrument_id: string;
          watchlist_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["watchlist_items"]["Insert"]>;
        Relationships: [];
      };
      historical_candles: {
        Row: {
          close: number;
          created_at: string;
          high: number;
          id: string;
          low: number;
          open: number;
          provider: string;
          symbol: string;
          timeframe: string;
          time: string;
          volume: number;
        };
        Insert: {
          close: number;
          created_at?: string;
          high: number;
          id?: string;
          low: number;
          open: number;
          provider: string;
          symbol: string;
          timeframe: string;
          time: string;
          volume?: number;
        };
        Update: Partial<Database["public"]["Tables"]["historical_candles"]["Insert"]>;
        Relationships: [];
      };
      ai_analysis_history: {
        Row: {
          asset_class: string;
          confidence: number;
          created_at: string;
          generated_at: string;
          id: string;
          reasoning: string[];
          risk: string;
          signal: string;
          summary: string;
          symbol: string;
          timeframe: string;
          user_id: string | null;
        };
        Insert: {
          asset_class: string;
          confidence: number;
          created_at?: string;
          generated_at?: string;
          id?: string;
          reasoning: string[];
          risk: string;
          signal: string;
          summary: string;
          symbol: string;
          timeframe: string;
          user_id?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["ai_analysis_history"]["Insert"]>;
        Relationships: [];
      };
      alerts: {
        Row: {
          condition: string;
          created_at: string;
          id: string;
          instrument_id: string;
          is_active: boolean;
          note: string | null;
          target_price: number | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          condition: string;
          created_at?: string;
          id?: string;
          instrument_id: string;
          is_active?: boolean;
          note?: string | null;
          target_price?: number | null;
          updated_at?: string;
          user_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["alerts"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
