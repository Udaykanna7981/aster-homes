import { useEffect, useState } from 'react'
import { AlertCircle, CheckCircle2, ShieldCheck, X } from 'lucide-react'
import { isSupabaseConfigured, supabase } from '../services/supabase.js'

export default function AuthModal({ isOpen, onClose }) {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [noticeMessage, setNoticeMessage] = useState('')

  useEffect(() => {
    if (!isOpen) {
      setPassword('')
      setErrorMessage('')
      setNoticeMessage('')
      setSubmitting(false)
      return undefined
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  function switchMode(nextMode) {
    setMode(nextMode)
    setErrorMessage('')
    setNoticeMessage('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    setErrorMessage('')
    setNoticeMessage('')

    if (!isSupabaseConfigured || !supabase) {
      setErrorMessage(
        'Supabase Auth is not configured yet. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in client/.env.',
      )
      return
    }

    const trimmedEmail = email.trim()
    const trimmedName = name.trim()

    if (mode === 'signup' && trimmedName.length < 2) {
      setErrorMessage('Please enter your full name (at least 2 characters).')
      return
    }

    setSubmitting(true)
    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            data: {
              full_name: trimmedName,
            },
          },
        })

        if (error) {
          setErrorMessage(error.message || 'Unable to create your account.')
          return
        }

        // Supabase returns empty identities when an account already exists and email confirmation is enabled.
        if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          setErrorMessage('An account with this email is already registered. Please log in instead.')
          return
        }

        setPassword('')

        if (data?.session) {
          onClose()
        } else {
          setNoticeMessage(
            'Account created! Check your email inbox to confirm your address before logging in.',
          )
        }
        return
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      })

      if (error) {
        setErrorMessage(error.message || 'Invalid email or password.')
        return
      }

      setPassword('')
      onClose()
    } catch {
      setErrorMessage('Unable to reach authentication service. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sign in dialog"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-muted transition hover:bg-ivory hover:text-ink"
        >
          <X className="h-5 w-5" />
        </button>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-teal/25 bg-teal/10 px-3 py-1 text-xs font-semibold text-teal-dark">
          <ShieldCheck className="h-3.5 w-3.5 text-teal" />
          Aster Homes Account
        </span>

        <h2 id="auth-modal-title" className="mt-3 text-xl font-bold text-navy">
          {mode === 'login' ? 'Welcome back to Aster Homes' : 'Create your Aster Homes account'}
        </h2>
        <p className="mt-1 text-xs text-muted">
          Sign in with your email and password to publish listings and manage your session.
        </p>

        <div className="mt-4 grid grid-cols-2 rounded-xl border border-border bg-ivory p-1">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              mode === 'login'
                ? 'bg-card text-teal-dark shadow-xs ring-1 ring-teal/20'
                : 'text-muted hover:text-navy'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => switchMode('signup')}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              mode === 'signup'
                ? 'bg-card text-teal-dark shadow-xs ring-1 ring-teal/20'
                : 'text-muted hover:text-navy'
            }`}
          >
            Sign Up
          </button>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {noticeMessage && (
          <div
            role="status"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-teal/30 bg-teal/10 p-3 text-xs font-medium text-navy"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
            <span>{noticeMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          {mode === 'signup' && (
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-ink">Full Name</span>
              <input
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aarav Sharma"
                className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-muted focus:border-teal"
              />
            </label>
          )}
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-ink">Email Address</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-muted focus:border-teal"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-ink">Password</span>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-muted focus:border-teal"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-navy px-4 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-navy-hover disabled:opacity-60"
          >
            {submitting
              ? mode === 'login'
                ? 'Signing in...'
                : 'Creating account...'
              : mode === 'login'
                ? 'Continue to Aster Homes'
                : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  )
}
