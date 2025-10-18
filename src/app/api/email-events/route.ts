import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { EmailEvent, EmailEventInsert, ApiResponse, PaginatedResponse } from '@/lib/supabase'

// GET /api/email-events - Get all email events
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const offset = (page - 1) * limit
    const userId = searchParams.get('user_id')
    const applicationId = searchParams.get('application_id')
    const eventType = searchParams.get('event_type')
    const status = searchParams.get('status')

    let query = supabaseAdmin
      .from('email_events')
      .select('*', { count: 'exact' })

    // Filter by user_id if provided
    if (userId) {
      query = query.eq('user_id', userId)
    }

    // Filter by application_id if provided
    if (applicationId) {
      query = query.eq('application_id', applicationId)
    }

    // Filter by event_type if provided
    if (eventType) {
      query = query.eq('event_type', eventType)
    }

    // Filter by status if provided
    if (status) {
      query = query.eq('status', status)
    }

    const { data, error, count } = await query
      .range(offset, offset + limit - 1)
      .order('sent_at', { ascending: false })

    if (error) {
      console.error('Error fetching email events:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to fetch email events' },
        { status: 500 }
      )
    }

    const response: ApiResponse<EmailEvent[]> = {
      success: true,
      data: data || [],
      message: `Retrieved ${data?.length || 0} email events`
    }

    if (count !== null) {
      (response as unknown as PaginatedResponse<EmailEvent>).pagination = {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit)
      }
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST /api/email-events - Create a new email event
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate required fields
    if (!body.user_id || !body.event_type) {
      return NextResponse.json(
        { success: false, error: 'user_id and event_type are required' },
        { status: 400 }
      )
    }

    // Validate event_type
    const validEventTypes = ['hire_email', 'subordinate_registration', 'token_depletion']
    if (!validEventTypes.includes(body.event_type)) {
      return NextResponse.json(
        { success: false, error: 'Invalid event_type' },
        { status: 400 }
      )
    }

    // Validate status if provided
    if (body.status) {
      const validStatuses = ['sent', 'failed', 'pending']
      if (!validStatuses.includes(body.status)) {
        return NextResponse.json(
          { success: false, error: 'Invalid status' },
          { status: 400 }
        )
      }
    }

    const emailEventData: EmailEventInsert = {
      user_id: body.user_id,
      application_id: body.application_id || null,
      event_type: body.event_type,
      email_subject: body.email_subject || null,
      email_body: body.email_body || null,
      status: body.status || 'sent'
    }

    const { data, error } = await supabaseAdmin
      .from('email_events')
      .insert(emailEventData)
      .select()
      .single()

    if (error) {
      console.error('Error creating email event:', error)
      
      // Handle foreign key constraint violation
      if (error.code === '23503') {
        return NextResponse.json(
          { success: false, error: 'User or application not found' },
          { status: 404 }
        )
      }

      return NextResponse.json(
        { success: false, error: 'Failed to create email event' },
        { status: 500 }
      )
    }

    const response: ApiResponse<EmailEvent> = {
      success: true,
      data: data,
      message: 'Email event created successfully'
    }

    return NextResponse.json(response, { status: 201 })
  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
