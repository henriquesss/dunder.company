import { NextResponse } from 'next/server'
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

    const results = {
      users: {
        access: users.error ? 'denied' : 'allowed',
        error: users.error?.message || null,
        count: users.data?.[0]?.count || 0
      },
      applications: {
        access: applications.error ? 'denied' : 'allowed',
        error: applications.error?.message || null,
        count: applications.data?.[0]?.count || 0
      },
      messages: {
        access: messages.error ? 'denied' : 'allowed',
        error: messages.error?.message || null,
        count: messages.data?.[0]?.count || 0
      },
      emailEvents: {
        access: emailEvents.error ? 'denied' : 'allowed',
        error: emailEvents.error?.message || null,
        count: emailEvents.data?.[0]?.count || 0
      }
    }

    // Check if all tables are accessible
    const allAccessible = Object.values(results).every(result => result.access === 'allowed')

    return NextResponse.json({
      success: allAccessible,
      message: allAccessible 
        ? 'RLS policies working correctly - service role has access to all tables'
        : 'RLS policy issues detected - some tables are not accessible',
      timestamp: new Date().toISOString(),
      results
    })
  } catch (error) {
    console.error('RLS test error:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'RLS test failed',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
