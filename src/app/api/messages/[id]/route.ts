import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { Message, MessageUpdate, ApiResponse } from '@/lib/supabase'

// GET /api/messages/[id] - Get a specific message
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Message ID is required' },
        { status: 400 }
      )
    }

    const { data, error } = await supabaseAdmin
      .from('messages')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching message:', error)
      
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { success: false, error: 'Message not found' },
          { status: 404 }
        )
      }

      return NextResponse.json(
        { success: false, error: 'Failed to fetch message' },
        { status: 500 }
      )
    }

    const response: ApiResponse<Message> = {
      success: true,
      data: data,
      message: 'Message retrieved successfully'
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

// PUT /api/messages/[id] - Update a specific message
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Message ID is required' },
        { status: 400 }
      )
    }

    // Validate role if provided
    if (body.role) {
      const validRoles = ['user', 'system', 'assistant']
      if (!validRoles.includes(body.role)) {
        return NextResponse.json(
          { success: false, error: 'Invalid role' },
          { status: 400 }
        )
      }
    }

    // Validate content if provided
    if (body.content !== undefined) {
      if (typeof body.content !== 'string' || body.content.trim().length === 0) {
        return NextResponse.json(
          { success: false, error: 'Content cannot be empty' },
          { status: 400 }
        )
      }
    }

    // Validate token_cost if provided
    if (body.token_cost !== undefined && (typeof body.token_cost !== 'number' || body.token_cost < 0)) {
      return NextResponse.json(
        { success: false, error: 'Token cost must be a non-negative number' },
        { status: 400 }
      )
    }

    const updateData: MessageUpdate = {
      user_id: body.user_id,
      application_id: body.application_id,
      role: body.role,
      content: body.content?.trim(),
      token_cost: body.token_cost
    }

    // Remove undefined values
    Object.keys(updateData).forEach(key => {
      if (updateData[key as keyof MessageUpdate] === undefined) {
        delete updateData[key as keyof MessageUpdate]
      }
    })

    const { data, error } = await supabaseAdmin
      .from('messages')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating message:', error)
      
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { success: false, error: 'Message not found' },
          { status: 404 }
        )
      }

      if (error.code === '23503') {
        return NextResponse.json(
          { success: false, error: 'User or application not found' },
          { status: 404 }
        )
      }

      return NextResponse.json(
        { success: false, error: 'Failed to update message' },
        { status: 500 }
      )
    }

    const response: ApiResponse<Message> = {
      success: true,
      data: data,
      message: 'Message updated successfully'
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

// DELETE /api/messages/[id] - Delete a specific message
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Message ID is required' },
        { status: 400 }
      )
    }

    const { error } = await supabaseAdmin
      .from('messages')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting message:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to delete message' },
        { status: 500 }
      )
    }

    const response: ApiResponse = {
      success: true,
      message: 'Message deleted successfully'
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
