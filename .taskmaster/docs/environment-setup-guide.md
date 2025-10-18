# Environment Variables Setup Guide

## Overview
This guide walks you through setting up all required environment variables for the Dunder Mifflin Careers Portal.

## Quick Setup
1. Copy `.taskmaster/docs/env-template.txt` to `.env.local`
2. Fill in your actual values following the sections below
3. Never commit `.env.local` to version control

## 1. Supabase Configuration

### Get Supabase Credentials
1. Go to your [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Go to **Settings** → **API**
4. Copy the following values:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Important**: The service role key bypasses RLS - keep it secure!

## 2. NextAuth Configuration

### Generate NextAuth Secret
```bash
openssl rand -base64 32
```

Add to `.env.local`:
```bash
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_generated_secret_here
```

## 3. Google OAuth Setup

### Create Google OAuth App
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable **Google+ API**
4. Go to **Credentials** → **Create Credentials** → **OAuth 2.0 Client IDs**
5. Set **Application type** to "Web application"
6. Add authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://your-domain.vercel.app/api/auth/callback/google`

### Get Google Credentials
```bash
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_client_secret
```

## 4. OpenAI Configuration

### Get OpenAI API Key
1. Go to [OpenAI Platform](https://platform.openai.com/api-keys)
2. Create a new API key
3. Copy the key (starts with `sk-`)

```bash
OPENAI_API_KEY=sk-your_openai_api_key_here
```

**Note**: Keep track of your usage to manage costs!

## 5. Email Configuration (Gmail)

### Set Up Gmail App Password
1. Enable 2-factor authentication on your Gmail account
2. Go to [Google Account Settings](https://myaccount.google.com/)
3. **Security** → **2-Step Verification** → **App passwords**
4. Generate a new app password for "Mail"

```bash
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_16_character_app_password
```

## 6. Deployment Configuration

### Vercel Environment Variables
When deploying to Vercel, add these environment variables in the dashboard:

1. Go to your Vercel project dashboard
2. **Settings** → **Environment Variables**
3. Add all variables from your `.env.local`
4. Set appropriate environments (Production, Preview, Development)

**Important**: Never put secrets in your code - always use environment variables!

## 7. Testing Your Configuration

### Test Environment Loading
Create a test API route to verify environment variables:

```typescript
// src/app/api/test-env/route.ts
import { NextResponse } from 'next/server'

export async function GET() {
  const requiredVars = [
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'SUPABASE_SERVICE_ROLE_KEY',
    'NEXTAUTH_SECRET',
    'GOOGLE_CLIENT_ID',
    'GOOGLE_CLIENT_SECRET',
    'OPENAI_API_KEY',
    'SMTP_USER',
    'SMTP_PASS'
  ]

  const missing = requiredVars.filter(varName => !process.env[varName])
  
  if (missing.length > 0) {
    return NextResponse.json({
      success: false,
      missing: missing,
      message: 'Missing required environment variables'
    }, { status: 500 })
  }

  return NextResponse.json({
    success: true,
    message: 'All environment variables are configured'
  })
}
```

Visit `http://localhost:3000/api/test-env` to verify.

## 8. Security Best Practices

### ✅ Do's
- Use `.env.local` for local development
- Add `.env*` to `.gitignore`
- Use different secrets for different environments
- Rotate secrets regularly
- Use app passwords for email (not main password)

### ❌ Don'ts
- Never commit `.env.local` to version control
- Don't hardcode secrets in your code
- Don't share secrets in chat/email
- Don't use production secrets in development

## 9. Troubleshooting

### Common Issues

**"Environment variable not found"**
- Check spelling and case sensitivity
- Restart your development server
- Verify `.env.local` is in project root

**"Supabase connection failed"**
- Verify URL format: `https://project-id.supabase.co`
- Check that keys are complete (no truncation)
- Ensure project is not paused

**"Google OAuth error"**
- Verify redirect URI matches exactly
- Check that Google+ API is enabled
- Ensure client ID/secret are correct

**"Email sending failed"**
- Use app password, not regular password
- Verify 2FA is enabled on Gmail account
- Check SMTP settings are correct

## 10. Next Steps

After completing this setup:
1. ✅ All environment variables configured
2. ✅ Security best practices followed
3. ✅ Test endpoints working
4. 🔄 Ready for Supabase client integration (Task 1.4)
