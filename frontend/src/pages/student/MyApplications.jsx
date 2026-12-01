import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../api'
import TopSearch from '../../components/TopSearch'
import { Empty, ErrorNote, Loading, StatusPill } from '../../components/ui'
import useFetch from '../../utils/useFetch'
import { peso, shortDate } from '../../utils/format'

const TABS = [
  ['ALL', 'All'],
  ['PENDING', 'Pending'],
  ['ACCEPTED', 'Accepted'],
  ['REJECTED', 'Rejected'],
  ['COMPLETED', 'Completed'],
]

// F2.3 My Applications
function MyApplications() {
  const navigate = useNavigate()
  const { data: apps, loading, error, reload } = useFetch('/api/applications/mine')
  const [tab, setTab] = useState('ALL')
  const [jobs, setJobs] = useState({})
  const [msg, setMsg] = useState('')

  // the application only has the job id, so the location and pay come from the job itself
  useEffect(() => {
    if (!apps) return
    Promise.allSettled(apps.map((a) => api(`/api/jobs/${a.jobId}`))).then((res) => {
      const map = {}
      res.forEach((r, i) => r.status === 'fulfilled' && (map[apps[i].jobId] = r.value))
      setJobs(map)
    })
  }, [apps])

  async function withdraw(e, id) {
    e.stopPropagation()
    if (!window.confirm('Withdraw this application?')) return
    try {
      await api(`/api/applications/${id}`, { method: 'DELETE' })
      reload()
    } catch (err) {
      setMsg(err.message)
    }
  }

  if (loading) return <Loading />
  const list = apps || []
  const count = (s) => (s === 'ALL' ? list.length : list.filter((a) => a.status === s).length)
  const shown = tab === 'ALL' ? list : list.filter((a) => a.status === tab)
  const latest = list.find((a) => a.status === 'ACCEPTED')

  return (
    <>
      <div className="page-head">
        <div>
          <h1>My applications</h1>
          <p>Track every job you've applied to.</p>
        </div>
        <TopSearch />
      </div>
      <ErrorNote text={error || msg} />

      <div className="chips" style={{ marginBottom: 18 }}>
        {TABS.map(([k, label]) => (
          <button key={k} className={`chip ${tab === k ? 'on' : ''}`} onClick={() => setTab(k)}>
            {label} &nbsp;{count(k)}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <Empty title="Nothing here yet" text="Applications you send will show up in this list." />
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Job</th>
              <th>Employer</th>
              <th>Location</th>
              <th>Pay</th>
              <th>Applied</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {shown.map((a) => (
              <tr key={a.id} className="click" onClick={() => navigate(`/student/jobs/${a.jobId}`)}>
                <td>{a.jobTitle}</td>
                <td>{a.companyName}</td>
                <td>{jobs[a.jobId]?.location || '—'}</td>
                <td>{jobs[a.jobId] ? `${peso(jobs[a.jobId].pay)}/hr` : '—'}</td>
                <td>{shortDate(a.appliedDate)}</td>
                <td>
                  <StatusPill status={a.status} />
                </td>
                <td>
                  {a.status === 'PENDING' && (
                    <button className="link red" onClick={(e) => withdraw(e, a.id)}>
                      Withdraw
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="row" style={{ marginTop: 18 }}>
        {latest && (
          <div className="note">
            <h4>Latest good news</h4>
            <p>
              {latest.jobTitle} · {latest.companyName} accepted your application.
            </p>
          </div>
        )}
        <div className="card">
          <h3 style={{ marginBottom: 6 }}>Keep your availability updated</h3>
          <p className="hint">Employers see your free hours when you apply. Update your schedule each term.</p>
          <button className="link" style={{ marginTop: 8 }} onClick={() => navigate('/student/schedule')}>
            Open schedule ›
          </button>
        </div>
      </div>
    </>
  )
}

export default MyApplications
