import { Link } from 'react-router-dom'
import { BadgeCircle, Loading } from '../../components/ui'
import useFetch from '../../utils/useFetch'
import { parseDate } from '../../utils/format'

// B3 Badge Earned: celebrates the newest badge, with the message of the latest BADGE notification
function BadgeEarned() {
  const badges = useFetch('/api/badges/mine')
  const notes = useFetch('/api/notifications')
  if (badges.loading || notes.loading) return <Loading />

  const latest = [...(badges.data || [])].sort((a, b) => parseDate(b.dateEarned) - parseDate(a.dateEarned))[0]
  if (!latest) {
    return (
      <div className="card center-card" style={{ padding: 30 }}>
        <h1>No badge yet</h1>
        <p>Finish a gig and get rated 4 stars or higher to earn your first skill badge.</p>
        <div className="actions">
          <Link to="/student/jobs" className="btn gold">
            Browse gigs
          </Link>
        </div>
      </div>
    )
  }
  const note = (notes.data || []).find((n) => n.type === 'BADGE')
  const level = latest.level.charAt(0) + latest.level.slice(1).toLowerCase()
  const pct = latest.nextLevel
    ? Math.round((latest.completedGigs / (latest.completedGigs + latest.gigsToNextLevel)) * 100)
    : 100

  return (
    <div className="card center-card" style={{ padding: 30, maxWidth: 460 }}>
      <BadgeCircle badge={latest} size="xl" />
      <h1>Badge earned!</h1>
      <p style={{ margin: '8px 0' }}>
        <span className={`pill ${latest.level.toLowerCase()}`}>{level}</span>
      </p>
      <p>{note?.message || `You reached ${level} in ${latest.skill}. It now appears on your profile and resume.`}</p>
      {latest.nextLevel && (
        <div style={{ margin: '16px 0' }}>
          <small className="hint" style={{ display: 'block', marginBottom: 6 }}>
            Next: {latest.nextLevel.charAt(0) + latest.nextLevel.slice(1).toLowerCase()}
          </small>
          <div className="bar">
            <i style={{ width: `${pct}%` }} />
          </div>
          <small className="hint">
            {latest.gigsToNextLevel} more gig{latest.gigsToNextLevel === 1 ? '' : 's'} rated{' '}
            {latest.nextLevelMinAverage}+ to reach{' '}
            {latest.nextLevel.charAt(0) + latest.nextLevel.slice(1).toLowerCase()}
          </small>
        </div>
      )}
      <div className="actions">
        <Link to="/student/badges" className="btn gold">
          View my badges
        </Link>
        <Link to="/student" className="btn">
          Back to dashboard
        </Link>
      </div>
    </div>
  )
}

export default BadgeEarned
