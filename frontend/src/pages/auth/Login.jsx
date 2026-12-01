import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthShell from '../../components/AuthShell'
import { ErrorNote } from '../../components/ui'
import { useAuth, homeFor } from '../../context/AuthContext'

function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const user = await login(email, password)
      const from = location.state?.from
      navigate(from && from.startsWith(homeFor(user.role)) ? from : homeFor(user.role))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell>
      <h1>Welcome back</h1>
      <p className="lead">Log in to see jobs that fit your schedule.</p>
      <div className="seg">
        <span
          className="on"
          style={{ padding: 9, borderRadius: 8, textAlign: 'center', fontSize: 13, fontWeight: 600 }}
        >
          Log in
        </span>
        <Link to="/signup/student">Sign up</Link>
      </div>
      <form onSubmit={submit}>
        <ErrorNote text={error} />
        <div className="field">
          <label>School email</label>
          <input
            className="input"
            type="email"
            placeholder="you@school.edu.ph"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label>Password</label>
          <input
            className="input"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, fontSize: 12 }}>
          <label style={{ color: 'var(--muted)' }}>
            <input type="checkbox" /> Keep me logged in
          </label>
          <Link to="/forgot-password" style={{ fontWeight: 700 }}>
            Forgot password?
          </Link>
        </div>
        <button className="btn gold block" disabled={busy}>
          {busy ? 'Logging in...' : 'Log in'}
        </button>
      </form>
    </AuthShell>
  )
}

export default Login
