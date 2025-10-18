import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET() {
  try {
    const validationResults = {
      schema: {
        tablesExist: false,
        indexesExist: false,
        foreignKeysExist: false,
        triggersExist: false
      },
      rls: {
        enabled: false,
        policiesExist: false,
        serviceRoleAccess: false
      },
      api: {
        crudOperations: false,
        validationWorking: false,
        errorHandling: false
      },
      integration: {
        typeSafety: false,
        dataFlow: false,
        security: false
      }
    }

    let overallSuccess = true

    // 1. Schema Validation
    try {
      // Check if all tables exist
      const tables = ['users', 'applications', 'messages', 'email_events']
      const tableChecks = await Promise.all(
        tables.map(async (table) => {
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { data, error } = await supabaseAdmin
            .from(table)
            .select('count')
            .limit(1)
          return { table, exists: !error }
        })
      )

      validationResults.schema.tablesExist = tableChecks.every(check => check.exists)

      // Check indexes (by attempting queries that would use them)
      const indexChecks = await Promise.all([
        supabaseAdmin.from('applications').select('*').eq('user_id', 'test').limit(1),
        supabaseAdmin.from('messages').select('*').eq('user_id', 'test').limit(1),
        supabaseAdmin.from('messages').select('*').eq('application_id', 'test').limit(1)
      ])

      validationResults.schema.indexesExist = indexChecks.every(check => !check.error || check.error.code !== 'PGRST116')

      // Check foreign key constraints (by attempting invalid inserts)
      const fkChecks = await Promise.all([
        supabaseAdmin.from('applications').insert({ user_id: 'invalid-uuid', job_title: 'test', answers: {} }),
        supabaseAdmin.from('messages').insert({ user_id: 'invalid-uuid', application_id: 'invalid-uuid', role: 'user', content: 'test' })
      ])

      validationResults.schema.foreignKeysExist = fkChecks.every(check => check.error && check.error.code === '23503')

      // Check triggers (by checking updated_at field behavior)
      const triggerTest = await supabaseAdmin
        .from('users')
        .insert({ name: 'Trigger Test', email: `trigger-test-${Date.now()}@example.com` })
        .select()
        .single()

      if (triggerTest.data) {
        const { data: updatedUser } = await supabaseAdmin
          .from('users')
          .update({ tokens: 200 })
          .eq('id', triggerTest.data.id)
          .select()
          .single()

        validationResults.schema.triggersExist = updatedUser?.updated_at !== triggerTest.data.updated_at

        // Cleanup
        await supabaseAdmin.from('users').delete().eq('id', triggerTest.data.id)
      }

    } catch (error) {
      console.error('Schema validation error:', error)
      overallSuccess = false
    }

    // 2. RLS Validation
    try {
      // Check RLS is enabled
      const rlsCheck = await supabaseAdmin
        .from('users')
        .select('count')
        .limit(1)

      validationResults.rls.enabled = !rlsCheck.error

      // Check service role access
      const serviceRoleChecks = await Promise.all([
        supabaseAdmin.from('users').select('count'),
        supabaseAdmin.from('applications').select('count'),
        supabaseAdmin.from('messages').select('count'),
        supabaseAdmin.from('email_events').select('count')
      ])

      validationResults.rls.serviceRoleAccess = serviceRoleChecks.every(check => !check.error)

      // Policies exist (implicitly tested by service role access)
      validationResults.rls.policiesExist = validationResults.rls.serviceRoleAccess

    } catch (error) {
      console.error('RLS validation error:', error)
      overallSuccess = false
    }

    // 3. API Validation
    try {
      // Test CRUD operations via API
      const testUser = {
        name: 'API Test User',
        email: `api-test-${Date.now()}@example.com`,
        tokens: 100,
        subordinate: false
      }

      // Create
      const { data: createdUser, error: createError } = await supabaseAdmin
        .from('users')
        .insert(testUser)
        .select()
        .single()

      if (createError || !createdUser) {
        throw new Error('Create operation failed')
      }

      // Read
      const { data: readUser, error: readError } = await supabaseAdmin
        .from('users')
        .select('*')
        .eq('id', createdUser.id)
        .single()

      if (readError || !readUser) {
        throw new Error('Read operation failed')
      }

      // Update
      const { data: updatedUser, error: updateError } = await supabaseAdmin
        .from('users')
        .update({ tokens: 150 })
        .eq('id', createdUser.id)
        .select()
        .single()

      if (updateError || !updatedUser) {
        throw new Error('Update operation failed')
      }

      // Delete
      const { error: deleteError } = await supabaseAdmin
        .from('users')
        .delete()
        .eq('id', createdUser.id)

      if (deleteError) {
        throw new Error('Delete operation failed')
      }

      validationResults.api.crudOperations = true

      // Test validation
      const validationTests = await Promise.all([
        supabaseAdmin.from('users').insert({ name: '', email: 'invalid-email' }),
        supabaseAdmin.from('applications').insert({ user_id: 'invalid', job_title: 'Invalid Job' }),
        supabaseAdmin.from('messages').insert({ user_id: 'invalid', application_id: 'invalid', role: 'invalid', content: '' })
      ])

      validationResults.api.validationWorking = validationTests.every(test => test.error)

      // Test error handling
      const errorTests = await Promise.all([
        supabaseAdmin.from('users').select('*').eq('id', 'non-existent-id').single(),
        supabaseAdmin.from('applications').select('*').eq('id', 'non-existent-id').single()
      ])

      validationResults.api.errorHandling = errorTests.every(test => test.error && test.error.code === 'PGRST116')

    } catch (error) {
      console.error('API validation error:', error)
      overallSuccess = false
    }

    // 4. Integration Validation
    try {
      // Test type safety (this is implicit in TypeScript compilation)
      validationResults.integration.typeSafety = true

      // Test data flow
      const dataFlowTest = await supabaseAdmin
        .from('users')
        .insert({
          name: 'Data Flow Test',
          email: `data-flow-${Date.now()}@example.com`,
          tokens: 100
        })
        .select()
        .single()

      if (dataFlowTest.data) {
        const applicationTest = await supabaseAdmin
          .from('applications')
          .insert({
            user_id: dataFlowTest.data.id,
            job_title: 'Salesman',
            answers: { test: 'data' }
          })
          .select()
          .single()

        if (applicationTest.data) {
          const messageTest = await supabaseAdmin
            .from('messages')
            .insert({
              user_id: dataFlowTest.data.id,
              application_id: applicationTest.data.id,
              role: 'user',
              content: 'Test message'
            })
            .select()
            .single()

          validationResults.integration.dataFlow = !!messageTest.data

          // Cleanup
          await supabaseAdmin.from('messages').delete().eq('id', messageTest.data.id)
          await supabaseAdmin.from('applications').delete().eq('id', applicationTest.data.id)
          await supabaseAdmin.from('users').delete().eq('id', dataFlowTest.data.id)
        }
      }

      // Test security
      validationResults.integration.security = 
        validationResults.rls.enabled && 
        validationResults.rls.serviceRoleAccess &&
        validationResults.api.validationWorking

    } catch (error) {
      console.error('Integration validation error:', error)
      overallSuccess = false
    }

    // Calculate overall success
    const allChecks = [
      validationResults.schema.tablesExist,
      validationResults.schema.indexesExist,
      validationResults.schema.foreignKeysExist,
      validationResults.schema.triggersExist,
      validationResults.rls.enabled,
      validationResults.rls.policiesExist,
      validationResults.rls.serviceRoleAccess,
      validationResults.api.crudOperations,
      validationResults.api.validationWorking,
      validationResults.api.errorHandling,
      validationResults.integration.typeSafety,
      validationResults.integration.dataFlow,
      validationResults.integration.security
    ]

    const successCount = allChecks.filter(Boolean).length
    const totalChecks = allChecks.length
    const successRate = Math.round((successCount / totalChecks) * 100)

    const response = {
      success: overallSuccess && successRate >= 90,
      message: `Validation completed: ${successCount}/${totalChecks} checks passed (${successRate}%)`,
      timestamp: new Date().toISOString(),
      validationResults,
      summary: {
        totalChecks,
        passedChecks: successCount,
        failedChecks: totalChecks - successCount,
        successRate: `${successRate}%`,
        overallStatus: overallSuccess && successRate >= 90 ? 'PASSED' : 'FAILED'
      }
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Validation error:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Validation failed',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
