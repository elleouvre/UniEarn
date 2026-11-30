import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../../api'
import { Avatar, ErrorNote, Loading, Pill } from '../../components/ui'
import useFetch from '../../utils/useFetch'
import { jobShift, peso, timeAgo } from '../../utils/format'

function JobDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: job, loading, error } = useFetch(`/api/jobs/${id}`)
  const saved = useFetch('/api/saved-jobs')
  const [mySaved, setMySaved] = useState(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  // is this job already in my saved list?
  useEffect(() => {
    if (saved.data) setMySaved(saved.data.find((s) => String(s.jobId) === String(id)) || false)
  }, [saved.data, id])

  async function apply() {
    setBusy(true)
    setMsg('')
    try {
      const app = await api('/api/applications', { method: 'POST', body: { jobId: Number(id) } })
      navigate('/student/applied', { state: { app, job } })
    } catch (e) {
      setMsg(e.message)
    } finally {
      setBusy(false)
    }
  }

  async function toggleSave() {
    setMsg('')
    try {
      if (mySaved) {
        await api(`/api/saved-jobs/${mySaved.id}`, { method: 'DELETE' })
        setMySaved(false)
      } else {
        setMySaved(await api('/api/saved-jobs', { method: 'POST', body: { jobId: Number(id) } }))
      }
    } catch (e) {
      setMsg(e.message)
    }
  }

  if (loading) return <Loading />
  if (error)
    return (
      <>
        <Link to="/student/jobs" className="back">
          ‹ Back to jobs
        </Link>
        <ErrorNote text={error} />
      </>
    )

  const closed = job.status === 'CLOSED'
  return (
    <>
      <p className="hint" style={{ marginBottom: 14 }}>
        <Link to="/student/jobs">Find jobs</Link> &nbsp;/&nbsp; {job.title}
      </p>

      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 20 }}>
        <Avatar name={job.title} square size="lg" />
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: 26 }}>{job.title}</h1>
          <p className="hint" style={{ margin: '4px 0 8px', fontSize: 13 }}>
            {job.companyName} · {job.location}
          </p>
          <div className="chips" style={{ gap: 6 }}>
            {job.employerVerified && <Pill color="green">Verified employer</Pill>}
            {job.schedule && <span className="tag">{job.schedule}</span>}
            {job.skill && <Pill color="yellow">Builds: {job.skill}</Pill>}
            {closed && <Pill color="gray">Closed</Pill>}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="serif" style={{ fontSize: 28 }}>
            {peso(job.pay)}/hr
          </div>
          <span className="hint">Posted {timeAgo(job.postedAt)}</span>
        </div>
      </div>

      <div className="grid-2" style={{ gridTemplateColumns: '1fr 300px' }}>
        <div className="card" style={{ minHeight: 320 }}>
          <h3 style={{ fontSize: 16 }}>About the role</h3>
          <p style={{ color: 'var(--muted)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{job.description}</p>
        </div>

        <div className="stack">
          <div className="card">
            <h3 style={{ fontSize: 16 }}>Schedule match</h3>
            {job.conflictsWithMySchedule === false && <Pill color="green">Fits your class schedule</Pill>}
            {job.conflictsWithMySchedule === true && <Pill color="red">Clashes with {job.conflictingClass}</Pill>}
            {job.conflictsWithMySchedule == null && <Pill color="gray">No shift times to compare</Pill>}
            <p className="hint" style={{ margin: '12px 0 16px', lineHeight: 1.6 }}>
              Shift: {jobShift(job)}
            </p>
            <ErrorNote text={msg} />
            <button className="btn gold block" onClick={apply} disabled={busy || closed} style={{ marginBottom: 10 }}>
              {closed ? 'Applications closed' : busy ? 'Sending...' : 'Apply now'}
            </button>
            <button className="btn block" onClick={toggleSave} disabled={mySaved === null}>
              {mySaved ? 'Remove from saved' : 'Save job'}
            </button>
          </div>
          {job.employerVerified && (
            <div className="note">
              <h4>Verified by UniEarn</h4>
              <p>This employer's identity and business details were checked before posting.</p>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export default JobDetails
