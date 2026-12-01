import { useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthShell from '../../components/AuthShell'

function CheckEmail() {
  const navigate = useNavigate()
  const email = useLocation().state?.email || 'you@school.edu.ph'
  const [code, setCode] = useState(['', '', '', '', '', ''])
  const refs = useRef([])

  function change(i, v) {
    const d = v.replace(/\D/g, '').slice(-1)
    const next = [...code]
    next[i] = d
    setCode(next)
    if (d && i < 5) refs.current[i + 1]?.focus()
  }

  return (
    <AuthShell>
      <Link to="/forgot-password" className="back">
        ‹ Back
      </Link>
      <h1>Check your email</h1>
      <p className="lead">We sent a 6-digit code to {email}. It expires in 10 minutes.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          navigate('/reset-password')
        }}
      >
        <div className="code-boxes">
          {code.map((c, i) => (
            <input
              key={i}
              ref={(el) => (refs.current[i] = el)}
              value={c}
              inputMode="numeric"
              maxLength={1}
              onChange={(e) => change(i, e.target.value)}
              onKeyDown={(e) => e.key === 'Backspace' && !c && i > 0 && refs.current[i - 1]?.focus()}
            />
          ))}
        </div>
        <button className="btn gold block" disabled={code.some((c) => !c)}>
          Verify code
        </button>
      </form>
      <p className="hint" style={{ marginTop: 16 }}>
        Didn't get it?{' '}
        <button className="link" type="button" onClick={() => setCode(['', '', '', '', '', ''])}>
          Resend code
        </button>
      </p>
    </AuthShell>
  )
}

export default CheckEmail
