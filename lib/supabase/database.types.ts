export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      destinations: {
        Row: {
          id: string;
          name: string;
          region: string | null;
          category: string | null;
          description: string | null;
          image_url: string | null;
          delegation: string | null;
          maps_link: string | null;
          created_at: string;
          is_verified: boolean | null;
          safety_score: number | null;
          avg_price_tnd: number | null;
          status: string | null;
          submitted_by: string | null;
          lat: number | null;
          lng: number | null;
          safety_note: string | null;
        };
        Insert: {
          id?: string;
          name: string;
          region?: string | null;
          category?: string | null;
          description?: string | null;
          image_url?: string | null;
          delegation?: string | null;
          maps_link?: string | null;
          created_at?: string;
          is_verified?: boolean | null;
          safety_score?: number | null;
          avg_price_tnd?: number | null;
          status?: string | null;
          submitted_by?: string | null;
          lat?: number | null;
          lng?: number | null;
          safety_note?: string | null;
        };
        Update: {
          id?: string;
          name?: string;
          region?: string | null;
          category?: string | null;
          description?: string | null;
          image_url?: string | null;
          delegation?: string | null;
          maps_link?: string | null;
          created_at?: string;
          is_verified?: boolean | null;
          safety_score?: number | null;
          avg_price_tnd?: number | null;
          status?: string | null;
          submitted_by?: string | null;
          lat?: number | null;
          lng?: number | null;
          safety_note?: string | null;
        };
        Relationships: [];
      };
      favorites: {
        Row: {
          id: string;
          user_id: string;
          destination_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          destination_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          destination_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      place_images: {
        Row: {
          id: string;
          destination_id: string;
          url: string;
          display_order: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          destination_id: string;
          url: string;
          display_order?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          destination_id?: string;
          url?: string;
          display_order?: number | null;
          created_at?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          email: string;
          display_name: string | null;
          created_at: string;
          bio: string | null;
          location: string | null;
          avatar_url: string | null;
          role: string | null;
          is_banned: boolean | null;
        };
        Insert: {
          id: string;
          email: string;
          display_name?: string | null;
          created_at?: string;
          bio?: string | null;
          location?: string | null;
          avatar_url?: string | null;
          role?: string | null;
          is_banned?: boolean | null;
        };
        Update: {
          id?: string;
          email?: string;
          display_name?: string | null;
          created_at?: string;
          bio?: string | null;
          location?: string | null;
          avatar_url?: string | null;
          role?: string | null;
          is_banned?: boolean | null;
        };
        Relationships: [];
      };
      reports: {
        Row: {
          id: string;
          destination_id: string;
          user_id: string;
          type: string;
          note: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          destination_id: string;
          user_id: string;
          type: string;
          note?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          destination_id?: string;
          user_id?: string;
          type?: string;
          note?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      review_likes: {
        Row: {
          id: string;
          review_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          review_id: string;
          user_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          review_id?: string;
          user_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      reviews: {
        Row: {
          id: string;
          destination_id: string;
          user_id: string;
          rating: number;
          body: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          destination_id: string;
          user_id: string;
          rating: number;
          body?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          destination_id?: string;
          user_id?: string;
          rating?: number;
          body?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      // Public, non-sensitive projection of `profiles` (no email address).
      // Created in db/migrations/0002_row_level_security.sql.
      public_profiles: {
        Row: {
          id: string;
          display_name: string | null;
          avatar_url: string | null;
        };
        Relationships: [];
      };
    };
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
