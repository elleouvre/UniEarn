import { Link, Navigate, useLocation } from 'react-router-dom'

// F3.1 shown right after POST /api/applications. opening it directly goes back to My Applications
function ApplicationSubmitted() {
  const state = useLocation().state
  if (!state?.app) return <Navigate to="/student/applications" replace />
  const { app, job } = state
  return (
    <div className="card center-card" style={{ maxWidth: 440, padding: 30 }}>
      <div className="big-check">✓</div>
      <h1>Application sent!</h1>
      <p>
        {app.companyName} received your application for {app.jobTitle}. We'll notify you when they respond.
      </p>
      <div className="note" style={{ margin: '18px 0', textAlign: 'left' }}>
        <h4>
          {app.jobTitle} · {app.companyName}
        </h4>
        <p>{[job?.skill, job?.location].filter(Boolean).join(' · ')}</p>
        <p style={{ marginTop: 6 }}>
          When this gig is completed, it is added to your resume automatically. You can edit it any time.
        </p>
      </div>
      <div className="actions">
        <Link to="/student/resume" className="btn gold">
          View my resume
        </Link>
        <Link to="/student/jobs" className="btn">
          Browse more jobs
        </Link>
      </div>
    </div>
  )
}

export default ApplicationSubmitted
