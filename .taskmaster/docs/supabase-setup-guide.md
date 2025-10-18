# Supabase Setup Guide for Dunder Mifflin Careers Portal

## 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Choose your organization
4. Enter project details:
   - **Name**: `dunder-mifflin-careers`
   - **Database Password**: Generate a strong password
   - **Region**: Choose closest to your users
5. Click "Create new project"
6. Wait for the project to be ready (2-3 minutes)

## 2. Get Project Credentials

1. Go to **Settings** → **API**
2. Copy the following values:
   - **Project URL** (NEXT_PUBLIC_SUPABASE_URL)
   - **anon public** key (NEXT_PUBLIC_SUPABASE_ANON_KEY)
   - **service_role** key (SUPABASE_SERVICE_ROLE_KEY)

## 3. Run Database Schema Migration

1. Go to **SQL Editor** in your Supabase dashboard
2. Copy the contents of `.taskmaster/docs/supabase-schema.sql`
3. Paste into the SQL Editor
4. Click **Run** to execute the migration
5. Verify tables were created in **Table Editor**

## 4. Configure Environment Variables

1. Copy `.taskmaster/docs/env-template.txt` to `.env.local`
2. Fill in your Supabase credentials:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   ```

## 5. Test Connection

1. Start your development server: `npm run dev`
2. Visit: `http://localhost:3000/api/test-supabase`
3. You should see: `{"success": true, "message": "Supabase connection successful"}`

## 6. Verify Database Schema

In Supabase **Table Editor**, verify these tables exist:
- ✅ `users` - with columns: id, name, email, tokens, subordinate, created_at
- ✅ `applications` - with columns: id, user_id, job_title, answers, created_at  
- ✅ `messages` - with columns: id, user_id, application_id, role, content, created_at

## 7. Verify Row Level Security (RLS)

In **Authentication** → **Policies**, verify RLS policies are enabled:
- ✅ Users can view/update their own data
- ✅ Users can manage their applications
- ✅ Users can manage their messages

## Troubleshooting

### Connection Issues
- Verify environment variables are correct
- Check that `.env.local` is in project root
- Ensure Supabase project is not paused

### Schema Issues
- Re-run the SQL migration if tables are missing
- Check for typos in table/column names
- Verify foreign key relationships

### RLS Issues
- Ensure RLS is enabled on all tables
- Check policy conditions match your auth setup
- Test policies with different user contexts

## Next Steps

After successful setup:
1. ✅ Database schema is ready
2. ✅ Supabase client is configured
3. ✅ Test API route is working
4. 🔄 Ready for NextAuth integration (Task 1.3)
