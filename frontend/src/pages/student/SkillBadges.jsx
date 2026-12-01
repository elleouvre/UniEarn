import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BadgeCircle, ErrorNote, Loading, LevelPill } from '../../components/ui'
import useFetch from '../../utils/useFetch'

// B1 Skill Badges. levels and progress come from the server
function SkillBadges() {
  const navigate = useNavigate()
  const badges = useFetch('/api/badges/mine')
  const resume = useFetch('/api/resume/mine')
  const [copied, setCopied] = useState(false)

  if (badges.loading || resume.loading) return <Loading />
  const bs = badges.data || []
  const ratedGigs = bs.reduce((s, b) => s + b.completedGigs, 0)
  const avg = resume.data?.averageRating
  const next = bs.find((b) => b.nextLevel)

  async function share() {
    const text = bs
      .map((b) => `${b.skill}: ${b.level} (${b.averageRating.toFixed(1)} ★, ${b.completedGigs} gigs)`)
      .join('\n')
    try {
      await navigator.clipboard.writeText(`My UniEarn skill badges\n${text}`)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* clipboard blocked */
    }
  }

  const progress = (b) =>
    b.nextLevel ? Math.round((b.completedGigs / (b.completedGigs + b.gigsToNextLevel)) * 100) : 100

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Skill badges</h1>
          <p>Verified micro-credentials earned from your completed gigs.</p>
        </div>
        <div className="no-print" style={{ display: 'flex', gap: 10 }}>
          <button className="btn" onClick={share}>
            {copied ? 'Summary copied' : 'Share badge summary'}
          </button>
          <button className="btn gold" onClick={() => window.print()}>
            Download PDF
          </button>
        </div>
      </div>
      <ErrorNote text={badges.error || resume.error} />

      <div className="stats three">
        <div className="stat">
          <small>Badges earned</small>
          <b>{bs.length}</b>
        </div>
        <div className="stat">
          <small>Rated gigs</small>
          <b>{ratedGigs}</b>
        </div>
        <div className="stat">
          <small>Average rating</small>
          <b>{avg != null ? `${avg.toFixed(1)} / 5` : '—'}</b>
        </div>
      </div>

      <div className="grid-2" style={{ gridTemplateColumns: '1fr 290px' }}>
        <div>
          <h2 style={{ fontSize: 17, marginBottom: 12, fontFamily: 'Inter' }}>Your badges</h2>
          {bs.length === 0 ? (
            <div className="card empty">
              <b>No badges yet.</b>
              <p style={{ marginTop: 6 }}>Complete a gig and get rated 4 stars or higher to earn your first badge.</p>
            </div>
          ) : (
            <div className="badges-grid">
              {bs.map((b) => (
                <div className="card badge-card" key={b.id}>
                  <BadgeCircle badge={b} />
                  <h4>{b.skill}</h4>
                  <LevelPill level={b.level} />
                  <small>
                    {b.averageRating.toFixed(1)} ★ · {b.completedGigs} rated gig{b.completedGigs === 1 ? '' : 's'}
                  </small>
                  <div className="bar">
                    <i style={{ width: `${progress(b)}%` }} />
                  </div>
                  <small>
                    {b.nextLevel
                      ? `${b.gigsToNextLevel} more gig${b.gigsToNextLevel === 1 ? '' : 's'} at ${b.nextLevelMinAverage}+ to reach ${b.nextLevel.charAt(0) + b.nextLevel.slice(1).toLowerCase()}`
                      : 'Top level reached'}
                  </small>
                </div>
              ))}
            </div>
          )}
          <div className="card" style={{ marginTop: 14 }}>
            <h3 style={{ marginBottom: 6 }}>How levels work</h3>
            <p className="hint">
              Bronze: 1 rated gig. &nbsp;Silver: 3+ gigs rated 4.0 or higher. &nbsp;Gold: 5+ gigs rated 4.5 or higher.
            </p>
          </div>
        </div>

        <div className="card" style={{ alignSelf: 'start' }}>
          <h3>Skill progress</h3>
          {next && (
            <div style={{ marginBottom: 14 }}>
              <small style={{ color: 'var(--yellow)', fontWeight: 600 }}>Next up</small>
              <b style={{ display: 'block', fontSize: 14 }}>
                Reach {next.nextLevel.charAt(0) + next.nextLevel.slice(1).toLowerCase()} in {next.skill}
              </b>
              <small className="hint">
                {next.gigsToNextLevel} more rated gig{next.gigsToNextLevel === 1 ? '' : 's'}
              </small>
            </div>
          )}
          <div style={{ marginBottom: 14 }}>
            <small style={{ color: 'var(--yellow)', fontWeight: 600 }}>Try a new skill</small>
            <b style={{ display: 'block', fontSize: 14 }}>Earn another badge</b>
            <small className="hint">Every gig is tagged with the skill it builds.</small>
          </div>
          <button className="btn gold block" onClick={() => navigate('/student/jobs')}>
            Browse gigs
          </button>
        </div>
      </div>
    </>
  )
}

export default SkillBadges
