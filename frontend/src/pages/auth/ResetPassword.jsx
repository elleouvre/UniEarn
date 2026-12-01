import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AuthShell from '../../components/AuthShell'
import { ErrorNote } from '../../components/ui'

function ResetPassword() {
  const navigate = useNavigate()
  const [pw, setPw] = useState('')
  const [again, setAgain] = useState('')
  const [error, setError] = useState('')

  function submit(e) {
    e.preventDefault()
    if (pw.length < 8 || !/\d/.test(pw)) return setError('Use 8 or more characters with at least one number')
    if (pw !== again) return setError('The two passwords do not match')
    navigate('/password-updated')
  }

  return (
    <AuthShell>
      <h1>Create a new password</h1>
      <p className="lead">Choose a password you have not used before.</p>
      <form onSubmit={submit}>
        <ErrorNote text={error} />
        <div className="field">
          <label>New password</label>
          <input
            className="input"
            type="password"
            placeholder="At least 8 characters"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
          />
        </div>
        <div className="field">
          <label>Confirm password</label>
          <input
            className="input"
            type="password"
            placeholder="Re-enter your password"
            value={again}
            onChange={(e) => setAgain(e.target.value)}
          />
        </div>
        <p className="hint" style={{ marginBottom: 14 }}>
          Use 8 or more characters with at least one number.
        </p>
        <button className="btn gold block">Reset password</button>
      </form>
    </AuthShell>
  )
}

export default ResetPassword
