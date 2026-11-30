import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import JobCard from '../../components/JobCard'
import TopSearch from '../../components/TopSearch'
import { Empty, ErrorNote, Loading } from '../../components/ui'
import useFetch from '../../utils/useFetch'
import { apiQuery, bestMatch, clientFilter, countFilters, readFilters, writeFilters } from '../../utils/jobFilters'
import FilterPanel from './FilterPanel'

// F1.3 Filtered Results: the url holds the filters, each chip can be removed
function FilteredResults() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const f = readFilters(params)
  const [panel, setPanel] = useState(false)
  const [q, setQ] = useState(f.q)

  const { data: jobs, loading, error } = useFetch('/api/jobs', apiQuery(f))
  const { data: all } = useFetch('/api/jobs')
  const skills = useMemo(() => [...new Set((all || []).map((j) => j.skill).filter(Boolean))], [all])
  const shown = bestMatch(clientFilter(jobs || [], f))

  const go = (next) => navigate(`/student/jobs/results?${writeFilters(next)}`, { replace: true })

  // every active filter becomes a removable chip
  const chips = [
    f.q && { label: `“${f.q}”`, off: () => go({ ...f, q: '' }) },
    f.minPay && { label: `₱${f.minPay}+`, off: () => go({ ...f, minPay: '' }) },
    f.fits && { label: 'Fits my schedule', off: () => go({ ...f, fits: false }) },
    f.skill && { label: f.skill, off: () => go({ ...f, skill: '' }) },
    ...['avail', 'mode', 'type', 'cat'].flatMap((k) =>
      f[k].map((v) => ({ label: v, off: () => go({ ...f, [k]: f[k].filter((x) => x !== v) }) })),
    ),
  ].filter(Boolean)

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Filtered jobs</h1>
          <p>
            {shown.length} job{shown.length === 1 ? '' : 's'} match your filters.
          </p>
        </div>
        <TopSearch />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          go({ ...f, q })
        }}
        style={{ display: 'flex', gap: 12, marginBottom: 16 }}
      >
        <input
          className="input"
          placeholder="Search by job title, company, or keyword"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <button type="button" className="btn navy" onClick={() => setPanel(true)}>
          Filters • {countFilters(f)}
        </button>
      </form>

      <div className="chips" style={{ marginBottom: 20, alignItems: 'center' }}>
        {chips.map((c) => (
          <button key={c.label} className="chip on" onClick={c.off}>
            {c.label} &nbsp;×
          </button>
        ))}
        {chips.length > 0 && (
          <button className="link" onClick={() => navigate('/student/jobs/results')}>
            Clear all
          </button>
        )}
      </div>

      <ErrorNote text={error} />
      {loading ? (
        <Loading />
      ) : shown.length === 0 ? (
        <Empty title="No jobs match these filters" text="Open Filters and loosen the pay or availability." />
      ) : (
        shown.map((j) => <JobCard key={j.id} job={j} />)
      )}

      <div className="note" style={{ marginTop: 6 }}>
        <h4>Not seeing what you want?</h4>
        <p>Open Filters to adjust pay, work mode, or availability.</p>
      </div>

      {panel && <FilterPanel initial={f} skills={skills} onClose={() => setPanel(false)} />}
    </>
  )
}

export default FilteredResults
