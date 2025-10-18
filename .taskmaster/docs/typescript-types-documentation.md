# TypeScript Types Documentation - Dunder Mifflin Careers Portal

## Overview
This document describes the comprehensive TypeScript types generated from our Supabase database schema, providing type safety for all database operations and API interactions.

## Core Database Types

### Database Schema Types
All types are generated from the `Database` interface which mirrors our PostgreSQL schema:

```typescript
export type Database = {
  public: {
    Tables: {
      users: { Row: {...}, Insert: {...}, Update: {...} }
      applications: { Row: {...}, Insert: {...}, Update: {...} }
      messages: { Row: {...}, Insert: {...}, Update: {...} }
      email_events: { Row: {...}, Insert: {...}, Update: {...} }
    }
  }
}
```

## Table Types

### 1. Users Table Types

#### User (Row Type)
```typescript
export type User = {
  id: string                    // UUID primary key
  name: string                  // User's display name
  email: string                 // Unique email address
  tokens: number                // Remaining chat tokens
  subordinate: boolean          // Interest registration status
  created_at: string            // Creation timestamp
  updated_at: string            // Last update timestamp
}
```

#### UserInsert (Insert Type)
```typescript
export type UserInsert = {
  id?: string                  // Optional UUID (auto-generated)
  name: string                 // Required name
  email: string                // Required email
  tokens?: number              // Optional tokens (default: 100)
  subordinate?: boolean        // Optional subordinate (default: false)
  created_at?: string          // Optional timestamp (auto-generated)
  updated_at?: string          // Optional timestamp (auto-generated)
}
```

#### UserUpdate (Update Type)
```typescript
export type UserUpdate = {
  id?: string                  // Optional UUID
  name?: string                // Optional name
  email?: string               // Optional email
  tokens?: number              // Optional tokens
  subordinate?: boolean        // Optional subordinate
  created_at?: string          // Optional timestamp
  updated_at?: string          // Optional timestamp
}
```

### 2. Applications Table Types

#### Application (Row Type)
```typescript
export type Application = {
  id: string                    // UUID primary key
  user_id: string               // Foreign key to users
  job_title: string             // Position applied for
  answers: any                  // JSONB form responses
  status: ApplicationStatus    // Application status
  created_at: string            // Creation timestamp
  updated_at: string            // Last update timestamp
}
```

#### ApplicationInsert (Insert Type)
```typescript
export type ApplicationInsert = {
  id?: string                   // Optional UUID (auto-generated)
  user_id: string               // Required user reference
  job_title: string             // Required job title
  answers: any                  // Required form answers
  status?: ApplicationStatus    // Optional status (default: 'submitted')
  created_at?: string           // Optional timestamp (auto-generated)
  updated_at?: string           // Optional timestamp (auto-generated)
}
```

#### ApplicationUpdate (Update Type)
```typescript
export type ApplicationUpdate = {
  id?: string                   // Optional UUID
  user_id?: string              // Optional user reference
  job_title?: string            // Optional job title
  answers?: any                 // Optional form answers
  status?: ApplicationStatus    // Optional status
  created_at?: string           // Optional timestamp
  updated_at?: string           // Optional timestamp
}
```

### 3. Messages Table Types

#### Message (Row Type)
```typescript
export type Message = {
  id: string                    // UUID primary key
  user_id: string               // Foreign key to users
  application_id: string        // Foreign key to applications
  role: MessageRole             // Message sender type
  content: string               // Message text content
  token_cost: number            // Tokens consumed
  created_at: string            // Creation timestamp
}
```

#### MessageInsert (Insert Type)
```typescript
export type MessageInsert = {
  id?: string                   // Optional UUID (auto-generated)
  user_id: string               // Required user reference
  application_id: string        // Required application reference
  role: MessageRole             // Required message role
  content: string               // Required message content
  token_cost?: number           // Optional token cost (default: 1)
  created_at?: string           // Optional timestamp (auto-generated)
}
```

#### MessageUpdate (Update Type)
```typescript
export type MessageUpdate = {
  id?: string                   // Optional UUID
  user_id?: string              // Optional user reference
  application_id?: string       // Optional application reference
  role?: MessageRole            // Optional message role
  content?: string              // Optional message content
  token_cost?: number           // Optional token cost
  created_at?: string           // Optional timestamp
}
```

### 4. Email Events Table Types

#### EmailEvent (Row Type)
```typescript
export type EmailEvent = {
  id: string                    // UUID primary key
  user_id: string               // Foreign key to users
  application_id: string | null // Optional application reference
  event_type: EmailEventType    // Type of email event
  email_subject: string | null  // Email subject line
  email_body: string | null     // Email body content
  sent_at: string               // Send timestamp
  status: EmailStatus           // Delivery status
}
```

#### EmailEventInsert (Insert Type)
```typescript
export type EmailEventInsert = {
  id?: string                   // Optional UUID (auto-generated)
  user_id: string               // Required user reference
  application_id?: string | null // Optional application reference
  event_type: EmailEventType    // Required event type
  email_subject?: string | null // Optional email subject
  email_body?: string | null    // Optional email body
  sent_at?: string              // Optional timestamp (auto-generated)
  status?: EmailStatus          // Optional status (default: 'sent')
}
```

#### EmailEventUpdate (Update Type)
```typescript
export type EmailEventUpdate = {
  id?: string                   // Optional UUID
  user_id?: string              // Optional user reference
  application_id?: string | null // Optional application reference
  event_type?: EmailEventType   // Optional event type
  email_subject?: string | null // Optional email subject
  email_body?: string | null    // Optional email body
  sent_at?: string              // Optional timestamp
  status?: EmailStatus          // Optional status
}
```

## Enum Types

### Application Status
```typescript
export type ApplicationStatus = 
  | 'submitted'    // Initial status
  | 'reviewed'     // Under review
  | 'accepted'     // Application accepted
  | 'rejected'     // Application rejected
```

### Message Role
```typescript
export type MessageRole = 
  | 'user'         // User message
  | 'system'       // System message
  | 'assistant'    // AI assistant (Michael Scott)
```

### Email Event Type
```typescript
export type EmailEventType = 
  | 'hire_email'              // Congratulations email
  | 'subordinate_registration' // Interest registration email
  | 'token_depletion'         // Token depletion notification
```

### Email Status
```typescript
export type EmailStatus = 
  | 'sent'         // Email sent successfully
  | 'failed'       // Email failed to send
  | 'pending'       // Email queued for sending
```

### Job Titles
```typescript
export type JobTitle = 
  | 'Salesman'
  | 'Financial Analyst'
  | 'Customer Success'
  | 'HR Specialist'
  | 'Assistant to the Regional Manager'
```

## Form Answer Types

### Base Form Answers Interface
```typescript
export interface FormAnswers {
  [key: string]: string | number | boolean | string[] | FormAnswers
}
```

### Job-Specific Form Types

#### Salesman Answers
```typescript
export interface SalesmanAnswers extends FormAnswers {
  experience_years?: number
  sales_techniques?: string[]
  biggest_sale?: string
  weakness?: string
  paper_relationship?: string
  chili_spill_survival?: boolean
  favorite_office_episode?: string
}
```

#### Financial Analyst Answers
```typescript
export interface FinancialAnalystAnswers extends FormAnswers {
  accounting_experience?: number
  excel_proficiency?: string
  financial_modeling?: boolean
  weakness?: string
  paper_relationship?: string
  chili_spill_survival?: boolean
  favorite_office_episode?: string
}
```

#### Customer Success Answers
```typescript
export interface CustomerSuccessAnswers extends FormAnswers {
  customer_service_experience?: number
  conflict_resolution?: string
  communication_style?: string
  weakness?: string
  paper_relationship?: string
  chili_spill_survival?: boolean
  favorite_office_episode?: string
}
```

#### HR Specialist Answers
```typescript
export interface HRSpecialistAnswers extends FormAnswers {
  hr_experience?: number
  recruitment_process?: string
  employee_relations?: string
  weakness?: string
  paper_relationship?: string
  chili_spill_survival?: boolean
  favorite_office_episode?: string
}
```

#### Assistant to Regional Manager Answers
```typescript
export interface AssistantToRegionalManagerAnswers extends FormAnswers {
  administrative_experience?: number
  multitasking_ability?: string
  coffee_preference?: string
  weakness?: string
  paper_relationship?: string
  chili_spill_survival?: boolean
  favorite_office_episode?: string
}
```

### Union Type for All Form Answers
```typescript
export type JobApplicationAnswers = 
  | SalesmanAnswers 
  | FinancialAnalystAnswers 
  | CustomerSuccessAnswers 
  | HRSpecialistAnswers 
  | AssistantToRegionalManagerAnswers
```

## API Response Types

### Generic API Response
```typescript
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}
```

### Paginated Response
```typescript
export interface PaginatedResponse<T = any> extends ApiResponse<T[]> {
  pagination?: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}
```

## Chat Types

### Chat Message
```typescript
export interface ChatMessage {
  id: string
  role: MessageRole
  content: string
  token_cost: number
  created_at: string
}
```

### Chat Session
```typescript
export interface ChatSession {
  application_id: string
  messages: ChatMessage[]
  total_tokens_used: number
  user_tokens_remaining: number
}
```

## User Session Types

### User Session (NextAuth Integration)
```typescript
export interface UserSession {
  id: string
  name: string
  email: string
  tokens: number
  subordinate: boolean
}
```

## Database Query Types

### Query Result
```typescript
export type QueryResult<T> = {
  data: T | null
  error: any | null
  count?: number
}
```

## Supabase Client Types

### Client Types
```typescript
export type SupabaseClient = typeof supabase
export type SupabaseAdminClient = typeof supabaseAdmin
```

## Usage Examples

### Type-Safe Database Operations
```typescript
// Insert a new user
const newUser: UserInsert = {
  name: 'John Doe',
  email: 'john@example.com',
  tokens: 100,
  subordinate: false
}

const { data, error } = await supabaseAdmin
  .from('users')
  .insert(newUser)
  .select()
  .single()

// Type-safe result
if (data) {
  const user: User = data
  console.log(`Created user: ${user.name}`)
}
```

### Type-Safe API Responses
```typescript
// API route response
export async function GET(): Promise<ApiResponse<User[]>> {
  try {
    const { data, error } = await supabaseAdmin
      .from('users')
      .select('*')

    if (error) {
      return {
        success: false,
        error: error.message
      }
    }

    return {
      success: true,
      data: data || []
    }
  } catch (error) {
    return {
      success: false,
      error: 'Internal server error'
    }
  }
}
```

### Type-Safe Form Handling
```typescript
// Handle job application form
function handleApplicationForm(
  jobTitle: JobTitle,
  answers: JobApplicationAnswers
): ApplicationInsert {
  return {
    user_id: 'user-uuid',
    job_title: jobTitle,
    answers: answers,
    status: 'submitted'
  }
}

// Type-safe form validation
function validateSalesmanAnswers(answers: any): answers is SalesmanAnswers {
  return typeof answers.experience_years === 'number' &&
         Array.isArray(answers.sales_techniques) &&
         typeof answers.weakness === 'string'
}
```

## Benefits

### 1. Type Safety
- Compile-time error checking
- IntelliSense support in IDEs
- Prevents runtime type errors

### 2. Developer Experience
- Auto-completion for database fields
- Clear interface definitions
- Easy refactoring support

### 3. API Consistency
- Standardized response formats
- Consistent error handling
- Type-safe request/response handling

### 4. Database Integrity
- Enforced field constraints
- Proper foreign key relationships
- Consistent data types

## Next Steps

After TypeScript types implementation:
1. ✅ Comprehensive type definitions created
2. ✅ Type safety for all database operations
3. ✅ API response type standardization
4. 🔄 Ready for API route integration (Subtask 2.4)
