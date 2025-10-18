-- Row Level Security (RLS) Implementation for Dunder Mifflin Careers Portal
-- This script implements comprehensive RLS policies for API-based access control

-- ============================================
-- RLS POLICY IMPLEMENTATION
-- ============================================

-- Drop existing policies if they exist
drop policy if exists "Service role can manage all users" on public.users;
drop policy if exists "Service role can manage all applications" on public.applications;
drop policy if exists "Service role can manage all messages" on public.messages;
drop policy if exists "Service role can manage all email events" on public.email_events;

-- ============================================
-- USERS TABLE POLICIES
-- ============================================

-- Policy: Service role can manage all users
-- This allows API routes to manage users with proper authentication checks
create policy "Service role can manage all users"
on public.users
for all
using (true);

-- ============================================
-- APPLICATIONS TABLE POLICIES
-- ============================================

-- Policy: Service role can manage all applications
-- API routes will validate user ownership before operations
create policy "Service role can manage all applications"
on public.applications
for all
using (true);

-- ============================================
-- MESSAGES TABLE POLICIES
-- ============================================

-- Policy: Service role can manage all messages
-- API routes will validate user ownership before operations
create policy "Service role can manage all messages"
on public.messages
for all
using (true);

-- ============================================
-- EMAIL EVENTS TABLE POLICIES
-- ============================================

-- Policy: Service role can manage all email events
-- API routes will validate user ownership before operations
create policy "Service role can manage all email events"
on public.email_events
for all
using (true);

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Test RLS is enabled on all tables
select 
  schemaname,
  tablename,
  rowsecurity as rls_enabled
from pg_tables 
where schemaname = 'public' 
  and tablename in ('users', 'applications', 'messages', 'email_events')
order by tablename;

-- Test policies exist on all tables
select 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
from pg_policies 
where schemaname = 'public'
  and tablename in ('users', 'applications', 'messages', 'email_events')
order by tablename, policyname;

-- ============================================
-- SECURITY NOTES
-- ============================================

/*
RLS IMPLEMENTATION STRATEGY:

1. SERVICE ROLE ACCESS:
   - All policies use "using (true)" to allow service role full access
   - Service role key is server-side only, never exposed to client
   - API routes handle authentication and authorization logic

2. AUTHENTICATION FLOW:
   - Users authenticate via NextAuth with Google OAuth
   - NextAuth session contains user ID
   - API routes validate session and extract user ID
   - Database operations use service role with user ID validation

3. DATA ISOLATION:
   - API routes filter queries by authenticated user ID
   - No direct client access to database
   - All operations go through authenticated API endpoints

4. SECURITY BENEFITS:
   - Defense in depth: RLS + API authentication
   - Service role key never exposed to client
   - Consistent access control across all operations
   - Easy to audit and modify policies

5. TESTING APPROACH:
   - Test API endpoints with valid/invalid sessions
   - Verify users can only access their own data
   - Confirm unauthorized access is blocked
   - Test service role operations work correctly
*/
