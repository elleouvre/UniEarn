import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../../api'
import { Avatar, BadgeCircle, ErrorNote, Loading, LevelPill, Pill, Toggle } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import useFetch from '../../utils/useFetch'
import { monthYear } from '../../utils/format'

// F3.2 Resume. it updates by itself: finished gigs are added as experience, badges come from ratings
function Resume() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { data: r, loading, error } = useFetch('/api/resume/mine')
  const settings = useFetch('/api/settings')
  const [visible, setVisible] = useState(true)
  const [msg, setMsg] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (settings.data) setVisible(settings.data.showProfileToEmployers)
  }, [settings.data])

  async function toggleVisible(v) {
    setVisible(v)
    try {
      await api('/api/settings', { method: 'PUT', body: { ...settings.data, showProfileToEmployers: v } })
    } catch (e) {
      setVisible(!v)
      setMsg(e.message)
    }
  }

  async function share() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* clipboard blocked */
    }
  }

  if (loading) return <Loading />
  if (error) return <ErrorNote text={error} />

  return (
    <>
      <div className="page-head no-print">
        <Link to="/student/profile" className="back">
          ‹ Back to profile
        </Link>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn" onClick={share}>
            {copied ? 'Link copied' : 'Share'}
          </button>
          <button className="btn gold" onClick={() => window.print()}>
            Download PDF
          </button>
        </div>
      </div>
      <ErrorNote text={msg} />

      <div className="grid-2" style={{ gridTemplateColumns: '1fr 300px' }}>
        <div className="stack">
          <div>
            <div className="banner" />
            <div className="profile-head">
              <Avatar name={r.name} size="lg" />
              <div className="who">
                <h1>{r.name}</h1>
                <p>
                  {r.course} student · {r.school}
                </p>
                <p className="hint">
                  {r.completedGigs} completed gig{r.completedGigs === 1 ? '' : 's'}
                  {r.averageRating != null && ` · ${r.averageRating.toFixed(1)} ★ average`}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: 16 }}>About</h3>
            <p className="hint" style={{ lineHeight: 1.6 }}>
              {r.course} student at {r.school}, looking for part-time work that fits my class schedule. Reliable,
              friendly, and quick to learn.
            </p>
          </div>

          <div className="card">
            <div className="section-title">
              <h3 style={{ margin: 0, fontSize: 16 }}>Experience</h3>
              <button className="link no-print" onClick={() => navigate('/student/resume/edit')}>
                + Add experience
              </button>
            </div>
            {r.experiences.length === 0 && (
              <p className="hint">Finished gigs are added here automatically. You can also add your own.</p>
            )}
            {r.experiences.map((x) => (
              <div className="list-row" key={x.id} style={{ alignItems: 'flex-start' }}>
                <span className="avatar square">{x.jobTitle.charAt(0)}</span>
                <div className="grow">
                  <b>{x.jobTitle}</b>
                  <small style={{ display: 'block', color: 'var(--navy-2)' }}>{x.companyName}</small>
                  <small>
                    {monthYear(x.startDate)} – {x.endDate ? monthYear(x.endDate) : 'Present'}
                  </small>
                  {x.autoAdded && (
                    <div style={{ marginTop: 6 }}>
                      <Pill color="yellow">Added from your completed gig</Pill>
                    </div>
                  )}
                </div>
                <button className="link no-print" onClick={() => navigate(`/student/resume/edit/${x.id}`)}>
                  Edit
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="stack">
          <div className="card">
            <h3>Education</h3>
            <b style={{ fontSize: 13 }}>{r.school}</b>
            <p className="hint">{r.course}</p>
          </div>
          <div className="card">
            <h3>Skills</h3>
            {r.badges.length === 0 ? (
              <p className="hint">Skills appear as you earn badges.</p>
            ) : (
              <div className="chips">
                {r.badges.map((b) => (
                  <span className="tag" key={b.id}>
                    {b.skill}
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="card">
            <h3>Skill badges</h3>
            {r.badges.length === 0 && <p className="hint">No badges yet.</p>}
            {r.badges.map((b) => (
              <div className="list-row" key={b.id}>
                <BadgeCircle badge={b} size="sm" />
                <div className="grow">
                  <b style={{ fontSize: 13 }}>{b.skill}</b>
                  <small>
                    {b.averageRating.toFixed(1)} ★ · {b.completedGigs} gig{b.completedGigs === 1 ? '' : 's'}
                  </small>
                </div>
                <LevelPill level={b.level} />
              </div>
            ))}
            <Link to="/student/badges" className="link" style={{ display: 'inline-block', marginTop: 8 }}>
              View all badges ›
            </Link>
          </div>
          <div className="card no-print">
            <div className="switch-row" style={{ padding: 0 }}>
              <div>
                <b>Visible to employers</b>
                <small>Shown when you apply</small>
              </div>
              <Toggle on={visible} onChange={toggleVisible} label="Visible to employers" />
            </div>
          </div>
        </div>
      </div>
      <span className="hint">{user.email}</span>
    </>
  )
}

export default Resume
