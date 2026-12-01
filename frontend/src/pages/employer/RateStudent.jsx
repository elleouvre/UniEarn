import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../../api'
import { Avatar, ErrorNote, Loading, Pill } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'

const TRAITS = ['Punctual', 'Friendly', 'Quick learner', 'Reliable']

// B2 Rate Student: top bar layout (no sidebar), as in the Figma frame
function RateStudent() {
  const { applicationId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [app, setApp] = useState(null)
  const [score, setScore] = useState(0)
  const [traits, setTraits] = useState([])
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  useEffect(() => {
    api(`/api/applications/${applicationId}`)
      .then(setApp)
      .catch((e) => setError(e.message))
  }, [applicationId])

  async function submit() {
    setError('')
    if (!score) return setError('Choose 1 to 5 stars first')
    const text = [traits.length ? `Went well: ${traits.join(', ')}.` : '', comment.trim()].filter(Boolean).join(' ')
    try {
      setResult(
        await api('/api/ratings', {
          method: 'POST',
          body: { applicationId: Number(applicationId), score, comment: text || null },
        }),
      )
    } catch (e) {
      setError(e.message)
    } // e.g. already rated, or the gig is not completed
  }

  return (
    <>
      <div className="topbar">
        <Link to="/employer">
          <span className="brand">
            <img src="/logo.png" alt="" />
            <span>
              Uni<b>Earn</b>
            </span>
          </span>
        </Link>
        <div className="who">
          {user.verified && <Pill color="green">Verified employer</Pill>}
          <span>{user.companyName} · Employer</span>
        </div>
      </div>
      <div style={{ maxWidth: 560, margin: '48px auto', padding: '0 16px' }}>
        {!app && !error ? (
          <Loading />
        ) : result ? (
          <div className="card center-card" style={{ padding: 30 }}>
            <div className="big-check">✓</div>
            <h1>Rating sent</h1>
            <p>{result.badgeMessage || 'Thanks for rating this gig.'}</p>
            <div className="actions">
              <button className="btn gold" onClick={() => navigate('/employer')}>
                Back to dashboard
              </button>
            </div>
          </div>
        ) : (
          <div className="card" style={{ padding: 26 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h1 style={{ fontSize: 26 }}>Rate this gig</h1>
              <Pill color="green">Gig completed</Pill>
            </div>
            <ErrorNote text={error} />
            {app && (
              <>
                <div
                  style={{
                    background: '#f5f6fa',
                    borderRadius: 12,
                    padding: 14,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    marginBottom: 18,
                  }}
                >
                  <Avatar name={app.studentName} />
                  <div style={{ flex: 1 }}>
                    <b>{app.studentName}</b>
                    <small className="hint" style={{ display: 'block' }}>
                      {app.jobTitle} · {app.companyName}
                    </small>
                  </div>
                </div>
                <small className="hint">Overall rating</small>
                <div className="stars" style={{ margin: '8px 0 18px' }}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={n <= score ? 'on' : ''}
                      onClick={() => setScore(n)}
                      aria-label={`${n} stars`}
                    >
                      ★
                    </button>
                  ))}
                </div>
                <small className="hint">What went well</small>
                <div className="chips" style={{ margin: '8px 0 18px' }}>
                  {TRAITS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`chip ${traits.includes(t) ? 'on' : ''}`}
                      style={{ padding: '6px 14px' }}
                      onClick={() => setTraits(traits.includes(t) ? traits.filter((x) => x !== t) : [...traits, t])}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <div className="field">
                  <label>Comments (optional)</label>
                  <textarea
                    className="textarea"
                    placeholder="Share feedback for the student..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                </div>
                <div className="note" style={{ padding: '10px 14px', marginBottom: 16 }}>
                  <p>A rating of 4 stars or higher automatically awards the student a verified skill badge.</p>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button className="btn gold" onClick={submit}>
                    Submit rating
                  </button>
                  <button className="btn" onClick={() => navigate(-1)}>
                    Cancel
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </>
  )
}

export default RateStudent
