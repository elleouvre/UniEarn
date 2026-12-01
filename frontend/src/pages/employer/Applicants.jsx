import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../../api'
import { Avatar, Empty, ErrorNote, Loading, Pill, StatusPill } from '../../components/ui'
import { timeAgo } from '../../utils/format'

const TABS = [
  ['ALL', 'All'],
  ['PENDING', 'New'],
  ['ACCEPTED', 'Accepted'],
  ['REJECTED', 'Rejected'],
  ['COMPLETED', 'Completed'],
]

// E3 Applicants of one job
function Applicants() {
  const { jobId } = useParams()
  const navigate = useNavigate()
  const [job, setJob] = useState(null)
  const [apps, setApps] = useState(null)
  const [resumes, setResumes] = useState({})
  const [rated, setRated] = useState({})
  const [tab, setTab] = useState('ALL')
  const [error, setError] = useState('')

  async function load() {
    try {
      const [j, list] = await Promise.all([api(`/api/jobs/${jobId}`), api(`/api/applications/job/${jobId}`)])
      setJob(j)
      setApps(list)
      // badges + rating of each applicant, and which finished gigs are already rated
      const res = await Promise.allSettled(list.map((a) => api(`/api/resume/student/${a.studentId}`)))
      const map = {}
      res.forEach((r, i) => r.status === 'fulfilled' && (map[list[i].studentId] = r.value))
      setResumes(map)
      const done = list.filter((a) => a.status === 'COMPLETED')
      const checks = await Promise.all(
        done.map((a) =>
          api(`/api/ratings/application/${a.id}`)
            .then(() => true)
            .catch(() => false),
        ),
      )
      setRated(Object.fromEntries(done.map((a, i) => [a.id, checks[i]])))
    } catch (e) {
      setError(e.message)
    }
  }
  useEffect(() => {
    load()
  }, [jobId])

  async function act(id, what) {
    try {
      await api(`/api/applications/${id}/${what}`, { method: 'PATCH' })
      await load()
    } catch (e) {
      setError(e.message)
    }
  }

  if (error && !apps) return <ErrorNote text={error} />
  if (!apps) return <Loading />
  const count = (s) => (s === 'ALL' ? apps.length : apps.filter((a) => a.status === s).length)
  const shown = tab === 'ALL' ? apps : apps.filter((a) => a.status === tab)

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Applicants: {job.title}</h1>
          <p>
            {job.companyName} · {job.location} · {apps.length} applicant{apps.length === 1 ? '' : 's'}
          </p>
        </div>
      </div>
      <ErrorNote text={error} />
      <div className="chips" style={{ marginBottom: 18 }}>
        {TABS.map(([k, l]) => (
          <button key={k} className={`chip ${tab === k ? 'on' : ''}`} onClick={() => setTab(k)}>
            {l} &nbsp;{count(k)}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <Empty title="No applicants here" />
      ) : (
        shown.map((a) => {
          const r = resumes[a.studentId]
          const top = r?.badges?.[0]
          return (
            <div className="job" key={a.id} style={{ cursor: 'default' }}>
              <Avatar name={a.studentName} />
              <div className="info">
                <h3>
                  {a.studentName} &nbsp;
                  <StatusPill status={a.status} />{' '}
                  <span className="hint" style={{ fontWeight: 400 }}>
                    Applied {timeAgo(a.appliedDate)}
                  </span>
                </h3>
                <div className="tags" style={{ marginTop: 6 }}>
                  <span className="tag">
                    {a.course} · {a.school}
                  </span>
                  {top ? (
                    <Pill color={top.level.toLowerCase()}>
                      {top.skill} · {top.level.charAt(0) + top.level.slice(1).toLowerCase()}
                    </Pill>
                  ) : (
                    <Pill color="gray">No badges yet</Pill>
                  )}
                  <span className="hint">
                    {r?.averageRating != null
                      ? `${r.averageRating.toFixed(1)} ★ · ${r.completedGigs} gigs`
                      : 'No rated gigs'}
                  </span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn small" onClick={() => navigate(`/employer/applicants/${a.id}`)}>
                  View profile
                </button>
                {a.status === 'PENDING' && (
                  <>
                    <button className="btn gold small" onClick={() => act(a.id, 'accept')}>
                      Accept
                    </button>
                    <button className="btn danger small" onClick={() => act(a.id, 'reject')}>
                      Reject
                    </button>
                  </>
                )}
                {a.status === 'ACCEPTED' && (
                  <button className="btn gold small" onClick={() => act(a.id, 'complete')}>
                    Mark completed
                  </button>
                )}
                {a.status === 'COMPLETED' &&
                  (rated[a.id] ? (
                    <Pill color="green">Rated</Pill>
                  ) : (
                    <Link to={`/employer/rate/${a.id}`} className="btn gold small">
                      Rate gig
                    </Link>
                  ))}
              </div>
            </div>
          )
        })
      )}
    </>
  )
}

export default Applicants
