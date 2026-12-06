import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || ''

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null

export function formatAuthUser(rawUser) {
  if (!rawUser) return null
  const fullName = rawUser.user_metadata?.full_name?.trim()
  const email = rawUser.email || ''
  return {
    id: rawUser.id,
    email,
    name: fullName || email.split('@')[0] || 'User',
  }
}
