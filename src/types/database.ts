// ===========================================
// Supabase Database Types
// ===========================================
// Auto-generated types that match database schema

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          auth_id: string
          auth_provider: string
          email: string | null
          call_sign: string
          class: Database['public']['Enums']['user_class']
          tech_stack: string[]
          signal_status: Database['public']['Enums']['signal_status']
          location_city: string
          location_country: string
          location_timezone: string | null
          location_lat: number
          location_lng: number
          searchable_context: string | null
          bio_embedding: number[] | null
          last_active_at: string
          is_visible: boolean
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          auth_id: string
          auth_provider: string
          email?: string | null
          call_sign: string
          class: Database['public']['Enums']['user_class']
          tech_stack?: string[]
          signal_status?: Database['public']['Enums']['signal_status']
          location_city: string
          location_country: string
          location_timezone?: string | null
          location_lat: number
          location_lng: number
          searchable_context?: string | null
          bio_embedding?: number[] | null
          last_active_at?: string
          is_visible?: boolean
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          auth_id?: string
          auth_provider?: string
          email?: string | null
          call_sign?: string
          class?: Database['public']['Enums']['user_class']
          tech_stack?: string[]
          signal_status?: Database['public']['Enums']['signal_status']
          location_city?: string
          location_country?: string
          location_timezone?: string | null
          location_lat?: number
          location_lng?: number
          searchable_context?: string | null
          bio_embedding?: number[] | null
          last_active_at?: string
          is_visible?: boolean
        }
      }
      artifacts: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          user_id: string
          project_name: string
          status: Database['public']['Enums']['artifact_status']
          one_liner: string
          tech_tags: string[]
          source_url: string | null
          live_url: string | null
          snapshot_url: string | null
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          user_id: string
          project_name: string
          status: Database['public']['Enums']['artifact_status']
          one_liner: string
          tech_tags?: string[]
          source_url?: string | null
          live_url?: string | null
          snapshot_url?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          user_id?: string
          project_name?: string
          status?: Database['public']['Enums']['artifact_status']
          one_liner?: string
          tech_tags?: string[]
          source_url?: string | null
          live_url?: string | null
          snapshot_url?: string | null
        }
      }
      echoes: {
        Row: {
          id: string
          created_at: string
          sender_id: string
          receiver_id: string
          sender_city: string
        }
        Insert: {
          id?: string
          created_at?: string
          sender_id: string
          receiver_id: string
          sender_city: string
        }
        Update: {
          id?: string
          created_at?: string
          sender_id?: string
          receiver_id?: string
          sender_city?: string
        }
      }
      symbiotic_links: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          requester_id: string
          target_id: string
          status: Database['public']['Enums']['link_status']
          message: string | null
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          requester_id: string
          target_id: string
          status?: Database['public']['Enums']['link_status']
          message?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          requester_id?: string
          target_id?: string
          status?: Database['public']['Enums']['link_status']
          message?: string | null
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      search_users: {
        Args: {
          query_embedding: number[]
          filter_class?: Database['public']['Enums']['user_class'][] | null
          filter_signal?: Database['public']['Enums']['signal_status'][] | null
          filter_location?: string | null
          match_limit?: number
        }
        Returns: {
          id: string
          call_sign: string
          class: Database['public']['Enums']['user_class']
          tech_stack: string[]
          signal_status: Database['public']['Enums']['signal_status']
          location_city: string
          location_country: string
          location_lat: number
          location_lng: number
          similarity: number
        }[]
      }
      get_user_with_artifact: {
        Args: {
          user_id: string
        }
        Returns: Json
      }
      get_all_visible_users: {
        Args: Record<string, never>
        Returns: {
          id: string
          call_sign: string
          class: Database['public']['Enums']['user_class']
          tech_stack: string[]
          signal_status: Database['public']['Enums']['signal_status']
          location_city: string
          location_country: string
          location_lat: number
          location_lng: number
          last_active_at: string
          has_artifact: boolean
        }[]
      }
    }
    Enums: {
      user_class:
        | 'Backend Architect'
        | 'Frontend Engineer'
        | 'AI Researcher'
        | 'Data Scientist'
        | 'DevOps Engineer'
        | 'Mobile Developer'
        | 'Indie Hacker'
        | 'Product Designer'
        | 'Engineering Manager'
        | 'Student'
      signal_status: 'OPEN_PROTOCOL' | 'BETA_MODE' | 'UPLINK'
      artifact_status: 'LIVE' | 'BUILDING' | 'CONCEPT'
      link_status: 'PENDING' | 'ACCEPTED' | 'DECLINED'
    }
  }
}
