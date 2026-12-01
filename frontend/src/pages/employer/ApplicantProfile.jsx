import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../../api'
import { Avatar, ErrorNote, LevelPill, Loading, StatusPill } from '../../components/ui'
import { timeAgo, monthYear } from '../../utils/format'

// E4 Applicant Profile. the employer can only open students who applied to them
function ApplicantProfile() {
  const { applicationId } = useParams()
  const navigate = useNavigate()
  const [app, setApp] = useState(null)
  const [resume, setResume] = useState(null)
  const [error, setError] = useState('')
  const [resumeErr, setResumeErr] = useState('')

  async function load() {
    try {
      const a = await api(`/api/applications/${applicationId}`)
      setApp(a)
      api(`/api/resume/student/${a.studentId}`)
        .then(setResume)
        .catch((e) => setResumeErr(e.message))
    } catch (e) {
      setError(e.message)
    }
  }
  useEffect(() => {
    load()
  }, [applicationId])

  async function act(what) {
    try {
      await api(`/api/applications/${applicationId}/${what}`, { method: 'PATCH' })
      await load()
    } catch (e) {
      setError(e.message)
    }
  }

  if (error && !app)
    return (
      <>
        <Link to="/employer/applicants" className="back">
          ‹ Back to applicants
        </Link>
        <ErrorNote text={error} />
      </>
    )
  if (!app) return <Loading />

  return (
    <>
      <button className="back link" onClick={() => navigate(`/employer/jobs/${app.jobId}/applicants`)}>
        ‹ Back to applicants
      </button>
      <ErrorNote text={error} />
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 18 }}>
        <Avatar name={app.studentName} size="lg" />
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: 26 }}>{app.studentName}</h1>
          <p style={{ fontSize: 13, margin: '4px 0' }}>
            Applied for {app.jobTitle} · {timeAgo(app.appliedDate)}
          </p>
          <p className="hint">
            {app.course} · {app.school}
          </p>
        </div>
        <StatusPill status={app.status} />
        {app.status === 'PENDING' && (
          <>
            <button className="btn gold" onClick={() => act('accept')}>
              Accept
            </button>
            <button className="btn danger" onClick={() => act('reject')}>
              Reject
            </button>
          </>
        )}
        {app.status === 'ACCEPTED' && (
          <button className="btn gold" onClick={() => act('complete')}>
            Mark completed
          </button>
        )}
        {app.status === 'COMPLETED' && (
          <Link to={`/employer/rate/${app.id}`} className="btn gold">
            Rate gig
          </Link>
        )}
      </div>

      {resumeErr && <ErrorNote text={`Resume not available: ${resumeErr}`} />}
      {resume && (
        <div className="grid-2" style={{ gridTemplateColumns: '1fr 300px' }}>
          <div className="stack">
            <div className="card">
              <h3 style={{ fontSize: 16 }}>About</h3>
              <p className="hint" style={{ lineHeight: 1.6 }}>
                {resume.course} student at {resume.school}. {resume.completedGigs} completed gig
                {resume.completedGigs === 1 ? '' : 's'}
                {resume.averageRating != null && `, ${resume.averageRating.toFixed(1)} ★ average`}.
              </p>
            </div>
            <div className="card">
              <h3 style={{ fontSize: 16 }}>Work history on UniEarn</h3>
              {resume.experiences.length === 0 && <p className="hint">No experience yet.</p>}
              {resume.experiences.map((x) => (
                <div className="list-row" key={x.id}>
                  <div className="grow">
                    <b>{x.jobTitle}</b>
                    <small>
                      {x.companyName} · {monthYear(x.startDate)} – {x.endDate ? monthYear(x.endDate) : 'Present'}
                    </small>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="card" style={{ alignSelf: 'start' }}>
            <h3>Verified skill badges</h3>
            {resume.badges.length === 0 && <p className="hint">No badges yet.</p>}
            {resume.badges.map((b) => (
              <div className="list-row" key={b.id}>
                <div className="grow">
                  <b style={{ fontSize: 13 }}>{b.skill}</b>
                  <small>
                    {b.averageRating.toFixed(1)} ★ · {b.completedGigs} gig{b.completedGigs === 1 ? '' : 's'}
                  </small>
                </div>
                <LevelPill level={b.level} />
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  )
}

export default ApplicantProfile
