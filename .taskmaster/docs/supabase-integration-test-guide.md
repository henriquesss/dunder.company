# Supabase Client Integration Test Guide

## Overview
This guide helps you verify that the Supabase client is properly integrated and working with your Next.js application.

## Prerequisites
- ✅ Supabase project created
- ✅ Database schema migrated
- ✅ Environment variables configured
- ✅ Supabase client installed (`@supabase/supabase-js@2`)

## Test Methods

### 1. Server-Side API Test (Recommended)

**Endpoint**: `GET /api/test-supabase`

**What it tests**:
- ✅ Basic Supabase connection
- ✅ Database table structure
- ✅ Insert/Delete operations
- ✅ Row Level Security (RLS) policies
- ✅ Service role key functionality

**Expected Response** (Success):
```json
{
  "success": true,
  "message": "Supabase connection and database operations successful",
  "tests": {
    "connection": "✅ Passed",
    "insertDelete": "✅ Passed", 
    "rlsPolicies": "✅ Passed"
  },
  "timestamp": "2025-10-18T14:05:00.000Z",
  "userCount": 0
}
```

**Expected Response** (Error):
```json
{
  "success": false,
  "error": "Database connection failed",
  "details": "Error message here",
  "code": "ERROR_CODE"
}
```

### 2. Client-Side Component Test

**Component**: `<SupabaseTest />`

**What it tests**:
- ✅ Client-side Supabase connection
- ✅ Public anon key functionality
- ✅ Browser environment compatibility

**Usage**:
```tsx
import SupabaseTest from '@/components/SupabaseTest'

export default function TestPage() {
  return <SupabaseTest />
}
```

### 3. Environment Variables Test

**Endpoint**: `GET /api/test-env`

**What it tests**:
- ✅ All required environment variables are loaded
- ✅ No missing configuration

## Running the Tests

### Step 1: Start Development Server
```bash
npm run dev
```

### Step 2: Test Server-Side Connection
```bash
curl http://localhost:3000/api/test-supabase
```

Or visit: `http://localhost:3000/api/test-supabase`

### Step 3: Test Environment Variables
```bash
curl http://localhost:3000/api/test-env
```

Or visit: `http://localhost:3000/api/test-env`

### Step 4: Test Client-Side Connection
Add the `<SupabaseTest />` component to any page and click the test button.

## Troubleshooting

### Common Issues

**"Database connection failed"**
- Check `NEXT_PUBLIC_SUPABASE_URL` format: `https://project-id.supabase.co`
- Verify `SUPABASE_SERVICE_ROLE_KEY` is complete
- Ensure Supabase project is not paused

**"Missing required environment variables"**
- Verify `.env.local` exists in project root
- Check all variables from template are filled
- Restart development server after changes

**"RLS may need configuration"**
- Run the schema migration in Supabase SQL Editor
- Verify RLS policies are enabled on all tables
- Check policy conditions match your auth setup

**"Client-side connection failed"**
- Verify `NEXT_PUBLIC_SUPABASE_ANON_KEY` is correct
- Check browser console for CORS errors
- Ensure Supabase project allows your domain

### Debug Steps

1. **Check Environment Variables**:
   ```bash
   # Verify .env.local exists and has content
   cat .env.local
   ```

2. **Check Supabase Dashboard**:
   - Go to your Supabase project
   - Verify tables exist in Table Editor
   - Check RLS policies in Authentication > Policies

3. **Check Network Tab**:
   - Open browser DevTools
   - Look for failed requests to Supabase
   - Check for CORS or authentication errors

4. **Check Server Logs**:
   - Look at terminal running `npm run dev`
   - Check for error messages in API routes

## Success Criteria

✅ **All tests pass**:
- Server-side API returns success
- Environment variables are loaded
- Client-side connection works
- Database operations complete without errors

✅ **Database is ready**:
- Users, Applications, Messages tables exist
- RLS policies are enabled
- Foreign key relationships work
- Indexes are created

✅ **Integration complete**:
- Supabase client properly configured
- TypeScript types defined
- Error handling implemented
- Test endpoints functional

## Next Steps

After successful integration testing:
1. ✅ Supabase client is working
2. ✅ Database operations are functional
3. ✅ Environment variables are configured
4. 🔄 Ready for Vercel deployment setup (Task 1.5)

## Additional Resources

- [Supabase JavaScript Client Documentation](https://supabase.com/docs/reference/javascript)
- [Next.js API Routes Documentation](https://nextjs.org/docs/api-routes/introduction)
- [Supabase RLS Documentation](https://supabase.com/docs/guides/auth/row-level-security)
