import { NextResponse } from 'next/server'
import { Application, EmailEvent, Message, supabaseAdmin, User } from '@/lib/supabase'
import { ApiResponse } from '@/lib/supabase'

export async function GET() {
  try {
    const testResults = {
      users: { create: false, read: false, update: false, delete: false },
      applications: { create: false, read: false, update: false, delete: false },
      messages: { create: false, read: false, update: false, delete: false },
      emailEvents: { create: false, read: false, update: false, delete: false }
    }

    // Test data
    const testUser = {
      name: 'Test User',
      email: `test-${Date.now()}@example.com`,
      tokens: 100,
      subordinate: false
    }

    const testApplication = {
      user_id: '',
      job_title: 'Salesman',
      answers: {
        experience_years: 5,
        sales_techniques: ['consultative selling', 'relationship building'],
        biggest_sale: 'Sold 1000 reams of paper to a major corporation',
        weakness: 'Sometimes too enthusiastic about paper',
        paper_relationship: 'I love paper more than anything',
        chili_spill_survival: true,
        favorite_office_episode: 'The Dundies'
      },
      status: 'submitted'
    }

    const testMessage = {
      user_id: '',
      application_id: '',
      role: 'user' as const,
      content: 'Hello Michael, I have a question about the position.',
      token_cost: 1
    }

    const testEmailEvent = {
      user_id: '',
      application_id: '',
      event_type: 'hire_email' as const,
      email_subject: 'Welcome to Dunder Mifflin!',
      email_body: 'Congratulations on your new position!',
      status: 'sent' as const
    }

    let createdUser: User | null = null
    let createdApplication: Application | null = null
    let createdMessage: Message | null = null
    let createdEmailEvent: EmailEvent | null = null

    // Test Users CRUD
    try {
      // CREATE
      const { data: userData, error: userError } = await supabaseAdmin
        .from('users')
        .insert(testUser)
        .select()
        .single()

      if (!userError && userData) {
        testResults.users.create = true
        createdUser = userData
        testApplication.user_id = userData.id
        testMessage.user_id = userData.id
        testEmailEvent.user_id = userData.id

        // READ
        const { data: readUser, error: readError } = await supabaseAdmin
          .from('users')
          .select('*')
          .eq('id', userData.id)
          .single()

        if (!readError && readUser) {
          testResults.users.read = true

          // UPDATE
          const { data: updateUser, error: updateError } = await supabaseAdmin
            .from('users')
            .update({ tokens: 150 })
            .eq('id', userData.id)
            .select()
            .single()

          if (!updateError && updateUser) {
            testResults.users.update = true
          }
        }
      }
    } catch (error) {
      console.error('Users CRUD test error:', error)
    }

    // Test Applications CRUD
    if (createdUser) {
      try {
        // CREATE
        const { data: appData, error: appError } = await supabaseAdmin
          .from('applications')
          .insert(testApplication)
          .select()
          .single()

        if (!appError && appData) {
          testResults.applications.create = true
          createdApplication = appData
          testMessage.application_id = appData.id
          testEmailEvent.application_id = appData.id

          // READ
          const { data: readApp, error: readError } = await supabaseAdmin
            .from('applications')
            .select('*')
            .eq('id', appData.id)
            .single()

          if (!readError && readApp) {
            testResults.applications.read = true

            // UPDATE
            const { data: updateApp, error: updateError } = await supabaseAdmin
              .from('applications')
              .update({ status: 'reviewed' })
              .eq('id', appData.id)
              .select()
              .single()

            if (!updateError && updateApp) {
              testResults.applications.update = true
            }
          }
        }
      } catch (error) {
        console.error('Applications CRUD test error:', error)
      }
    }

    // Test Messages CRUD
    if (createdUser && createdApplication) {
      try {
        // CREATE
        const { data: msgData, error: msgError } = await supabaseAdmin
          .from('messages')
          .insert(testMessage)
          .select()
          .single()

        if (!msgError && msgData) {
          testResults.messages.create = true
          createdMessage = msgData

          // READ
          const { data: readMsg, error: readError } = await supabaseAdmin
            .from('messages')
            .select('*')
            .eq('id', msgData.id)
            .single()

          if (!readError && readMsg) {
            testResults.messages.read = true

            // UPDATE
            const { data: updateMsg, error: updateError } = await supabaseAdmin
              .from('messages')
              .update({ content: 'Updated message content' })
              .eq('id', msgData.id)
              .select()
              .single()

            if (!updateError && updateMsg) {
              testResults.messages.update = true
            }
          }
        }
      } catch (error) {
        console.error('Messages CRUD test error:', error)
      }
    }

    // Test Email Events CRUD
    if (createdUser && createdApplication) {
      try {
        // CREATE
        const { data: emailData, error: emailError } = await supabaseAdmin
          .from('email_events')
          .insert(testEmailEvent)
          .select()
          .single()

        if (!emailError && emailData) {
          testResults.emailEvents.create = true
          createdEmailEvent = emailData

          // READ
          const { data: readEmail, error: readError } = await supabaseAdmin
            .from('email_events')
            .select('*')
            .eq('id', emailData.id)
            .single()

          if (!readError && readEmail) {
            testResults.emailEvents.read = true

            // UPDATE
            const { data: updateEmail, error: updateError } = await supabaseAdmin
              .from('email_events')
              .update({ status: 'failed' })
              .eq('id', emailData.id)
              .select()
              .single()

            if (!updateError && updateEmail) {
              testResults.emailEvents.update = true
            }
          }
        }
      } catch (error) {
        console.error('Email Events CRUD test error:', error)
      }
    }

    // Clean up test data
    try {
      if (createdEmailEvent) {
        await supabaseAdmin.from('email_events').delete().eq('id', createdEmailEvent.id)
        testResults.emailEvents.delete = true
      }
      if (createdMessage) {
        await supabaseAdmin.from('messages').delete().eq('id', createdMessage.id)
        testResults.messages.delete = true
      }
      if (createdApplication) {
        await supabaseAdmin.from('applications').delete().eq('id', createdApplication.id)
        testResults.applications.delete = true
      }
      if (createdUser) {
        await supabaseAdmin.from('users').delete().eq('id', createdUser.id)
        testResults.users.delete = true
      }
    } catch (error) {
      console.error('Cleanup error:', error)
    }

    // Calculate overall success
    const allOperations = Object.values(testResults).flat()
    const successCount = allOperations.filter(Boolean).length
    const totalOperations = allOperations.length
    const overallSuccess = successCount === totalOperations

    const response: ApiResponse = {
      success: overallSuccess,
      message: `API CRUD tests completed: ${successCount}/${totalOperations} operations successful`,
      data: {
        testResults,
        summary: {
          totalOperations,
          successfulOperations: successCount,
          failedOperations: totalOperations - successCount,
          successRate: `${Math.round((successCount / totalOperations) * 100)}%`
        }
      }
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('API test error:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'API test failed',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
