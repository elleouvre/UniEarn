import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../api'
import { ErrorNote, Loading, Modal, OkNote, Pill, StatusPill } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import useFetch from '../../utils/useFetch'
import { timeAgo } from '../../utils/format'

// company details, the verification request, password and account deletion
function CompanyProfile() {
  const { user, refreshUser, logout } = useAuth()
  const navigate = useNavigate()
  const reqs = useFetch('/api/verification/mine')
  const [modal, setModal] = useState('')
  const [form, setForm] = useState({
    name: user.name,
    companyName: user.companyName || '',
    address: user.address || '',
  })
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' })
  const [info, setInfo] = useState('')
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
      setOk('Company details updated')
      close()
    } catch (err) {
      setMsg(err.message)
    }
  }
  async function savePassword(e) {
    e.preventDefault()
    try {
      await api('/api/users/me/password', { method: 'PUT', body: pw })
      setOk('Password changed')
      close()
    } catch (err) {
      setMsg(err.message)
    }
  }
  async function request(e) {
    e.preventDefault()
    try {
      await api('/api/verification', { method: 'POST', body: { businessInfo: info } })
      setInfo('')
      setOk('Verification request sent')
      close()
      reqs.reload()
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

  if (reqs.loading) return <Loading />
  const list = reqs.data || []
  const pending = list.find((r) => r.status === 'PENDING')

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Company profile</h1>
          <p>{user.email}</p>
        </div>
      </div>
      <OkNote text={ok} />
      <ErrorNote text={reqs.error} />
      <div className="grid-2" style={{ gridTemplateColumns: '1fr 320px' }}>
        <div className="stack">
          <div className="card">
            <h3 style={{ fontSize: 16 }}>Company</h3>
            <p style={{ fontSize: 18 }} className="serif">
              {user.companyName}
            </p>
            <p className="hint" style={{ margin: '4px 0 10px' }}>
              {user.address || 'No address added'}
            </p>
            {user.verified ? <Pill color="green">Verified employer</Pill> : <Pill color="gray">Not verified</Pill>}
          </div>
          <div className="card">
            <div className="section-title">
              <h3 style={{ margin: 0, fontSize: 16 }}>Verification</h3>
              {!user.verified && !pending && (
                <button className="btn gold small" onClick={() => setModal('verify')}>
                  Request verification
                </button>
              )}
            </div>
            {list.length === 0 && (
              <p className="hint">
                Send your business details and an admin will review them. Verified employers get a label on every job.
              </p>
            )}
            {list.map((r) => (
              <div className="list-row" key={r.id}>
                <div className="grow">
                  <b style={{ fontSize: 13 }}>{r.businessInfo}</b>
                  <small>
                    Sent {timeAgo(r.requestedAt)}
                    {r.adminNote && ` · Admin note: ${r.adminNote}`}
                  </small>
                </div>
                <StatusPill status={r.status} />
              </div>
            ))}
          </div>
        </div>
        <div className="card" style={{ alignSelf: 'start' }}>
          <h3>Account</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button className="btn" onClick={() => setModal('edit')}>
              Edit company details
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

      {modal === 'verify' && (
        <Modal title="Request verification" onClose={close}>
          <form onSubmit={request}>
            <ErrorNote text={msg} />
            <div className="field">
              <label>Business information</label>
              <textarea
                className="textarea"
                placeholder="Business name, registration number, how students can reach you..."
                value={info}
                onChange={(e) => setInfo(e.target.value)}
                maxLength={1000}
                required
              />
            </div>
            <div className="actions">
              <button className="btn gold">Send request</button>
              <button type="button" className="btn" onClick={close}>
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}
      {modal === 'edit' && (
        <Modal title="Edit company details" onClose={close}>
          <form onSubmit={saveProfile}>
            <ErrorNote text={msg} />
            <div className="field">
              <label>Contact name</label>
              <input
                className="input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div className="field">
              <label>Company name</label>
              <input
                className="input"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                required
              />
            </div>
            <div className="field">
              <label>Address</label>
              <input
                className="input"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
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
            This removes your company, jobs, applications and ratings. It cannot be undone.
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

export default CompanyProfile
