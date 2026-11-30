import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../api'
import { Avatar, Empty, ErrorNote, Loading, Pill } from '../../components/ui'
import useFetch from '../../utils/useFetch'
import { peso, timeAgo } from '../../utils/format'

// 7 Saved Jobs. a saved job whose job was closed counts as "closing soon" (backend has no deadline)
function SavedJobs() {
  const navigate = useNavigate()
  const { data, loading, error, reload } = useFetch('/api/saved-jobs')
  const [tab, setTab] = useState('ALL')
  const [msg, setMsg] = useState('')

  // fetch each job once to know if it fits the schedule
  const ids = useMemo(() => (data || []).map((s) => s.jobId), [data])
  const fits = useFetch(ids.length ? '/api/jobs' : null, { fitsMySchedule: true })
  const fitIds = new Set((fits.data || []).map((j) => j.id))

  async function remove(e, id) {
    e.stopPropagation()
    try {
      await api(`/api/saved-jobs/${id}`, { method: 'DELETE' })
      reload()
    } catch (err) {
      setMsg(err.message)
    }
  }

  if (loading) return <Loading />
  const list = data || []
  const closing = list.filter((s) => s.jobStatus === 'CLOSED')
  const fitting = list.filter((s) => fitIds.has(s.jobId))
  const shown = tab === 'ALL' ? list : tab === 'CLOSING' ? closing : fitting

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Saved jobs</h1>
          <p>Jobs you bookmarked to apply to later.</p>
        </div>
      </div>
      <ErrorNote text={error || msg} />
      <div className="chips" style={{ marginBottom: 18 }}>
        <button className={`chip ${tab === 'ALL' ? 'on' : ''}`} onClick={() => setTab('ALL')}>
          All &nbsp;{list.length}
        </button>
        <button className={`chip ${tab === 'CLOSING' ? 'on' : ''}`} onClick={() => setTab('CLOSING')}>
          Closing soon &nbsp;{closing.length}
        </button>
        <button className={`chip ${tab === 'FITS' ? 'on' : ''}`} onClick={() => setTab('FITS')}>
          Fits my schedule &nbsp;{fitting.length}
        </button>
      </div>

      {shown.length === 0 ? (
        <Empty title="No saved jobs" text="Tap Save job on a job to keep it here." />
      ) : (
        shown.map((s) => (
          <div className="job" key={s.id} onClick={() => navigate(`/student/jobs/${s.jobId}`)}>
            <Avatar name={s.title} square />
            <div className="info">
              <h3>{s.title}</h3>
              <div className="sub">
                {s.companyName} · {s.location}
              </div>
              <div className="tags">
                {s.skill && <span className="tag">{s.skill}</span>}
                {s.schedule && <span className="tag">{s.schedule}</span>}
              </div>
            </div>
            <div className="side">
              <span className="pay">{peso(s.pay)}/hr</span>
              {s.jobStatus === 'CLOSED' ? (
                <Pill color="yellow">Closing soon</Pill>
              ) : (
                fitIds.has(s.jobId) && <Pill color="green">Fits your schedule</Pill>
              )}
              <span className="posted">Saved {timeAgo(s.savedDate)}</span>
              <button className="link red" onClick={(e) => remove(e, s.id)}>
                Remove
              </button>
            </div>
          </div>
        ))
      )}

      <div className="note">
        <h4>Apply before jobs close</h4>
        <p>Saved jobs that are closing soon are marked so you never miss a deadline.</p>
      </div>
    </>
  )
}

export default SavedJobs
