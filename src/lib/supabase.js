import { createClient } from '@supabase/supabase-js'

/**
 * Single source of truth for the Supabase client used across the app
 * (public portfolio data reads + CMS auth/MFA + DB writes + storage).
 *
 * Supports both the newer publishable key and the legacy anon key so it works
 * regardless of which one is present in the environment:
 *   VITE_SUPABASE_URL               (required)
 *   VITE_SUPABASE_PUBLISHABLE_KEY   (preferred)  or
 *   VITE_SUPABASE_ANON_KEY          (legacy fallback)
 */
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey)

if (!isSupabaseConfigured) {
  // Helpful, non-fatal diagnostic so misconfiguration doesn't fail silently.
  // The site still runs in local preview mode without Supabase.
  console.warn(
    '[supabase] Not configured — set VITE_SUPABASE_URL and ' +
      'VITE_SUPABASE_PUBLISHABLE_KEY (or VITE_SUPABASE_ANON_KEY) in .env. ' +
      'Falling back to local preview mode.',
  )
}

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        // Persist the session so the CMS stays signed in across reloads, and
        // refresh the JWT automatically so the AAL2 (2FA) claim stays fresh.
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
        storageKey: 'maclifolio-auth',
      },
    })
  : null