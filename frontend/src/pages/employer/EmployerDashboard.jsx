import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Avatar, ErrorNote, Loading, Pill, StatusPill } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import { loadEmployerData, unratedGigs } from '../../utils/employerData'
import { timeAgo } from '../../utils/format'

const greeting = () => {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

// E1 Employer Dashboard
function EmployerDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [d, setD] = useState(null)
  const [toRate, setToRate] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    loadEmployerData()
      .then(async (data) => {
        setD(data)
        setToRate(await unratedGigs(data.apps))
      })
      .catch((e) => setError(e.message))
  }, [])

  if (error) return <ErrorNote text={error} />
  if (!d) return <Loading />

  const active = d.jobs.filter((j) => j.status === 'OPEN')
  const newApps = d.apps.filter((a) => a.status === 'PENDING')
  const hired = d.apps.filter((a) => a.status === 'ACCEPTED' || a.status === 'COMPLETED')

  return (
    <>
      <div className="page-head">
        <div>
          <h1>
            {greeting()}, {user.companyName || user.name}
          </h1>
          <p>
            You have {newApps.length} new applicant{newApps.length === 1 ? '' : 's'} waiting.
          </p>
        </div>
        <Link to="/employer/post" className="btn gold">
          Post a job
        </Link>
      </div>

      <div className="stats">
        <div className="stat">
          <small>Active listings</small>
          <b>{active.length}</b>
          <span>{d.jobs.length - active.length} closed</span>
        </div>
        <div className="stat">
          <small>New applicants</small>
          <b>{newApps.length}</b>
          <span>across {new Set(newApps.map((a) => a.jobId)).size} job(s)</span>
        </div>
        <div className="stat">
          <small>Hired</small>
          <b>{hired.length}</b>
          <span>accepted or completed</span>
        </div>
        <div className="stat">
          <small>Gigs to rate</small>
          <b>{toRate.length}</b>
          <span>completed, not rated</span>
        </div>
      </div>

      <div className="grid-2" style={{ gridTemplateColumns: '1fr 300px' }}>
        <div className="stack">
          <div className="card">
            <h3 style={{ fontSize: 16 }}>Recent applicants</h3>
            {d.apps.length === 0 && <p className="hint">No applicants yet.</p>}
            {[...d.apps]
              .sort((a, b) => b.id - a.id)
              .slice(0, 4)
              .map((a) => (
                <div className="list-row" key={a.id}>
                  <Avatar name={a.studentName} />
                  <div className="grow">
                    <b>{a.studentName}</b>
                    <small>
                      {a.jobTitle} · {timeAgo(a.appliedDate)}
                    </small>
                  </div>
                  <StatusPill status={a.status} />
                  <button className="btn small" onClick={() => navigate(`/employer/applicants/${a.id}`)}>
                    Review
                  </button>
                </div>
              ))}
          </div>

          <div className="card">
            <h3 style={{ fontSize: 16 }}>Gigs to rate</h3>
            {toRate.length === 0 && <p className="hint">Nothing to rate right now.</p>}
            {toRate.map((a) => (
              <div className="list-row" key={a.id}>
                <Avatar name={a.studentName} />
                <div className="grow">
                  <b>{a.studentName}</b>
                  <small>{a.jobTitle} · completed gig</small>
                </div>
                <button className="btn gold small" onClick={() => navigate(`/employer/rate/${a.id}`)}>
                  Rate gig
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="stack">
          <div className="card">
            <h3 style={{ fontSize: 16 }}>Your listings</h3>
            {d.jobs.length === 0 && <p className="hint">You have not posted a job yet.</p>}
            {d.jobs.slice(0, 6).map((j) => (
              <Link to={`/employer/jobs/${j.id}/applicants`} className="list-row" key={j.id}>
                <div className="grow">
                  <b style={{ fontSize: 13 }}>{j.title}</b>
                  <small>{(d.byJob[j.id] || []).length} applicants</small>
                </div>
                <StatusPill status={j.status} />
              </Link>
            ))}
          </div>
          {user.verified ? (
            <div className="note green">
              <h4>Verified employer</h4>
              <p>Your listings show a verified label, which builds trust with students.</p>
            </div>
          ) : (
            <div className="note">
              <h4>Get verified</h4>
              <p>Verified employers get a label on every listing.</p>
              <Link to="/employer/company" className="link" style={{ marginTop: 8, display: 'inline-block' }}>
                Request verification ›
              </Link>
            </div>
          )}
        </div>
      </div>
      {!user.verified && <Pill color="gray">Not verified yet</Pill>}
    </>
  )
}

export default EmployerDashboard
