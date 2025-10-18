# Database Schema Design - Dunder Mifflin Careers Portal

## Overview
This document describes the PostgreSQL database schema for the Dunder Mifflin Careers Portal, designed to support user management, job applications, AI chat interactions, and automated email events.

## Table Structure

### 1. Users Table
**Purpose**: Store user account information with token management and subordinate status.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | Primary Key, Default: gen_random_uuid() | Unique user identifier |
| `name` | TEXT | NOT NULL | User's display name from Google OAuth |
| `email` | TEXT | UNIQUE, NOT NULL | User's email address (unique) |
| `tokens` | INTEGER | NOT NULL, Default: 100 | Remaining chat tokens |
| `subordinate` | BOOLEAN | NOT NULL, Default: false | Interest registration status |
| `created_at` | TIMESTAMPTZ | Default: now() | Account creation timestamp |
| `updated_at` | TIMESTAMPTZ | Default: now() | Last update timestamp |

**Indexes**: None (primary key automatically indexed)

### 2. Applications Table
**Purpose**: Store job application data submitted by users.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | Primary Key, Default: gen_random_uuid() | Unique application identifier |
| `user_id` | UUID | Foreign Key → users.id, CASCADE DELETE | Reference to user |
| `job_title` | TEXT | NOT NULL | Position applied for |
| `answers` | JSONB | NOT NULL | Form responses (flexible structure) |
| `status` | TEXT | NOT NULL, Default: 'submitted', CHECK | Application status |
| `created_at` | TIMESTAMPTZ | Default: now() | Application submission time |
| `updated_at` | TIMESTAMPTZ | Default: now() | Last update timestamp |

**Valid Status Values**: `submitted`, `reviewed`, `accepted`, `rejected`

**Indexes**: 
- `idx_applications_user_id` on `user_id`
- `idx_applications_status` on `status`

### 3. Messages Table
**Purpose**: Store chat messages between users and AI assistant (Michael Scott).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | Primary Key, Default: gen_random_uuid() | Unique message identifier |
| `user_id` | UUID | Foreign Key → users.id, CASCADE DELETE | Reference to user |
| `application_id` | UUID | Foreign Key → applications.id, CASCADE DELETE | Reference to application |
| `role` | TEXT | NOT NULL, CHECK | Message sender type |
| `content` | TEXT | NOT NULL | Message text content |
| `token_cost` | INTEGER | NOT NULL, Default: 1 | Tokens consumed by this message |
| `created_at` | TIMESTAMPTZ | Default: now() | Message timestamp |

**Valid Role Values**: `user`, `system`, `assistant`

**Indexes**:
- `idx_messages_user_id` on `user_id`
- `idx_messages_application_id` on `application_id`
- `idx_messages_created_at` on `created_at`

### 4. Email Events Table
**Purpose**: Track automated email events (hire emails, subordinate registrations).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | Primary Key, Default: gen_random_uuid() | Unique event identifier |
| `user_id` | UUID | Foreign Key → users.id, CASCADE DELETE | Reference to user |
| `application_id` | UUID | Foreign Key → applications.id, SET NULL | Reference to application (nullable) |
| `event_type` | TEXT | NOT NULL, CHECK | Type of email event |
| `email_subject` | TEXT | | Email subject line |
| `email_body` | TEXT | | Email body content |
| `sent_at` | TIMESTAMPTZ | Default: now() | Email send timestamp |
| `status` | TEXT | NOT NULL, Default: 'sent', CHECK | Email delivery status |

**Valid Event Types**: `hire_email`, `subordinate_registration`, `token_depletion`
**Valid Status Values**: `sent`, `failed`, `pending`

**Indexes**:
- `idx_email_events_user_id` on `user_id`
- `idx_email_events_type` on `event_type`

## Relationships

### Foreign Key Relationships
1. **Applications → Users**: Many-to-One
   - Each application belongs to one user
   - Deleting a user deletes all their applications

2. **Messages → Users**: Many-to-One
   - Each message belongs to one user
   - Deleting a user deletes all their messages

3. **Messages → Applications**: Many-to-One
   - Each message belongs to one application
   - Deleting an application deletes all related messages

4. **Email Events → Users**: Many-to-One
   - Each email event belongs to one user
   - Deleting a user deletes all their email events

5. **Email Events → Applications**: Many-to-One (Optional)
   - Email events can optionally reference an application
   - Deleting an application sets application_id to NULL

## Security Model

### Row Level Security (RLS)
All tables have RLS enabled with service role policies:

- **Service Role Access**: API routes use service role key for full access
- **No Client-Side Access**: Client never directly accesses database
- **Authentication**: Handled by NextAuth, not Supabase Auth

### Data Isolation
- Users can only access their own data through API routes
- API routes validate user authentication before database operations
- Service role key is server-side only, never exposed to client

## Performance Optimizations

### Indexes
- **Foreign Key Indexes**: All foreign keys are indexed for fast joins
- **Status Indexes**: Application and email event status fields indexed
- **Timestamp Indexes**: Message creation time indexed for chat history queries

### Triggers
- **Updated_at Triggers**: Automatically update `updated_at` timestamps on record changes

## Data Types and Constraints

### UUID Usage
- All primary keys use UUID for security and scalability
- Generated using `gen_random_uuid()` for better randomness

### JSONB Fields
- **Applications.answers**: Flexible form response storage
- Allows different question sets per job without schema changes

### Timestamps
- All timestamps use UTC timezone
- Automatic creation and update timestamps

### Check Constraints
- Enum-like constraints on status and role fields
- Prevents invalid data entry at database level

## Migration Strategy

### Clean Migration
The enhanced schema includes:
- `DROP TABLE IF EXISTS` statements for clean migration
- All constraints and indexes recreated
- Triggers and functions updated

### Backward Compatibility
- Maintains same core structure as original schema
- Adds new fields and optimizations
- Preserves existing data relationships

## Usage Patterns

### Common Queries
1. **User Applications**: `SELECT * FROM applications WHERE user_id = ?`
2. **Chat History**: `SELECT * FROM messages WHERE application_id = ? ORDER BY created_at`
3. **Token Management**: `UPDATE users SET tokens = tokens - ? WHERE id = ?`
4. **Email Tracking**: `SELECT * FROM email_events WHERE user_id = ? AND event_type = ?`

### API Integration
- All database operations go through Next.js API routes
- Service role key used for server-side operations
- TypeScript types generated from schema for type safety

## Next Steps
1. Run migration script in Supabase SQL Editor
2. Generate TypeScript types from schema
3. Implement API routes with proper error handling
4. Test all CRUD operations and security policies
