import { useState, useEffect } from 'react'
import { supabase } from '#lib/supabase'

/**
 * Enrollment must happen exactly once per attempt. React StrictMode invokes
 * effects twice in development, and a naive effect would (a) create two TOTP
 * factors and (b) race a "cleanup" step that could unenroll the factor whose
 * QR code is already on screen — which produces "invalid OTP" because the code
 * the user typed belongs to a secret that is no longer the active factor.
 *
 * A module-level in-flight promise guarantees a single cleanup + single enroll
 * shared by every caller, surviving StrictMode's mount/unmount/remount.
 */
let enrollInFlight = null

function startEnrollment() {
  if (enrollInFlight) return enrollInFlight

  enrollInFlight = (async () => {
    // Remove any orphaned unverified factors left by earlier aborted attempts.
    const { data: existing } = await supabase.auth.mfa.listFactors()
    const stale = (existing?.all || []).filter(
      (f) => f.factor_type === 'totp' && f.status === 'unverified',
    )
    if (stale.length) {
      await Promise.all(stale.map((f) => supabase.auth.mfa.unenroll({ factorId: f.id })))
    }

    const { data, error } = await supabase.auth.mfa.enroll({
      factorType: 'totp',
      friendlyName: `CMS · ${new Date().toISOString().slice(0, 10)}`,
    })
    if (error) throw error
    return data
  })()

  return enrollInFlight
}

function resetEnrollment() {
  enrollInFlight = null
}

/**
 * TOTP enrolment screen. Generates a QR code + secret, then challenges and
 * verifies the 6-digit code to upgrade the session to AAL2.
 */
export function MfaEnroll({ onVerified, onCancel }) {
  const [factor, setFactor] = useState(null) // { id, totp: { qr_code, secret, uri } }
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const data = await startEnrollment()
        if (active) setFactor(data)
      } catch (err) {
        if (active) setError(err.message)
      }
    })()
    return () => {
      // NOTE: do NOT reset/unenroll here — StrictMode's cleanup would wipe the
      // factor mid-enrollment. Resetting is handled on explicit cancel/verify.
      active = false
    }
  }, [])

  const handleEnable = async (e) => {
    e.preventDefault()
    if (!factor?.id || !code.trim()) return
    setError('')
    setBusy(true)
    try {
      const challenge = await supabase.auth.mfa.challenge({ factorId: factor.id })
      if (challenge.error) throw challenge.error

      const verify = await supabase.auth.mfa.verify({
        factorId: factor.id,
        challengeId: challenge.data.id,
        code: code.trim(),
      })
      if (verify.error) throw verify.error

      resetEnrollment()
      onVerified?.()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const handleCancel = async () => {
    const id = factor?.id
    resetEnrollment()
    if (id) {
      try {
        await supabase.auth.mfa.unenroll({ factorId: id })
      } catch {
        /* ignore cleanup failure */
      }
    }
    onCancel?.()
  }

  const qr = factor?.totp?.qr_code
  const secret = factor?.totp?.secret
  const uri = factor?.totp?.uri

  return (
    <div className="cms-auth">
      <div className="cms-auth__card cms-mfa">
        <h1>Set up two-factor authentication</h1>
        <p>
          Scan this QR code with an authenticator app (Google Authenticator, 1Password, Authy,
          etc.), then enter the 6-digit code to secure the CMS.
        </p>

        {error && <div className="cms-auth__err">{error}</div>}

        {qr ? (
          <div className="cms-mfa__qr-wrap">
            <img src={qr} alt="TOTP QR code" className="cms-mfa__qr" />
          </div>
        ) : (
          !error && <p className="cms-mfa__hint">Generating your QR code…</p>
        )}

        {secret && (
          <div className="cms-mfa__secret">
            <span className="cms-mfa__secret-label">Can't scan? Enter this key:</span>
            <code>{secret}</code>
            {uri && (
              <details className="cms-mfa__uri">
                <summary>Show otpauth URI</summary>
                <code>{uri}</code>
              </details>
            )}
          </div>
        )}

        <form className="cms-mfa__form" onSubmit={handleEnable}>
          <label>
            Verification code
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="123456"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              required
            />
          </label>
          <div className="cms-auth__actions">
            <button
              type="button"
              className="cms-btn cms-btn--ghost"
              onClick={handleCancel}
              disabled={busy}
            >
              ← Back
            </button>
            <button
              type="submit"
              className="cms-btn cms-btn--primary"
              disabled={busy || !factor?.id}
            >
              {busy ? 'Verifying…' : 'Enable 2FA'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

/**
 * TOTP challenge screen for a returning admin. Verifies the 6-digit code to
 * upgrade an existing AAL1 session to AAL2.
 */
export function MfaChallenge({ factorId, onVerified, onSignOut }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const handleVerify = async (e) => {
    e.preventDefault()
    if (!code.trim()) return
    setError('')
    setBusy(true)
    try {
      const challenge = await supabase.auth.mfa.challenge({ factorId })
      if (challenge.error) throw challenge.error

      const verify = await supabase.auth.mfa.verify({
        factorId,
        challengeId: challenge.data.id,
        code: code.trim(),
      })
      if (verify.error) throw verify.error

      onVerified?.()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="cms-auth">
      <form className="cms-auth__card cms-mfa" onSubmit={handleVerify}>
        <h1>Two-factor authentication</h1>
        <p>Enter the 6-digit code from your authenticator app to continue.</p>

        {error && <div className="cms-auth__err">{error}</div>}

        <label>
          Verification code
          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="123456"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            autoFocus
            required
          />
        </label>

        <div className="cms-auth__actions">
          {onSignOut && (
            <button
              type="button"
              className="cms-btn cms-btn--ghost"
              onClick={onSignOut}
              disabled={busy}
            >
              ← Sign out
            </button>
          )}
          <button type="submit" className="cms-btn cms-btn--primary" disabled={busy}>
            {busy ? 'Verifying…' : 'Verify'}
          </button>
        </div>
      </form>
    </div>
  )
}