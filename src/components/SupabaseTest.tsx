/* eslint-disable @typescript-eslint/no-unused-vars */
'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function SupabaseTest() {
  const [testResult, setTestResult] = useState<string>('')
  const [loading, setLoading] = useState(false)

  const testConnection = async () => {
    setLoading(true)
    setTestResult('Testing connection...')

    try {
      // Test client-side Supabase connection
      const { data, error } = await supabase
        .from('users')
        .select('count')
        .limit(1)

      if (error) {
        setTestResult(`❌ Error: ${error.message}`)
      } else {
        setTestResult('✅ Client-side Supabase connection successful!')
      }
    } catch (err) {
      setTestResult(`❌ Exception: ${err instanceof Error ? err.message : 'Unknown error'}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 max-w-md mx-auto bg-white rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">Supabase Client Test</h2>
      
      <button
        onClick={testConnection}
        disabled={loading}
        className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded mb-4"
      >
        {loading ? 'Testing...' : 'Test Supabase Connection'}
      </button>

      {testResult && (
        <div className="p-3 bg-gray-100 rounded text-sm">
          {testResult}
        </div>
      )}

      <div className="mt-4 text-xs text-gray-600">
        <p><strong>Note:</strong> This tests the client-side Supabase connection.</p>
        <p>For full database operations, use the server-side API routes.</p>
      </div>
    </div>
  )
}
