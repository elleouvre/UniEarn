import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

// the small search box in the corner of student pages, Enter opens the results
function TopSearch() {
  const [q, setQ] = useState('')
  const navigate = useNavigate()
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        navigate(`/student/jobs/results?q=${encodeURIComponent(q)}`)
      }}
    >
      <input
        className="top-search"
        placeholder="Search jobs, companies..."
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
    </form>
  )
}

export default TopSearch
