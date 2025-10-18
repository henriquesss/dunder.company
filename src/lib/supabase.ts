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

// Type definitions (must be defined before Database interface)
export type ApplicationStatus = 'submitted' | 'reviewed' | 'accepted' | 'rejected'
export type MessageRole = 'user' | 'system' | 'assistant'
export type EmailEventType = 'hire_email' | 'subordinate_registration' | 'token_depletion'
export type EmailStatus = 'sent' | 'failed' | 'pending'

// Form answers type (flexible JSONB structure)
export interface FormAnswers {
  [key: string]: string | number | boolean | string[] | FormAnswers | undefined
}

// Enhanced Database Types based on our schema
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
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          email: string
          tokens?: number
          subordinate?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          email?: string
          tokens?: number
          subordinate?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      applications: {
        Row: {
          id: string
          user_id: string
          job_title: string
          answers: FormAnswers | undefined // JSONB field for flexible form responses
          status: ApplicationStatus
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          job_title: string
          answers: FormAnswers | undefined
          status?: ApplicationStatus
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          job_title?: string
          answers?: FormAnswers | undefined
          status?: ApplicationStatus
          created_at?: string
          updated_at?: string
        }
      }
      messages: {
        Row: {
          id: string
          user_id: string
          application_id: string
          role: MessageRole
          content: string
          token_cost: number
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          application_id: string
          role: MessageRole
          content: string
          token_cost?: number
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          application_id?: string
          role?: MessageRole
          content?: string
          token_cost?: number
          created_at?: string
        }
      }
      email_events: {
        Row: {
          id: string
          user_id: string
          application_id: string | null
          event_type: 'hire_email' | 'subordinate_registration' | 'token_depletion'
          email_subject: string | null
          email_body: string | null
          sent_at: string
          status: 'sent' | 'failed' | 'pending'
        }
        Insert: {
          id?: string
          user_id: string
          application_id?: string | null
          event_type: 'hire_email' | 'subordinate_registration' | 'token_depletion'
          email_subject?: string | null
          email_body?: string | null
          sent_at?: string
          status?: 'sent' | 'failed' | 'pending'
        }
        Update: {
          id?: string
          user_id?: string
          application_id?: string | null
          event_type?: 'hire_email' | 'subordinate_registration' | 'token_depletion'
          email_subject?: string | null
          email_body?: string | null
          sent_at?: string
          status?: 'sent' | 'failed' | 'pending'
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

// Convenience types for common operations
export type User = Database['public']['Tables']['users']['Row']
export type UserInsert = Database['public']['Tables']['users']['Insert']
export type UserUpdate = Database['public']['Tables']['users']['Update']

export type Application = Database['public']['Tables']['applications']['Row']
export type ApplicationInsert = Database['public']['Tables']['applications']['Insert']
export type ApplicationUpdate = Database['public']['Tables']['applications']['Update']

export type Message = Database['public']['Tables']['messages']['Row']
export type MessageInsert = Database['public']['Tables']['messages']['Insert']
export type MessageUpdate = Database['public']['Tables']['messages']['Update']

export type EmailEvent = Database['public']['Tables']['email_events']['Row']
export type EmailEventInsert = Database['public']['Tables']['email_events']['Insert']
export type EmailEventUpdate = Database['public']['Tables']['email_events']['Update']

// Specific form answer types for different jobs
export interface SalesmanAnswers extends FormAnswers {
  experience_years?: number
  sales_techniques?: string[]
  biggest_sale?: string
  weakness?: string
  paper_relationship?: string
  chili_spill_survival?: boolean
  favorite_office_episode?: string
}

export interface FinancialAnalystAnswers extends FormAnswers {
  accounting_experience?: number
  excel_proficiency?: string
  financial_modeling?: boolean
  weakness?: string
  paper_relationship?: string
  chili_spill_survival?: boolean
  favorite_office_episode?: string
}

export interface CustomerSuccessAnswers extends FormAnswers {
  customer_service_experience?: number
  conflict_resolution?: string
  communication_style?: string
  weakness?: string
  paper_relationship?: string
  chili_spill_survival?: boolean
  favorite_office_episode?: string
}

export interface HRSpecialistAnswers extends FormAnswers {
  hr_experience?: number
  recruitment_process?: string
  employee_relations?: string
  weakness?: string
  paper_relationship?: string
  chili_spill_survival?: boolean
  favorite_office_episode?: string
}

export interface AssistantToRegionalManagerAnswers extends FormAnswers {
  administrative_experience?: number
  multitasking_ability?: string
  coffee_preference?: string
  weakness?: string
  paper_relationship?: string
  chili_spill_survival?: boolean
  favorite_office_episode?: string
}

// Union type for all possible form answers
export type JobApplicationAnswers = 
  | SalesmanAnswers 
  | FinancialAnalystAnswers 
  | CustomerSuccessAnswers 
  | HRSpecialistAnswers 
  | AssistantToRegionalManagerAnswers

// Job titles enum
export type JobTitle = 
  | 'Salesman'
  | 'Financial Analyst' 
  | 'Customer Success'
  | 'HR Specialist'
  | 'Assistant to the Regional Manager'

// API response types
export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  message?: string
  pagination?: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export interface PaginatedResponse<T = unknown> extends ApiResponse<T[]> {
  pagination?: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

// Chat message types
export interface ChatMessage {
  id: string
  role: MessageRole
  content: string
  token_cost: number
  created_at: string
}

export interface ChatSession {
  application_id: string
  messages: ChatMessage[]
  total_tokens_used: number
  user_tokens_remaining: number
}

// User session types (for NextAuth integration)
export interface UserSession {
  id: string
  name: string
  email: string
  tokens: number
  subordinate: boolean
}

// Database query result types
export type QueryResult<T> = {
  data: T | null
  error: unknown | null
  count?: number
}

// Supabase client types
export type SupabaseClient = typeof supabase
export type SupabaseAdminClient = typeof supabaseAdmin