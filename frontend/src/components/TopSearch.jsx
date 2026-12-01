import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

// search box + bell at the top right of student pages
function TopSearch() {
  const navigate = useNavigate()
  const [q, setQ] = useState('')

  const go = (e) => {
    e.preventDefault()
    navigate(q.trim() ? `/student/jobs/results?q=${encodeURIComponent(q.trim())}` : '/student/jobs')
  }

  return (
    <div className="top-search actions">
      <form onSubmit={go}>
        <input className="input" placeholder="Search jobs..." value={q} onChange={(e) => setQ(e.target.value)} />
      </form>
      <Link to="/student/notifications" className="btn" aria-label="Notifications">
        🔔
      </Link>
    </div>
  )
}

export default TopSearch
