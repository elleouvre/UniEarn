import { useNavigate } from 'react-router-dom'
import { api } from '../../api'
import { Empty, ErrorNote, Loading, Pill } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import useFetch from '../../utils/useFetch'
import { timeAgo } from '../../utils/format'

const LABEL = { NEW_JOB: 'New job', APPLICATION_UPDATE: 'Application', BADGE: 'Badge', VERIFICATION: 'Verification' }
const COLOR = { NEW_JOB: 'green', APPLICATION_UPDATE: 'yellow', BADGE: 'gold', VERIFICATION: 'gray' }

// notifications for both students and employers (backend is ready, the page is not in the Figma file)
function Notifications() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { data, loading, error, reload } = useFetch('/api/notifications')

  async function open(n) {
    if (!n.read) await api(`/api/notifications/${n.id}/read`, { method: 'PATCH' }).catch(() => {})
    if (n.type === 'BADGE') navigate('/student/badge-earned')
    else if (n.type === 'NEW_JOB') navigate('/student/jobs')
    else if (n.type === 'APPLICATION_UPDATE')
      navigate(user.role === 'EMPLOYER' ? '/employer/applicants' : '/student/applications')
    else navigate(user.role === 'EMPLOYER' ? '/employer/company' : '/student')
  }
  async function readAll() {
    await api('/api/notifications/read-all', { method: 'PATCH' })
    window.location.reload()
  }
  async function remove(e, id) {
    e.stopPropagation()
    await api(`/api/notifications/${id}`, { method: 'DELETE' })
    reload()
  }

  if (loading) return <Loading />
  const list = data || []
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Notifications</h1>
          <p>{list.filter((n) => !n.read).length} unread</p>
        </div>
        <button className="btn" onClick={readAll} disabled={list.every((n) => n.read)}>
          Mark all as read
        </button>
      </div>
      <ErrorNote text={error} />
      {list.length === 0 ? (
        <Empty title="You're all caught up" text="New updates will show here." />
      ) : (
        <div className="card" style={{ padding: '6px 20px' }}>
          {list.map((n) => (
            <div
              className="list-row"
              key={n.id}
              style={{ cursor: 'pointer', opacity: n.read ? 0.65 : 1 }}
              onClick={() => open(n)}
            >
              <Pill color={COLOR[n.type] || 'gray'}>{LABEL[n.type] || n.type}</Pill>
              <div className="grow">
                <b style={{ fontWeight: n.read ? 500 : 700 }}>{n.message}</b>
                <small>{timeAgo(n.createdAt)}</small>
              </div>
              <button className="link red" onClick={(e) => remove(e, n.id)}>
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  )
}

export default Notifications
