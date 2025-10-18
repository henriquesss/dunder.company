# Vercel Deployment Guide for Dunder Mifflin Careers Portal

## Overview
This guide walks you through deploying the Dunder Mifflin Careers Portal to Vercel with secure secret management.

## Prerequisites
- ✅ GitHub repository with your code
- ✅ All environment variables configured locally
- ✅ Supabase project set up and tested
- ✅ Next.js project builds successfully locally

## Step 1: Connect Repository to Vercel

### Option A: Deploy from GitHub (Recommended)
1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **"New Project"**
3. Import your GitHub repository
4. Select the repository: `dunder-mifflin-careers`
5. Click **"Import"**

### Option B: Deploy from CLI
```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy from project directory
vercel

# Follow the prompts to configure
```

## Step 2: Configure Environment Variables

### In Vercel Dashboard
1. Go to your project dashboard
2. Click **Settings** → **Environment Variables**
3. Add each variable from your `.env.local`:

#### Required Variables
```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# NextAuth Configuration
NEXTAUTH_URL=https://your-app.vercel.app
NEXTAUTH_SECRET=your_random_secret_key_here

# Google OAuth
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_client_secret

# OpenAI Configuration
OPENAI_API_KEY=sk-your_openai_api_key_here

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password_here
```

### Environment Scope
- **Production**: All variables
- **Preview**: All variables (for testing)
- **Development**: All variables (for local development)

## Step 3: Update Google OAuth Redirect URIs

### In Google Cloud Console
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Navigate to **APIs & Services** → **Credentials**
3. Edit your OAuth 2.0 Client ID
4. Add authorized redirect URIs:
   - `https://your-app.vercel.app/api/auth/callback/google`
   - `https://your-app-git-main.vercel.app/api/auth/callback/google` (preview)

## Step 4: Deploy and Test

### Initial Deployment
1. Click **"Deploy"** in Vercel dashboard
2. Wait for build to complete (2-3 minutes)
3. Note the deployment URL

### Test Deployment
1. Visit your deployed URL
2. Test API endpoints:
   - `https://your-app.vercel.app/api/test-supabase`
   - `https://your-app.vercel.app/api/test-env`
3. Verify all tests pass

## Step 5: Security Verification

### Check Secret Exposure
1. **Client Bundle Analysis**:
   ```bash
   # Build locally and check bundle
   npm run build
   # Search for secrets in .next/static
   grep -r "sk-" .next/static/ || echo "No secrets found ✅"
   ```

2. **Runtime Verification**:
   - Visit deployed app
   - Open browser DevTools → Network tab
   - Verify no secrets in API responses
   - Check that only public variables are exposed

3. **Environment Variable Test**:
   - Visit `/api/test-env` endpoint
   - Verify all required variables are loaded
   - Confirm no sensitive data is exposed

## Step 6: Domain Configuration (Optional)

### Custom Domain
1. In Vercel dashboard → **Settings** → **Domains**
2. Add your custom domain
3. Configure DNS records as instructed
4. Update `NEXTAUTH_URL` to match your domain

### SSL Certificate
- Vercel automatically provides SSL certificates
- No additional configuration needed

## Step 7: Monitoring and Analytics

### Vercel Analytics
1. Enable Vercel Analytics in dashboard
2. Monitor performance and usage
3. Set up alerts for errors

### Environment Monitoring
- Monitor API usage (OpenAI, Supabase)
- Track deployment success/failure
- Monitor error rates and performance

## Security Best Practices

### ✅ Do's
- Use Vercel's environment variable system
- Never commit secrets to code
- Use different secrets for different environments
- Regularly rotate API keys
- Monitor usage and costs

### ❌ Don'ts
- Don't put secrets in `vercel.json`
- Don't hardcode URLs or keys
- Don't use production secrets in development
- Don't expose service role keys client-side

## Troubleshooting

### Common Issues

**"Build failed"**
- Check build logs in Vercel dashboard
- Verify all dependencies are in `package.json`
- Ensure TypeScript compilation passes

**"Environment variables not found"**
- Verify variables are added in Vercel dashboard
- Check spelling and case sensitivity
- Ensure correct environment scope

**"Supabase connection failed"**
- Verify Supabase URL format
- Check service role key is complete
- Ensure Supabase project is not paused

**"Google OAuth error"**
- Update redirect URIs in Google Console
- Verify client ID/secret are correct
- Check domain matches deployment URL

### Debug Steps

1. **Check Build Logs**:
   - Go to Vercel dashboard → Deployments
   - Click on failed deployment
   - Review build logs for errors

2. **Test Environment Variables**:
   - Visit `/api/test-env` on deployed app
   - Verify all variables are loaded

3. **Check Function Logs**:
   - Go to Vercel dashboard → Functions
   - Review runtime logs for errors

## Success Criteria

✅ **Deployment Successful**:
- App builds and deploys without errors
- All environment variables are loaded
- API endpoints respond correctly

✅ **Security Verified**:
- No secrets exposed in client bundle
- Environment variables properly configured
- HTTPS enabled and working

✅ **Functionality Confirmed**:
- Supabase connection works
- Authentication flow functional
- All integrations operational

## Next Steps

After successful deployment:
1. ✅ Vercel deployment configured
2. ✅ Environment variables secured
3. ✅ Production environment ready
4. 🔄 Ready for Task 2: Database Schema and Supabase Integration

## Additional Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Next.js Deployment Guide](https://nextjs.org/docs/deployment)
- [Vercel Environment Variables](https://vercel.com/docs/concepts/projects/environment-variables)
- [NextAuth Deployment](https://next-auth.js.org/deployment)
