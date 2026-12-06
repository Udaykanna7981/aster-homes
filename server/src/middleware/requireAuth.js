import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'
import { sendError } from '../utils/validation.js'

let cachedClient = null

function readSupabaseApiKey() {
  return (
    process.env.SUPABASE_ANON_KEY?.trim() ||
    process.env.SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    ''
  )
}

function getSupabaseAuthClient() {
  if (cachedClient) return cachedClient

  const url = process.env.SUPABASE_URL?.trim()
  const apiKey = readSupabaseApiKey()
  if (!url || !apiKey) return null

  cachedClient = createClient(url, apiKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  })
  return cachedClient
}

export function isSupabaseAuthConfigured() {
  return Boolean(process.env.SUPABASE_URL?.trim() && readSupabaseApiKey())
}

export async function requireAuth(request, response, next) {
  const authHeader = request.get('authorization') || ''
  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim())
  const token = match?.[1]?.trim()

  if (!token) {
    return sendError(
      response,
      401,
      'AUTH_REQUIRED',
      'Authentication required. Please log in before posting a property.',
    )
  }

  const supabase = getSupabaseAuthClient()
  if (!supabase) {
    return sendError(
      response,
      503,
      'AUTH_NOT_CONFIGURED',
      'Supabase Auth is not configured on the server. Set SUPABASE_URL and SUPABASE_ANON_KEY in server/.env.',
    )
  }

  try {
    const { data, error } = await supabase.auth.getUser(token)
    if (error || !data?.user) {
      return sendError(
        response,
        401,
        'INVALID_TOKEN',
        'Your session is invalid or expired. Please log in again.',
      )
    }

    request.user = {
      id: data.user.id,
      email: data.user.email || null,
      name:
        data.user.user_metadata?.full_name ||
        data.user.email?.split('@')[0] ||
        'Authenticated User',
    }
    return next()
  } catch (err) {
    console.error('Auth verification failed:', err?.name ?? 'UnknownError')
    return sendError(
      response,
      401,
      'INVALID_TOKEN',
      'Unable to verify authentication token. Please log in again.',
    )
  }
}
