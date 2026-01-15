import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          name: string | null;
          role: 'CLIENT' | 'PRODUCER' | 'ADMIN';
          cpf: string | null;
          phone: string | null;
          pix_key: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
      };
      albums: {
        Row: {
          id: string;
          producer_id: string;
          title: string;
          description: string | null;
          event_date: string;
          default_price: number;
          tags: string[];
          cover_photo_url: string | null;
          created_at: string;
          updated_at: string;
        };
      };
      photos: {
        Row: {
          id: string;
          album_id: string;
          title: string | null;
          url: string;
          storage_path: string | null;
          price: number;
          is_cover: boolean;
          created_at: string;
        };
      };
      orders: {
        Row: {
          id: string;
          user_id: string;
          total: number;
          status: 'PENDING' | 'PAID' | 'CANCELLED';
          payment_proof: string | null;
          created_at: string;
          updated_at: string;
        };
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          photo_id: string;
          album_id: string;
          title: string;
          price: number;
          url: string;
          created_at: string;
        };
      };
    };
  };
}
