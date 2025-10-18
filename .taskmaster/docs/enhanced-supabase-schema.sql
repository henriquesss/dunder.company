-- Dunder Mifflin Careers Portal - Enhanced Database Schema Migration
-- This migration creates the core tables for the application with NextAuth integration

-- Drop existing tables if they exist (for clean migration)
drop table if exists public.messages cascade;
drop table if exists public.applications cascade;
drop table if exists public.users cascade;

-- Users Table (custom user management, not Supabase auth)
create table public.users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text unique not null,
  tokens integer not null default 100,
  subordinate boolean not null default false,
  created_at timestamp with time zone default timezone('utc', now()),
  updated_at timestamp with time zone default timezone('utc', now())
);

-- Applications Table
create table public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  job_title text not null,
  answers jsonb not null,
  status text not null default 'submitted' check (status in ('submitted', 'reviewed', 'accepted', 'rejected')),
  created_at timestamp with time zone default timezone('utc', now()),
  updated_at timestamp with time zone default timezone('utc', now())
);

-- Messages Table
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  application_id uuid references public.applications(id) on delete cascade,
  role text not null check (role in ('user', 'system', 'assistant')),
  content text not null,
  token_cost integer not null default 1,
  created_at timestamp with time zone default timezone('utc', now())
);

-- Email Events Table (for tracking automated emails)
create table public.email_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  application_id uuid references public.applications(id) on delete set null,
  event_type text not null check (event_type in ('hire_email', 'subordinate_registration', 'token_depletion')),
  email_subject text,
  email_body text,
  sent_at timestamp with time zone default timezone('utc', now()),
  status text not null default 'sent' check (status in ('sent', 'failed', 'pending'))
);

-- Create indexes for performance
create index idx_applications_user_id on public.applications(user_id);
create index idx_applications_status on public.applications(status);
create index idx_messages_user_id on public.messages(user_id);
create index idx_messages_application_id on public.messages(application_id);
create index idx_messages_created_at on public.messages(created_at);
create index idx_email_events_user_id on public.email_events(user_id);
create index idx_email_events_type on public.email_events(event_type);

-- Enable Row Level Security (RLS) - Note: Using service role for API routes
alter table public.users enable row level security;
alter table public.applications enable row level security;
alter table public.messages enable row level security;
alter table public.email_events enable row level security;

-- RLS Policies for Users Table (API-based access control)
create policy "Service role can manage all users"
on public.users
for all
using (true);

-- RLS Policies for Applications Table
create policy "Service role can manage all applications"
on public.applications
for all
using (true);

-- RLS Policies for Messages Table
create policy "Service role can manage all messages"
on public.messages
for all
using (true);

-- RLS Policies for Email Events Table
create policy "Service role can manage all email events"
on public.email_events
for all
using (true);

-- Add comments for documentation
comment on table public.users is 'User accounts with token management and subordinate status';
comment on table public.applications is 'Job applications submitted by users';
comment on table public.messages is 'Chat messages between users and AI assistant';
comment on table public.email_events is 'Tracking automated email events';

comment on column public.users.tokens is 'Remaining tokens for chat interactions (starts at 100)';
comment on column public.users.subordinate is 'Whether user has registered interest after token depletion';
comment on column public.applications.answers is 'JSONB field storing form responses';
comment on column public.applications.status is 'Application status: submitted, reviewed, accepted, rejected';
comment on column public.messages.role is 'Message sender: user, system, or assistant';
comment on column public.messages.token_cost is 'Number of tokens consumed by this message';
comment on column public.email_events.event_type is 'Type of email event: hire_email, subordinate_registration, token_depletion';

-- Create updated_at trigger function
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$ language plpgsql;

-- Add updated_at triggers
create trigger update_users_updated_at before update on public.users
  for each row execute function update_updated_at_column();

create trigger update_applications_updated_at before update on public.applications
  for each row execute function update_updated_at_column();
