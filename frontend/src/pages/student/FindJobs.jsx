import { useMemo, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import JobCard from '../../components/JobCard'
import TopSearch from '../../components/TopSearch'
import { Empty, ErrorNote, Loading } from '../../components/ui'
import useFetch from '../../utils/useFetch'
import { bestMatch, readFilters, writeFilters } from '../../utils/jobFilters'
import FilterPanel from './FilterPanel'

// F1.1 Find Jobs. At /student/jobs/filter the filter panel (F1.2) is open on top of it.
function FindJobs() {
  const navigate = useNavigate()
  const panelOpen = useLocation().pathname.endsWith('/filter')
  const [params] = useSearchParams()
  const [q, setQ] = useState(params.get('q') || '')
  const [skill, setSkill] = useState('')

  const { data: jobs, loading, error } = useFetch('/api/jobs', { keyword: q, skill })
  const { data: all } = useFetch('/api/jobs')

  // quick chips come from the skills the open jobs really have
  const skills = useMemo(() => [...new Set((all || []).map((j) => j.skill).filter(Boolean))], [all])
  const sorted = useMemo(() => bestMatch(jobs || []), [jobs])
  const fitCount = sorted.filter((j) => j.conflictsWithMySchedule === false).length

  const search = (e) => {
    e.preventDefault()
    navigate(`/student/jobs/results?${writeFilters({ ...readFilters(new URLSearchParams()), q })}`)
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Find jobs</h1>
          <p>Part-time and freelance roles across Cebu City.</p>
        </div>
        <TopSearch />
      </div>

      <form onSubmit={search} style={{ display: 'flex', gap: 12, marginBottom: 18 }}>
        <input
          className="input"
          placeholder="Search by job title, company, or keyword"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <button type="button" className="btn" onClick={() => navigate('/student/jobs/filter')}>
          Filters
        </button>
        <button className="btn navy">Search</button>
      </form>

      <div className="chips" style={{ marginBottom: 20 }}>
        <button className={`chip ${skill === '' ? 'on' : ''}`} onClick={() => setSkill('')}>
          All
        </button>
        {skills.slice(0, 8).map((s) => (
          <button key={s} className={`chip ${skill === s ? 'on' : ''}`} onClick={() => setSkill(s)}>
            {s}
          </button>
        ))}
      </div>

      <div className="section-title">
        <b>
          {sorted.length} open jobs · {fitCount} fit your class schedule
        </b>
        <span className="hint">Sorted by best match</span>
      </div>

      <ErrorNote text={error} />
      {loading ? (
        <Loading />
      ) : sorted.length === 0 ? (
        <Empty title="No jobs found" text="Try a different search or skill." />
      ) : (
        sorted.map((j) => <JobCard key={j.id} job={j} />)
      )}

      {panelOpen && (
        <FilterPanel initial={readFilters(params)} skills={skills} onClose={() => navigate('/student/jobs')} />
      )}
    </>
  )
}

export default FindJobs
