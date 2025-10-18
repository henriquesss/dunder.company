-- Dunder Mifflin Careers Portal - Database Schema Migration
-- This migration creates the core tables for the application

-- Users Table
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text unique not null,
  tokens integer not null default 100,
  subordinate boolean not null default false,
  created_at timestamp with time zone default timezone('utc', now())
);

-- Applications Table
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  job_title text not null,
  answers jsonb not null,
  created_at timestamp with time zone default timezone('utc', now())
);

-- Messages Table
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  application_id uuid references public.applications(id) on delete cascade,
  role text not null check (role in ('user', 'system', 'assistant')),
  content text not null,
  created_at timestamp with time zone default timezone('utc', now())
);

-- Create indexes for performance
create index if not exists idx_applications_user_id on public.applications(user_id);
create index if not exists idx_messages_user_id on public.messages(user_id);
create index if not exists idx_messages_application_id on public.messages(application_id);

-- Enable Row Level Security (RLS)
alter table public.users enable row level security;
alter table public.applications enable row level security;
alter table public.messages enable row level security;

-- RLS Policies for Users Table
create policy "Users can view their own data"
on public.users
for select
using (auth.uid() = id);

create policy "Users can update their own data"
on public.users
for update
using (auth.uid() = id);

create policy "Users can insert their own data"
on public.users
for insert
with check (auth.uid() = id);

-- RLS Policies for Applications Table
create policy "Users can manage their applications"
on public.applications
for all
using (user_id = auth.uid());

-- RLS Policies for Messages Table
create policy "Users can manage their messages"
on public.messages
for all
using (user_id = auth.uid());

-- Add comments for documentation
comment on table public.users is 'User accounts with token management and subordinate status';
comment on table public.applications is 'Job applications submitted by users';
comment on table public.messages is 'Chat messages between users and AI assistant';

comment on column public.users.tokens is 'Remaining tokens for chat interactions (starts at 100)';
comment on column public.users.subordinate is 'Whether user has registered interest after token depletion';
comment on column public.applications.answers is 'JSONB field storing form responses';
comment on column public.messages.role is 'Message sender: user, system, or assistant';
