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
      message: 'Missing required environment variables',
      totalRequired: requiredVars.length,
      configured: requiredVars.length - missing.length
    }, { status: 500 })
  }

  return NextResponse.json({
    success: true,
    message: 'All environment variables are configured',
    totalRequired: requiredVars.length,
    configured: requiredVars.length,
    timestamp: new Date().toISOString()
  })
}
