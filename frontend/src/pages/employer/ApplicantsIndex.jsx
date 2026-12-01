import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Empty, ErrorNote, Loading, StatusPill } from '../../components/ui'
import { loadEmployerData } from '../../utils/employerData'

// the Applicants link in the sidebar: pick a job to see its applicants
function ApplicantsIndex() {
  const [d, setD] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    loadEmployerData()
      .then(setD)
      .catch((e) => setError(e.message))
  }, [])
  if (error) return <ErrorNote text={error} />
  if (!d) return <Loading />
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Applicants</h1>
          <p>Choose a job to review its applicants.</p>
        </div>
      </div>
      {d.jobs.length === 0 ? (
        <Empty title="No jobs yet" text="Post a job to start getting applicants." />
      ) : (
        d.jobs.map((j) => (
          <Link to={`/employer/jobs/${j.id}/applicants`} className="job" key={j.id} style={{ display: 'flex' }}>
            <div className="info">
              <h3>{j.title}</h3>
              <div className="sub">{j.location}</div>
            </div>
            <div className="side">
              <StatusPill status={j.status} />
              <span className="posted">{(d.byJob[j.id] || []).length} applicants</span>
            </div>
          </Link>
        ))
      )}
    </>
  )
}

export default ApplicantsIndex
