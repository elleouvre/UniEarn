import './FilterPanel.css'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AVAIL_CHIPS, CATEGORY_CHIPS, MODE_CHIPS, PAY_CHIPS, TYPE_CHIPS, writeFilters } from '../../utils/jobFilters'

// one filter button
function Chip({ on, onClick, children }) {
  return (
    <button type="button" className={`chip ${on ? 'on' : ''}`} onClick={onClick}>
      {children}
    </button>
  )
}

// Feature 1: the slide-over with the filter buttons
function FilterPanel({ initial, skills, onClose }) {
  const navigate = useNavigate()
  const [f, setF] = useState(initial)

  // click a chip to turn it on, click again to turn it off
  const toggleOne = (key, value) => setF({ ...f, [key]: f[key] === value ? '' : value })
  const toggleMany = (key, value) =>
    setF({ ...f, [key]: f[key].includes(value) ? f[key].filter((v) => v !== value) : [...f[key], value] })

  return (
    <>
      <div className="overlay" onClick={onClose} />
      <aside className="panel">
        <header>
          <h2>Filters</h2>
          <button className="link" style={{ color: 'var(--muted)' }} onClick={onClose}>
            Close
          </button>
        </header>

        <div className="group">
          <small>Pay per hour</small>
          <div className="chips">
            {PAY_CHIPS.map((p) => (
              <Chip key={p} on={f.minPay === String(p)} onClick={() => toggleOne('minPay', String(p))}>
                ₱{p}+
              </Chip>
            ))}
          </div>
        </div>

        <div className="group">
          <small>Availability</small>
          <div className="chips">
            <Chip on={f.fits} onClick={() => setF({ ...f, fits: !f.fits })}>
              Fits my schedule
            </Chip>
            {AVAIL_CHIPS.map((a) => (
              <Chip key={a} on={f.avail.includes(a)} onClick={() => toggleMany('avail', a)}>
                {a}
              </Chip>
            ))}
          </div>
        </div>

        <div className="group">
          <small>Work mode</small>
          <div className="chips">
            {MODE_CHIPS.map((m) => (
              <Chip key={m} on={f.mode.includes(m)} onClick={() => toggleMany('mode', m)}>
                {m}
              </Chip>
            ))}
          </div>
        </div>

        <div className="group">
          <small>Job type</small>
          <div className="chips">
            {TYPE_CHIPS.map((t) => (
              <Chip key={t} on={f.type.includes(t)} onClick={() => toggleMany('type', t)}>
                {t}
              </Chip>
            ))}
          </div>
        </div>

        <div className="group">
          <small>Category</small>
          <div className="chips">
            {CATEGORY_CHIPS.map((c) => (
              <Chip key={c} on={f.cat.includes(c)} onClick={() => toggleMany('cat', c)}>
                {c}
              </Chip>
            ))}
          </div>
        </div>

        {skills.length > 0 && (
          <div className="group">
            <small>Skill built</small>
            <div className="chips">
              {skills.map((s) => (
                <Chip key={s} on={f.skill.toLowerCase() === s.toLowerCase()} onClick={() => toggleOne('skill', s)}>
                  {s}
                </Chip>
              ))}
            </div>
          </div>
        )}

        <footer>
          <button
            className="btn"
            onClick={() => setF({ ...f, skill: '', minPay: '', fits: false, avail: [], mode: [], type: [], cat: [] })}
          >
            Reset
          </button>
          <button className="btn gold" onClick={() => navigate(`/student/jobs/results?${writeFilters(f)}`)}>
            Apply filters
          </button>
        </footer>
      </aside>
    </>
  )
}

export default FilterPanel
