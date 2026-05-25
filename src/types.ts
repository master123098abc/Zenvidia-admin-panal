export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      creators: {
        Row: {
          id: string;
          ig_handle: string;
          follower_count: number;
          niche?: string | null;
          primary_niche?: string | null;
          secondary_niche?: string | null;
          primary_language?: string | null;
          secondary_language?: string | null;
          status: 'pending' | 'active' | 'rejected' | 'banned';
          created_at: string;
          reel_url_1?: string | null;
          reel_url_2?: string | null;
          reel_url_3?: string | null;
          reel_url_4?: string | null;
          reel_url_5?: string | null;
          reel_url_6?: string | null;
          reel_url_7?: string | null;
          reel_url_8?: string | null;
          reel_url_9?: string | null;
          reel_url_10?: string | null;
        };
        Insert: {
          id?: string;
          ig_handle: string;
          follower_count: number;
          niche?: string | null;
          primary_niche?: string | null;
          secondary_niche?: string | null;
          primary_language?: string | null;
          secondary_language?: string | null;
          status?: 'pending' | 'active' | 'rejected' | 'banned';
          created_at?: string;
          reel_url_1?: string | null;
          reel_url_2?: string | null;
          reel_url_3?: string | null;
          reel_url_4?: string | null;
          reel_url_5?: string | null;
          reel_url_6?: string | null;
          reel_url_7?: string | null;
          reel_url_8?: string | null;
          reel_url_9?: string | null;
          reel_url_10?: string | null;
        };
        Update: {
          id?: string;
          ig_handle?: string;
          follower_count?: number;
          niche?: string | null;
          primary_niche?: string | null;
          secondary_niche?: string | null;
          primary_language?: string | null;
          secondary_language?: string | null;
          status?: 'pending' | 'active' | 'rejected' | 'banned';
          created_at?: string;
          reel_url_1?: string | null;
          reel_url_2?: string | null;
          reel_url_3?: string | null;
          reel_url_4?: string | null;
          reel_url_5?: string | null;
          reel_url_6?: string | null;
          reel_url_7?: string | null;
          reel_url_8?: string | null;
          reel_url_9?: string | null;
          reel_url_10?: string | null;
        };
      };
      brands: {
        Row: {
          id: string;
          business_name: string;
          business_type?: string | null;
          city?: string | null;
          phone?: string | null;
          budget?: string | null;
          status: 'pending' | 'active' | 'rejected' | 'banned';
          created_at: string;
        };
        Insert: {
          id?: string;
          business_name: string;
          business_type?: string | null;
          city?: string | null;
          phone?: string | null;
          budget?: string | null;
          status?: 'pending' | 'active' | 'rejected' | 'banned';
          created_at?: string;
        };
        Update: {
          id?: string;
          business_name?: string;
          business_type?: string | null;
          city?: string | null;
          phone?: string | null;
          budget?: string | null;
          status?: 'pending' | 'active' | 'rejected' | 'banned';
          created_at?: string;
        };
      };
    };
  };
}

export type Creator = Database['public']['Tables']['creators']['Row'];
export type Brand = Database['public']['Tables']['brands']['Row'];
