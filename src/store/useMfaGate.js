import { useState, useEffect, useCallback } from 'react'
import { supabase } from '#lib/supabase'

/** Return the user's verified TOTP factor, if any. */
export async function getVerifiedTotpFactor() {
  const { data: factors, error } = await supabase.auth.mfa.listFactors()
  if (error) throw error
  // `all` holds verified AND unverified; only verified factors can be challenged.
  const verified = (factors?.all || []).filter(
    (f) => f.factor_type === 'totp' && f.status === 'verified',
  )
  return verified[0] || null
}

/**
 * Determines the current MFA gate state for a signed-in session.
 *
 * status:
 *  - 'disabled'  → Supabase not configured (local preview mode), no MFA needed
 *  - 'loading'   → still checking assurance level / factors
 *  - 'enroll'    → no verified TOTP factor yet → force enrolment
 *  - 'challenge' → verified factor exists but session is AAL1 → require code
 *  - 'verified'  → session is AAL2 → allow access
 */
export function useMfaGate(session, isSupabaseConfigured) {
  const [state, setState] = useState({ status: 'loading', factorId: null })

  const check = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase || !session) {
      setState({ status: 'disabled', factorId: null })
      return
    }

    setState((prev) => ({ ...prev, status: 'loading' }))

    try {
      const { data: aal, error: aalError } =
        await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
      if (aalError) throw aalError

      if (aal?.currentLevel === 'aal2') {
        setState({ status: 'verified', factorId: null })
        return
      }

      // Session is AAL1 — is there a verified TOTP factor to challenge?
      const totp = await getVerifiedTotpFactor()
      if (totp) {
        setState({ status: 'challenge', factorId: totp.id })
      } else {
        // No verified factor → admin must enrol (we enforce 2FA for the CMS)
        setState({ status: 'enroll', factorId: null })
      }
    } catch {
      // Fall back to enrolment so a failure never silently grants access
      setState({ status: 'enroll', factorId: null })
    }
  }, [session, isSupabaseConfigured])

  useEffect(() => {
    // run asynchronously so we don't setState synchronously within the effect
    let active = true
    ;(async () => {
      if (!active) return
      await check()
    })()
    return () => {
      active = false
    }
  }, [check])

  return { ...state, recheck: check }
}