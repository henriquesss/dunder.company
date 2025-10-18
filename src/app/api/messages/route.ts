import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { Message, MessageInsert, ApiResponse, PaginatedResponse } from '@/lib/supabase'

// GET /api/messages - Get all messages
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const offset = (page - 1) * limit
    const userId = searchParams.get('user_id')
    const applicationId = searchParams.get('application_id')
    const role = searchParams.get('role')

    let query = supabaseAdmin
      .from('messages')
      .select('*', { count: 'exact' })

    // Filter by user_id if provided
    if (userId) {
      query = query.eq('user_id', userId)
    }

    // Filter by application_id if provided
    if (applicationId) {
      query = query.eq('application_id', applicationId)
    }

    // Filter by role if provided
    if (role) {
      query = query.eq('role', role)
    }

    const { data, error, count } = await query
      .range(offset, offset + limit - 1)
      .order('created_at', { ascending: true })

    if (error) {
      console.error('Error fetching messages:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to fetch messages' },
        { status: 500 }
      )
    }

    const response: ApiResponse<Message[]> = {
      success: true,
      data: data || [],
      message: `Retrieved ${data?.length || 0} messages`
    }

    if (count !== null) {
      (response as unknown as PaginatedResponse<Message>).pagination = {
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

// POST /api/messages - Create a new message
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate required fields
    if (!body.user_id || !body.application_id || !body.role || !body.content) {
      return NextResponse.json(
        { success: false, error: 'user_id, application_id, role, and content are required' },
        { status: 400 }
      )
    }

    // Validate role
    const validRoles = ['user', 'system', 'assistant']
    if (!validRoles.includes(body.role)) {
      return NextResponse.json(
        { success: false, error: 'Invalid role' },
        { status: 400 }
      )
    }

    // Validate content is not empty
    if (typeof body.content !== 'string' || body.content.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Content cannot be empty' },
        { status: 400 }
      )
    }

    // Validate token_cost if provided
    if (body.token_cost !== undefined && (typeof body.token_cost !== 'number' || body.token_cost < 0)) {
      return NextResponse.json(
        { success: false, error: 'Token cost must be a non-negative number' },
        { status: 400 }
      )
    }

    const messageData: MessageInsert = {
      user_id: body.user_id,
      application_id: body.application_id,
      role: body.role,
      content: body.content.trim(),
      token_cost: body.token_cost || 1
    }

    const { data, error } = await supabaseAdmin
      .from('messages')
      .insert(messageData)
      .select()
      .single()

    if (error) {
      console.error('Error creating message:', error)
      
      // Handle foreign key constraint violation
      if (error.code === '23503') {
        return NextResponse.json(
          { success: false, error: 'User or application not found' },
          { status: 404 }
        )
      }

      return NextResponse.json(
        { success: false, error: 'Failed to create message' },
        { status: 500 }
      )
    }

    const response: ApiResponse<Message> = {
      success: true,
      data: data,
      message: 'Message created successfully'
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
