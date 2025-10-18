import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { Application, ApplicationInsert, ApiResponse, PaginatedResponse } from '@/lib/supabase'

// GET /api/applications - Get all applications
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const offset = (page - 1) * limit
    const userId = searchParams.get('user_id')
    const status = searchParams.get('status')

    let query = supabaseAdmin
      .from('applications')
      .select('*', { count: 'exact' })

    // Filter by user_id if provided
    if (userId) {
      query = query.eq('user_id', userId)
    }

    // Filter by status if provided
    if (status) {
      query = query.eq('status', status)
    }

    const { data, error, count } = await query
      .range(offset, offset + limit - 1)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching applications:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to fetch applications' },
        { status: 500 }
      )
    }

    const response: ApiResponse<Application[]> = {
      success: true,
      data: data || [],
      message: `Retrieved ${data?.length || 0} applications`
    }

    if (count !== null) {
      (response as unknown as PaginatedResponse<Application>).pagination = {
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

// POST /api/applications - Create a new application
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate required fields
    if (!body.user_id || !body.job_title || !body.answers) {
      return NextResponse.json(
        { success: false, error: 'user_id, job_title, and answers are required' },
        { status: 400 }
      )
    }

    // Validate job title
    const validJobTitles = [
      'Salesman',
      'Financial Analyst',
      'Customer Success',
      'HR Specialist',
      'Assistant to the Regional Manager'
    ]

    if (!validJobTitles.includes(body.job_title)) {
      return NextResponse.json(
        { success: false, error: 'Invalid job title' },
        { status: 400 }
      )
    }

    // Validate answers is an object
    if (typeof body.answers !== 'object' || body.answers === null) {
      return NextResponse.json(
        { success: false, error: 'Answers must be a valid object' },
        { status: 400 }
      )
    }

    const applicationData: ApplicationInsert = {
      user_id: body.user_id,
      job_title: body.job_title,
      answers: body.answers,
      status: body.status || 'submitted'
    }

    const { data, error } = await supabaseAdmin
      .from('applications')
      .insert(applicationData)
      .select()
      .single()

    if (error) {
      console.error('Error creating application:', error)
      
      // Handle foreign key constraint violation
      if (error.code === '23503') {
        return NextResponse.json(
          { success: false, error: 'User not found' },
          { status: 404 }
        )
      }

      return NextResponse.json(
        { success: false, error: 'Failed to create application' },
        { status: 500 }
      )
    }

    const response: ApiResponse<Application> = {
      success: true,
      data: data,
      message: 'Application created successfully'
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
