import { Link, useNavigate } from 'react-router-dom'
import JobCard from '../../components/JobCard'
import TopSearch from '../../components/TopSearch'
import { ErrorNote, Loading } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import useFetch from '../../utils/useFetch'
import { DAYS, dayShort } from '../../utils/format'
import { dayGlance, freeHours } from '../../utils/schedule'

const greeting = () => {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const fits = useFetch('/api/jobs', { fitsMySchedule: true })
  const apps = useFetch('/api/applications/mine')
  const saved = useFetch('/api/saved-jobs')
  const sched = useFetch('/api/schedule')

  const classes = sched.data || []
  const pending = (apps.data || []).filter((a) => a.status === 'PENDING').length
  const accepted = (apps.data || []).filter((a) => a.status === 'ACCEPTED').length
  const firstName = (user?.name || '').split(' ')[0]

  if (fits.loading || apps.loading || saved.loading || sched.loading) return <Loading />

  return (
    <>
      <div className="page-head">
        <div>
          <h1>
            {greeting()}, {firstName}
          </h1>
          <p>
            {(fits.data || []).length} job{(fits.data || []).length === 1 ? '' : 's'} match your free hours this week.
          </p>
        </div>
        <TopSearch />
      </div>
      <ErrorNote text={fits.error || apps.error || saved.error || sched.error} />

      <div className="stats">
        <div className="stat">
          <small>Applications</small>
          <b>{(apps.data || []).length}</b>
          <span>{pending} pending</span>
        </div>
        <div className="stat">
          <small>Accepted</small>
          <b>{accepted}</b>
          <span>ready to start</span>
        </div>
        <div className="stat">
          <small>Saved jobs</small>
          <b>{(saved.data || []).length}</b>
          <span>bookmarked</span>
        </div>
        <div className="stat">
          <small>Free hours</small>
          <b>{freeHours(classes)} h</b>
          <span>this week</span>
        </div>
      </div>

      <div className="grid-2">
        <div>
          <div className="section-title">
            <h2 className="serif" style={{ fontFamily: 'Inter', fontSize: 17 }}>
              Jobs that fit your schedule
            </h2>
            <Link to="/student/jobs" className="link">
              View all
            </Link>
          </div>
          {(fits.data || []).length === 0 ? (
            <div className="card empty">
              <b>No matches yet.</b>
              <p style={{ marginTop: 6 }}>Add your classes in Schedule so we can match jobs to your free hours.</p>
              <button className="btn gold" style={{ marginTop: 12 }} onClick={() => navigate('/student/schedule')}>
                Add classes
              </button>
            </div>
          ) : (
            fits.data.slice(0, 5).map((j) => <JobCard key={j.id} job={j} />)
          )}
        </div>

        <div className="card">
          <h3>Your week at a glance</h3>
          {DAYS.slice(0, 5).map((d) => {
            const g = dayGlance(classes, d)
            return (
              <div className="list-row" key={d} style={{ padding: '7px 0', borderTop: 0 }}>
                <span className="avatar square" style={{ width: 36, height: 36, fontSize: 12, fontWeight: 600 }}>
                  {dayShort(d)}
                </span>
                <div className="grow">
                  <b style={{ fontSize: 12.5 }}>{g.top}</b>
                  <small style={{ color: 'var(--green)' }}>{g.bottom}</small>
                </div>
              </div>
            )
          })}
          <button className="btn block" style={{ marginTop: 10 }} onClick={() => navigate('/student/schedule')}>
            Edit availability
          </button>
        </div>
      </div>
    </>
  )
}

export default Dashboard
