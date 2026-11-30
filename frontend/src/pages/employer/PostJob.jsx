import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../api'
import { ErrorNote, Pill } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import { DAYS, dayShort, peso } from '../../utils/format'

const SKILLS = ['Customer service', 'Tutoring', 'Graphic design', 'Communication', 'Time management']

// E2 Post a Job. work days + times are optional but must come together (they power the schedule matching)
function PostJob() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [f, setF] = useState({
    title: '',
    description: '',
    pay: '',
    location: '',
    schedule: '',
    skill: '',
    startTime: '',
    endTime: '',
  })
  const [days, setDays] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const toggleDay = (d) => setDays(days.includes(d) ? days.filter((x) => x !== d) : [...days, d])

  async function publish(e) {
    e.preventDefault()
    setError('')
    const hasTimes = days.length > 0 || f.startTime || f.endTime
    if (hasTimes && !(days.length && f.startTime && f.endTime))
      return setError('Choose days, a start time and an end time, or leave all three empty')
    if (hasTimes && f.endTime <= f.startTime) return setError('End time must be after the start time')
    setBusy(true)
    try {
      const body = {
        title: f.title,
        description: f.description,
        pay: Number(f.pay),
        location: f.location,
        skill: f.skill,
        schedule:
          f.schedule ||
          (hasTimes ? `${days.map((d) => dayShort(d)).join(', ')} ${f.startTime}-${f.endTime}` : 'Flexible'),
        ...(hasTimes ? { workDays: days, startTime: f.startTime, endTime: f.endTime } : {}),
      }
      await api('/api/jobs', { method: 'POST', body })
      navigate('/employer/listings')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Post a job</h1>
          <p>Describe the gig so students can find the right fit.</p>
        </div>
      </div>
      <div className="grid-2" style={{ gridTemplateColumns: '1fr 290px' }}>
        <form className="card" onSubmit={publish}>
          <ErrorNote text={error} />
          <div className="field">
            <label>Job title</label>
            <input className="input" placeholder="Barista" value={f.title} onChange={set('title')} required />
          </div>
          <div className="field">
            <label>Description</label>
            <textarea
              className="textarea"
              placeholder="Serve customers, prepare drinks..."
              value={f.description}
              onChange={set('description')}
              required
            />
          </div>
          <div className="row">
            <div className="field">
              <label>Pay per hour (₱)</label>
              <input
                className="input"
                type="number"
                min="1"
                step="0.5"
                placeholder="75"
                value={f.pay}
                onChange={set('pay')}
                required
              />
            </div>
            <div className="field">
              <label>Location</label>
              <input
                className="input"
                placeholder="IT Park, Cebu City"
                value={f.location}
                onChange={set('location')}
                required
              />
            </div>
          </div>
          <div className="field">
            <label>Days needed</label>
            <div className="day-chips">
              {DAYS.map((d) => (
                <button
                  type="button"
                  key={d}
                  className={`chip ${days.includes(d) ? 'on' : ''}`}
                  style={{ padding: '6px 14px' }}
                  onClick={() => toggleDay(d)}
                >
                  {dayShort(d)}
                </button>
              ))}
            </div>
          </div>
          <div className="row">
            <div className="field">
              <label>Shift starts</label>
              <input className="input" type="time" value={f.startTime} onChange={set('startTime')} />
            </div>
            <div className="field">
              <label>Shift ends</label>
              <input className="input" type="time" value={f.endTime} onChange={set('endTime')} />
            </div>
          </div>
          <div className="field">
            <label>Schedule note (optional)</label>
            <input className="input" placeholder="Mornings, part-time" value={f.schedule} onChange={set('schedule')} />
          </div>
          <div className="field">
            <label>Skill this job builds</label>
            <div className="chips">
              {SKILLS.map((s) => (
                <button
                  type="button"
                  key={s}
                  className={`chip ${f.skill === s ? 'gold-on' : ''}`}
                  style={{ padding: '6px 14px' }}
                  onClick={() => setF({ ...f, skill: s })}
                >
                  {s}
                </button>
              ))}
            </div>
            <input
              className="input"
              style={{ marginTop: 8 }}
              placeholder="Or type another skill"
              value={f.skill}
              onChange={set('skill')}
              required
            />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn gold" disabled={busy}>
              {busy ? 'Publishing...' : 'Publish job'}
            </button>
            <button type="button" className="btn" onClick={() => navigate('/employer')}>
              Cancel
            </button>
          </div>
        </form>

        <div className="card" style={{ alignSelf: 'start' }}>
          <h3>How students will see it</h3>
          <div style={{ background: '#f5f6fa', borderRadius: 10, padding: 14 }}>
            <b className="serif" style={{ fontSize: 16 }}>
              {f.title || 'Job title'}
            </b>
            <p className="hint" style={{ margin: '4px 0 8px' }}>
              {user.companyName} · {f.location || 'Location'}
            </p>
            <div className="chips" style={{ gap: 6 }}>
              {user.verified && <Pill color="green">Verified employer</Pill>}
              {f.skill && <Pill color="yellow">Builds: {f.skill}</Pill>}
            </div>
            <p className="serif" style={{ fontSize: 20, marginTop: 10 }}>
              {f.pay ? `${peso(f.pay)}/hr` : '₱—'}
            </p>
          </div>
        </div>
      </div>
    </>
  )
}

export default PostJob
