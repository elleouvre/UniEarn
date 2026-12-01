import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthShell from '../../components/AuthShell'
import { ErrorNote } from '../../components/ui'
import { useAuth, homeFor } from '../../context/AuthContext'

// shared sign up form. the role comes from the route (/signup/student or /signup/employer)
function SignUp({ role }) {
  const { register } = useAuth()
  const navigate = useNavigate()
  const isStudent = role === 'STUDENT'
  const [f, setF] = useState({
    name: '',
    email: '',
    password: '',
    school: '',
    course: '',
    companyName: '',
    address: '',
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (f.password.length < 8) return setError('Password must be at least 8 characters')
    setBusy(true)
    try {
      const body = isStudent
        ? { name: f.name, email: f.email, password: f.password, role, school: f.school, course: f.course }
        : { name: f.name, email: f.email, password: f.password, role, companyName: f.companyName, address: f.address }
      const user = await register(body)
      navigate(homeFor(user.role))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell>
      <h1>Create your account</h1>
      <p className="lead">
        {isStudent
          ? 'Join UniEarn and start finding work that fits your classes.'
          : 'Join UniEarn and start finding new hires that fit their classes.'}
      </p>
      <div className="seg">
        <Link to="/login">Log in</Link>
        <span
          className="on"
          style={{ padding: 9, borderRadius: 8, textAlign: 'center', fontSize: 13, fontWeight: 600 }}
        >
          Sign up
        </span>
      </div>
      <div className="role-pick">
        <button type="button" className={isStudent ? 'on' : ''} onClick={() => navigate('/signup/student')}>
          Student
        </button>
        <button type="button" className={!isStudent ? 'on' : ''} onClick={() => navigate('/signup/employer')}>
          Employer
        </button>
      </div>
      <form onSubmit={submit}>
        <ErrorNote text={error} />
        <div className="field">
          <label>Full name</label>
          <input className="input" placeholder="Juan Dela Cruz" value={f.name} onChange={set('name')} required />
        </div>
        <div className="field">
          <label>{isStudent ? 'School email' : 'Email'}</label>
          <input
            className="input"
            type="email"
            placeholder={isStudent ? 'you@school.edu.ph' : 'you@gmail.com'}
            value={f.email}
            onChange={set('email')}
            required
          />
        </div>
        {isStudent ? (
          <div className="row">
            <div className="field">
              <label>School</label>
              <input
                className="input"
                placeholder="University of Cebu"
                value={f.school}
                onChange={set('school')}
                required
              />
            </div>
            <div className="field">
              <label>Course</label>
              <input
                className="input"
                placeholder="BS Information Technology"
                value={f.course}
                onChange={set('course')}
                required
              />
            </div>
          </div>
        ) : (
          <div className="row">
            <div className="field">
              <label>Company name</label>
              <input
                className="input"
                placeholder="Bo's Coffee"
                value={f.companyName}
                onChange={set('companyName')}
                required
              />
            </div>
            <div className="field">
              <label>Address</label>
              <input className="input" placeholder="IT Park, Cebu City" value={f.address} onChange={set('address')} />
            </div>
          </div>
        )}
        <div className="field">
          <label>Password</label>
          <input
            className="input"
            type="password"
            placeholder="At least 8 characters"
            value={f.password}
            onChange={set('password')}
            required
          />
        </div>
        <button className="btn gold block" disabled={busy}>
          {busy ? 'Creating...' : 'Create account'}
        </button>
      </form>
    </AuthShell>
  )
}

export default SignUp
