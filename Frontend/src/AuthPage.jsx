import { useState } from 'react'
import {
  API_BASE_URL,
  readMutationResponse,
} from './useAuthSession'

function AuthPage({ onAuthenticated, notice }) {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  async function submitAuthForm(event) {
    event.preventDefault()
    if (submitting) {
      return
    }

    setSubmitting(true)
    setError('')
    setSuccessMessage('')
    try {
      const isRegistering = mode === 'register'
      const endpoint = isRegistering ? 'register' : 'login'
      const body = isRegistering
        ? { name: name.trim(), email: email.trim(), password }
        : { email: email.trim(), password }
      const response = await fetch(`${API_BASE_URL}/api/auth/${endpoint}`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const result = await readMutationResponse(
        response,
        isRegistering ? 'Unable to register.' : 'Unable to log in.',
      )

      if (isRegistering) {
        setMode('login')
        setPassword('')
        setSuccessMessage('Account created successfully. Please log in.')
        return
      }

      if (
        !result.data ||
        typeof result.data.name !== 'string'
      ) {
        throw new Error('The authentication response was invalid.')
      }

      onAuthenticated(result.data)
    } catch (requestError) {
      setError(requestError.message || 'Unable to log in.')
    } finally {
      setSubmitting(false)
    }
  }

  function changeMode(nextMode) {
    setMode(nextMode)
    setError('')
    setSuccessMessage('')
  }

  const message = successMessage || notice

  return (
    <main className="auth-screen">
      <section className="auth-card" aria-labelledby="auth-title">
        <div className="auth-brand" aria-label="Taskflow">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="m5 12.5 4.2 4.2L19 7"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span>Taskflow</span>
        </div>
        <p className="eyebrow">YOUR PERSONAL WORKSPACE</p>
        <h1 id="auth-title">
          {mode === 'login' ? 'Welcome back' : 'Create your account'}
        </h1>
        <p className="auth-description">
          {mode === 'login'
            ? 'Log in to pick up where you left off.'
            : 'Sign up to start organizing your tasks.'}
        </p>

        <div className="auth-tabs" role="tablist" aria-label="Account access">
          <button
            className={`auth-tab${mode === 'login' ? ' is-active' : ''}`}
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            onClick={() => changeMode('login')}
          >
            Login
          </button>
          <button
            className={`auth-tab${mode === 'register' ? ' is-active' : ''}`}
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            onClick={() => changeMode('register')}
          >
            Register
          </button>
        </div>

        {message && (
          <p className="auth-message auth-success" role="status">
            {message}
          </p>
        )}
        {error && (
          <p className="auth-message auth-error" role="alert">
            {error}
          </p>
        )}

        <form className="auth-form" onSubmit={submitAuthForm}>
          {mode === 'register' && (
            <label className="auth-field" htmlFor="auth-name">
              <span>Name</span>
              <input
                id="auth-name"
                name="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                disabled={submitting}
              />
            </label>
          )}
          <label className="auth-field" htmlFor="auth-email">
            <span>Email</span>
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              disabled={submitting}
            />
          </label>
          <label className="auth-field" htmlFor="auth-password">
            <span>Password</span>
            <input
              id="auth-password"
              name="password"
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              disabled={submitting}
            />
          </label>
          <button className="button button-primary auth-submit" type="submit" disabled={submitting}>
            {submitting
              ? mode === 'login' ? 'Logging in…' : 'Registering…'
              : mode === 'login' ? 'Log in' : 'Create account'}
          </button>
        </form>
      </section>
    </main>
  )
}

export default AuthPage
