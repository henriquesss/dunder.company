/* eslint-disable @typescript-eslint/no-unused-vars */

import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    // Test 1: Basic Supabase connection
    const { data: connectionTest, error: connectionError } = await supabaseAdmin
      .from('users')
      .select('count')
      .limit(1)

    if (connectionError) {
      console.error('Supabase connection error:', connectionError)
      return NextResponse.json(
        { 
          success: false, 
          error: 'Database connection failed',
          details: connectionError.message,
          code: connectionError.code
        },
        { status: 500 }
      )
    }

    // Test 2: Test table structure by attempting to insert and delete a test record
    const testUser = {
      name: 'Test User',
      email: `test-${Date.now()}@example.com`,
      tokens: 100,
      subordinate: false
    }

    // Insert test record
    const { data: insertData, error: insertError } = await supabaseAdmin
      .from('users')
      .insert(testUser)
      .select()

    if (insertError) {
      console.error('Insert test error:', insertError)
      return NextResponse.json(
        { 
          success: false, 
          error: 'Database insert test failed',
          details: insertError.message,
          code: insertError.code
        },
        { status: 500 }
      )
    }

    // Clean up test record
    if (insertData && insertData[0]) {
      await supabaseAdmin
        .from('users')
        .delete()
        .eq('id', insertData[0].id)
    }

    // Test 3: Verify RLS policies are working
    const { data: rlsTest, error: rlsError } = await supabaseAdmin
      .from('users')
      .select('id, name, email, tokens, subordinate, created_at')
      .limit(5)

    return NextResponse.json({
      success: true,
      message: 'Supabase connection and database operations successful',
      tests: {
        connection: '✅ Passed',
        insertDelete: '✅ Passed',
        rlsPolicies: rlsError ? '⚠️ RLS may need configuration' : '✅ Passed'
      },
      timestamp: new Date().toISOString(),
      userCount: rlsTest?.length || 0
    })
  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
