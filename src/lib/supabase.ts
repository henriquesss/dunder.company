import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// Client-side Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Server-side Supabase client with service role key
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
)

// Database types (will be generated later with Supabase CLI)
export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          name: string
          email: string
          tokens: number
          subordinate: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          email: string
          tokens?: number
          subordinate?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          email?: string
          tokens?: number
          subordinate?: boolean
          created_at?: string
        }
      }
      applications: {
        Row: {
          id: string
          user_id: string
          job_title: string
          answers: unknown
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          job_title: string
          answers: unknown
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          job_title?: string
          answers?: unknown
          created_at?: string
        }
      }
      messages: {
        Row: {
          id: string
          user_id: string
          application_id: string
          role: 'user' | 'system' | 'assistant'
          content: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          application_id: string
          role: 'user' | 'system' | 'assistant'
          content: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          application_id?: string
          role?: 'user' | 'system' | 'assistant'
          content?: string
          created_at?: string
        }
      }
    }
  }
}
