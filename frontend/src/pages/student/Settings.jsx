import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../../api'
import { ErrorNote, Loading, OkNote, Toggle } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import useFetch from '../../utils/useFetch'

// F2.2 Settings: account fields + the four notification / privacy toggles
function Settings() {
  const { user, refreshUser } = useAuth()
  const navigate = useNavigate()
  const { data, loading, error } = useFetch('/api/settings')
  const [s, setS] = useState(null)
  const [form, setForm] = useState({ name: user.name, school: user.school || '', course: user.course || '' })
  const [msg, setMsg] = useState('')
  const [ok, setOk] = useState('')

  useEffect(() => {
    if (data) setS(data)
  }, [data])

  async function save() {
    setMsg('')
    setOk('')
    try {
      await api('/api/users/me', { method: 'PUT', body: form })
      await api('/api/settings', { method: 'PUT', body: s }) // all four values are needed
      await refreshUser()
      setOk('Your changes are saved')
    } catch (e) {
      setMsg(e.message)
    }
  }

  if (loading || !s) return <Loading />
  const row = (key, title, sub) => (
    <div className="switch-row">
      <div>
        <b>{title}</b>
        <small>{sub}</small>
      </div>
      <Toggle on={s[key]} onChange={(v) => setS({ ...s, [key]: v })} label={title} />
    </div>
  )

  return (
    <>
      <Link to="/student/profile" className="back">
        ‹ Back to profile
      </Link>
      <h1 style={{ fontSize: 28, marginBottom: 18 }}>Settings</h1>
      <div className="card" style={{ maxWidth: 620 }}>
        <ErrorNote text={error || msg} />
        <OkNote text={ok} />
        <h3 style={{ fontSize: 16 }}>Account</h3>
        <div className="row">
          <div className="field">
            <label>Full name</label>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="field">
            <label>School email</label>
            <input className="input" value={user.email} disabled />
          </div>
        </div>
        <div className="row">
          <div className="field">
            <label>School</label>
            <input
              className="input"
              value={form.school}
              onChange={(e) => setForm({ ...form, school: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Course</label>
            <input
              className="input"
              value={form.course}
              onChange={(e) => setForm({ ...form, course: e.target.value })}
            />
          </div>
        </div>

        <h3 style={{ fontSize: 16, marginTop: 8 }}>Notifications</h3>
        {row('notifyNewJobs', 'New job matches', 'Get alerted when jobs fit your free hours')}
        {row('notifyApplicationUpdates', 'Application updates', 'Pending, accepted, or rejected')}
        {row('notifyBadges', 'Badge notifications', 'When you earn or level up a skill badge')}

        <h3 style={{ fontSize: 16, marginTop: 12 }}>Privacy</h3>
        {row('showProfileToEmployers', 'Show my resume to employers', 'Only employers you apply to can view it')}

        <div className="actions" style={{ display: 'flex', gap: 10, marginTop: 16 }}>
          <button className="btn gold" onClick={save}>
            Save changes
          </button>
          <button className="btn" onClick={() => navigate('/student/profile')}>
            Cancel
          </button>
        </div>
      </div>
    </>
  )
}

export default Settings
