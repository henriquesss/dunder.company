# Row Level Security (RLS) Implementation Guide

## Overview
This guide explains the Row Level Security implementation for the Dunder Mifflin Careers Portal, designed to work with NextAuth authentication and API-based access control.

## Security Architecture

### Authentication Flow
```
User → NextAuth (Google OAuth) → Next.js API Route → Supabase (Service Role)
```

### Key Principles
1. **No Direct Client Access**: Clients never directly access Supabase
2. **Service Role Only**: All database operations use service role key
3. **API-Level Authorization**: Authentication and authorization handled in API routes
4. **Defense in Depth**: RLS policies + API validation

## RLS Policy Implementation

### Policy Strategy
All tables use **service role policies** with `using (true)`:

```sql
-- Example policy for users table
create policy "Service role can manage all users"
on public.users
for all
using (true);
```

### Why Service Role Policies?
1. **NextAuth Integration**: We use NextAuth, not Supabase Auth
2. **API Control**: All access control happens in API routes
3. **Flexibility**: Easy to modify authorization logic
4. **Security**: Service role key never exposed to client

## Implementation Steps

### Step 1: Enable RLS on All Tables
```sql
alter table public.users enable row level security;
alter table public.applications enable row level security;
alter table public.messages enable row level security;
alter table public.email_events enable row level security;
```

### Step 2: Create Service Role Policies
Run the RLS policies script:
```bash
# In Supabase SQL Editor
-- Copy and paste contents of .taskmaster/docs/rls-policies.sql
```

### Step 3: Verify RLS Configuration
```sql
-- Check RLS is enabled
select 
  schemaname,
  tablename,
  rowsecurity as rls_enabled
from pg_tables 
where schemaname = 'public' 
  and tablename in ('users', 'applications', 'messages', 'email_events');

-- Check policies exist
select 
  schemaname,
  tablename,
  policyname,
  cmd,
  qual
from pg_policies 
where schemaname = 'public'
  and tablename in ('users', 'applications', 'messages', 'email_events');
```

## API Route Security Implementation

### Example: User Data Access
```typescript
// src/app/api/users/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // 1. Authenticate user
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // 2. Validate user can access this data
    if (session.user.id !== params.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // 3. Query with service role (RLS allows access)
    const { data, error } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('id', params.id)
      .single()

    if (error) {
      return NextResponse.json({ error: 'Database error' }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
```

### Example: User Applications
```typescript
// src/app/api/applications/route.ts
export async function GET(request: NextRequest) {
  try {
    // 1. Authenticate user
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // 2. Query user's applications (API validates ownership)
    const { data, error } = await supabaseAdmin
      .from('applications')
      .select('*')
      .eq('user_id', session.user.id) // API-level filtering
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ error: 'Database error' }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
```

## Testing RLS Implementation

### Test 1: Verify RLS is Enabled
```sql
-- Run in Supabase SQL Editor
select 
  schemaname,
  tablename,
  rowsecurity as rls_enabled
from pg_tables 
where schemaname = 'public' 
  and tablename in ('users', 'applications', 'messages', 'email_events');
```

**Expected Result**: All tables should show `rls_enabled = true`

### Test 2: Verify Policies Exist
```sql
-- Run in Supabase SQL Editor
select 
  tablename,
  policyname,
  cmd,
  qual
from pg_policies 
where schemaname = 'public'
  and tablename in ('users', 'applications', 'messages', 'email_events');
```

**Expected Result**: Each table should have one policy with `qual = 'true'`

### Test 3: Test Service Role Access
```typescript
// Test API route
// src/app/api/test-rls/route.ts
import { supabaseAdmin } from '@/lib/supabase'

export async function GET() {
  try {
    // Test service role can access all tables
    const [users, applications, messages, emailEvents] = await Promise.all([
      supabaseAdmin.from('users').select('count'),
      supabaseAdmin.from('applications').select('count'),
      supabaseAdmin.from('messages').select('count'),
      supabaseAdmin.from('email_events').select('count')
    ])

    return NextResponse.json({
      success: true,
      access: {
        users: users.error ? 'denied' : 'allowed',
        applications: applications.error ? 'denied' : 'allowed',
        messages: messages.error ? 'denied' : 'allowed',
        emailEvents: emailEvents.error ? 'denied' : 'allowed'
      }
    })
  } catch (error) {
    return NextResponse.json({ error: 'Test failed' }, { status: 500 })
  }
}
```

### Test 4: Test Unauthorized Access
```typescript
// Test without authentication
// Should return 401 Unauthorized
fetch('/api/users/some-user-id')
  .then(response => {
    if (response.status === 401) {
      console.log('✅ Unauthorized access blocked')
    } else {
      console.log('❌ Security issue: unauthorized access allowed')
    }
  })
```

## Security Benefits

### 1. Defense in Depth
- **Layer 1**: NextAuth authentication
- **Layer 2**: API route authorization
- **Layer 3**: RLS policies
- **Layer 4**: Service role key security

### 2. Consistent Access Control
- All database operations go through API routes
- Consistent authentication and authorization logic
- Easy to audit and modify access patterns

### 3. Flexible Authorization
- Can implement complex business rules in API routes
- Easy to add role-based access control
- Simple to modify without database migrations

### 4. Security Monitoring
- All access logged through API routes
- Easy to implement rate limiting
- Simple to add security analytics

## Common Patterns

### Pattern 1: User Data Access
```typescript
// Always validate session and user ID
const session = await getServerSession(authOptions)
if (!session?.user?.id) return unauthorized()
if (session.user.id !== targetUserId) return forbidden()
```

### Pattern 2: User's Related Data
```typescript
// Filter by user_id in API queries
const { data } = await supabaseAdmin
  .from('applications')
  .select('*')
  .eq('user_id', session.user.id) // API-level filtering
```

### Pattern 3: Admin Operations
```typescript
// Check admin role in API route
if (session.user.role !== 'admin') return forbidden()
// Service role allows admin operations
```

## Troubleshooting

### Issue: "RLS policy violation"
**Cause**: Trying to access database without service role
**Solution**: Use `supabaseAdmin` client, not `supabase` client

### Issue: "Unauthorized" errors
**Cause**: Missing or invalid NextAuth session
**Solution**: Check session validation in API route

### Issue: "Forbidden" errors
**Cause**: User trying to access another user's data
**Solution**: Verify user ID validation in API route

### Issue: Policies not working
**Cause**: RLS not enabled or policies not created
**Solution**: Run RLS setup script and verify with test queries

## Next Steps

After RLS implementation:
1. ✅ RLS policies configured
2. ✅ Service role access verified
3. ✅ API route security patterns established
4. 🔄 Ready for TypeScript type generation (Subtask 2.3)
