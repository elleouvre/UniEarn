import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../../api'
import { Avatar, BadgeCircle, ErrorNote, Loading, Modal, OkNote, StatusPill } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import useFetch from '../../utils/useFetch'
import { shortDate } from '../../utils/format'

// F2.1 Profile
function Profile() {
  const { user, refreshUser, logout } = useAuth()
  const navigate = useNavigate()
  const apps = useFetch('/api/applications/mine')
  const badges = useFetch('/api/badges/mine')
  const [modal, setModal] = useState('') // "edit" | "password" | "delete"
  const [form, setForm] = useState({ name: user.name, school: user.school || '', course: user.course || '' })
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' })
  const [msg, setMsg] = useState('')
  const [ok, setOk] = useState('')

  const close = () => {
    setModal('')
    setMsg('')
  }

  async function saveProfile(e) {
    e.preventDefault()
    try {
      await api('/api/users/me', { method: 'PUT', body: form })
      await refreshUser()
      setOk('Profile updated')
      close()
    } catch (err) {
      setMsg(err.message)
    }
  }
  async function savePassword(e) {
    e.preventDefault()
    try {
      await api('/api/users/me/password', { method: 'PUT', body: pw })
      setPw({ currentPassword: '', newPassword: '' })
      setOk('Password changed')
      close()
    } catch (err) {
      setMsg(err.message)
    }
  }
  async function deleteAccount() {
    try {
      await api('/api/users/me', { method: 'DELETE' })
      logout()
      navigate('/')
    } catch (err) {
      setMsg(err.message)
    }
  }

  if (apps.loading || badges.loading) return <Loading />
  const bs = badges.data || []

  return (
    <>
      <div className="banner" />
      <div className="profile-head">
        <Avatar name={user.name} size="lg" />
        <div className="who">
          <h1>{user.name}</h1>
          <p>
            {user.course} student · {user.school}
          </p>
          <p className="hint">{user.email}</p>
        </div>
        <div className="actions">
          <Link to="/student/resume" className="btn gold">
            View resume
          </Link>
          <Link to="/student/settings" className="btn">
            Settings
          </Link>
        </div>
      </div>
      <OkNote text={ok} />
      <ErrorNote text={apps.error || badges.error} />

      <div className="grid-2" style={{ marginTop: 20, gridTemplateColumns: '1fr 300px' }}>
        <div className="card">
          <div className="section-title">
            <h3 style={{ margin: 0, fontSize: 16 }}>Recent applications</h3>
            <Link to="/student/applications" className="link">
              View all
            </Link>
          </div>
          {(apps.data || []).length === 0 && <p className="hint">You have not applied to any job yet.</p>}
          {(apps.data || []).slice(0, 4).map((a) => (
            <div className="list-row" key={a.id}>
              <span className="avatar square">{a.jobTitle.charAt(0)}</span>
              <div className="grow">
                <b>{a.jobTitle}</b>
                <small>{a.companyName}</small>
              </div>
              <div style={{ textAlign: 'right' }}>
                <StatusPill status={a.status} />
                <small style={{ display: 'block', marginTop: 4 }}>{shortDate(a.appliedDate)}</small>
              </div>
            </div>
          ))}
        </div>

        <div className="stack">
          <div className="card">
            <h3>About</h3>
            <p className="hint" style={{ lineHeight: 1.6 }}>
              {user.course} student at {user.school}, looking for part-time work that fits my class schedule.
            </p>
          </div>
          <div className="card">
            <h3>Skills</h3>
            {bs.length === 0 ? (
              <p className="hint">Skills appear here as you earn badges.</p>
            ) : (
              <div className="chips">
                {bs.map((b) => (
                  <span className="tag" key={b.id}>
                    {b.skill}
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="card">
            <h3>Skill badges</h3>
            {bs.length === 0 ? (
              <p className="hint">No badges yet. Finish a gig and get rated 4 or higher.</p>
            ) : (
              <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                {bs.slice(0, 3).map((b) => (
                  <div key={b.id} style={{ textAlign: 'center', fontSize: 11, color: 'var(--muted)', width: 72 }}>
                    <BadgeCircle badge={b} size="sm" />
                    <div style={{ marginTop: 4 }}>{b.skill}</div>
                  </div>
                ))}
              </div>
            )}
            <Link to="/student/badges" className="link" style={{ display: 'inline-block', marginTop: 12 }}>
              View all badges ›
            </Link>
          </div>
          <div className="card">
            <h3>Account</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn" onClick={() => setModal('edit')}>
                Edit profile
              </button>
              <button className="btn" onClick={() => setModal('password')}>
                Change password
              </button>
              <button className="btn danger" onClick={() => setModal('delete')}>
                Delete account
              </button>
            </div>
          </div>
        </div>
      </div>

      {modal === 'edit' && (
        <Modal title="Edit profile" onClose={close}>
          <form onSubmit={saveProfile}>
            <ErrorNote text={msg} />
            <div className="field">
              <label>Full name</label>
              <input
                className="input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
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
            <div className="actions">
              <button className="btn gold">Save changes</button>
              <button type="button" className="btn" onClick={close}>
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}
      {modal === 'password' && (
        <Modal title="Change password" onClose={close}>
          <form onSubmit={savePassword}>
            <ErrorNote text={msg} />
            <div className="field">
              <label>Current password</label>
              <input
                className="input"
                type="password"
                value={pw.currentPassword}
                onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })}
                required
              />
            </div>
            <div className="field">
              <label>New password</label>
              <input
                className="input"
                type="password"
                placeholder="At least 8 characters"
                value={pw.newPassword}
                onChange={(e) => setPw({ ...pw, newPassword: e.target.value })}
                required
              />
            </div>
            <div className="actions">
              <button className="btn gold">Change password</button>
              <button type="button" className="btn" onClick={close}>
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}
      {modal === 'delete' && (
        <Modal title="Delete your account?" onClose={close}>
          <p className="hint" style={{ marginBottom: 14, lineHeight: 1.6 }}>
            This removes your profile, applications, saved jobs, classes, ratings and badges. It cannot be undone.
          </p>
          <ErrorNote text={msg} />
          <div className="actions">
            <button className="btn danger" onClick={deleteAccount}>
              Yes, delete
            </button>
            <button className="btn" onClick={close}>
              Cancel
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}

export default Profile
