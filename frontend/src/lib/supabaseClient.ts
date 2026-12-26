import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { getSupabaseConfig } from '../config/env'

let cachedClient: SupabaseClient | null = null
let cachedKey: string | null = null

/**
 * Lazily returns the official Supabase JS client configured strictly with the
 * public project URL and publishable key. Returns null when env config is
 * missing or contains placeholder values (never creates a fake client).
 */
export function getSupabaseClient(): SupabaseClient | null {
  const config = getSupabaseConfig()
  if (!config) {
    return null
  }

  const nextKey = `${config.url}|${config.publishableKey}`
  if (cachedClient && cachedKey === nextKey) {
    return cachedClient
  }

  cachedClient = createClient(config.url, config.publishableKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  })
  cachedKey = nextKey
  return cachedClient
}

/** Clears the cached Supabase client instance (used in unit tests). */
export function resetSupabaseClient(): void {
  cachedClient = null
  cachedKey = null
}
