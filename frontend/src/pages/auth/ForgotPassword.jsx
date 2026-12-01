import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthShell from '../../components/AuthShell'

// NOTE: the backend has no reset endpoint yet, so this flow is screens only (no email is sent)
function ForgotPassword() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  return (
    <AuthShell>
      <Link to="/login" className="back">
        ‹ Back to log in
      </Link>
      <h1>Forgot password?</h1>
      <p className="lead">Enter the school email linked to your account and we'll send you a 6-digit code.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          navigate('/check-email', { state: { email } })
        }}
      >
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
        <button className="btn gold block">Send reset code</button>
      </form>
    </AuthShell>
  )
}

export default ForgotPassword
