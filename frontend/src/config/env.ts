/**
 * Public frontend environment configuration.
 *
 * SECURITY: Only public/publishable keys may ever be read here.
 * Never add Supabase service-role/secret keys, DATABASE_URL, or JWT secrets.
 */

const PLACEHOLDER_MARKERS = [
  'your_project_ref',
  'your-project-ref',
  'your_supabase_publishable_key',
  'your-supabase-publishable-key',
  'your_anon_key',
  'replace_me',
]

export interface SupabasePublicConfig {
  url: string
  publishableKey: string
}

function hasPlaceholder(value: string): boolean {
  const lowered = value.toLowerCase()
  return PLACEHOLDER_MARKERS.some((marker) => lowered.includes(marker))
}

function normalizeSupabaseBaseUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim().replace(/\/+$/, '')
  if (!trimmed) return ''
  try {
    const parsed = new URL(trimmed)
    const path = parsed.pathname.replace(/\/+$/, '')
    if (path === '/rest/v1') {
      return `${parsed.protocol}//${parsed.host}`
    }
    return trimmed
  } catch {
    return trimmed
  }
}

export function getSupabaseConfig(): SupabasePublicConfig | null {
  const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? ''
  const rawKey =
    (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) ?? ''

  const url = normalizeSupabaseBaseUrl(rawUrl)
  const publishableKey = rawKey.trim()

  if (!url || !publishableKey) return null
  if (hasPlaceholder(url) || hasPlaceholder(publishableKey)) return null

  return { url, publishableKey }
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null
}

export function getApiBaseUrl(): string {
  const raw = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? ''
  const trimmed = raw.trim().replace(/\/+$/, '')
  return trimmed || 'http://127.0.0.1:8000'
}
