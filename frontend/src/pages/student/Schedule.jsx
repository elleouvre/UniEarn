import './Schedule.css'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api'
import { ErrorNote, Loading, Modal } from '../../components/ui'
import useFetch from '../../utils/useFetch'
import { DAYS, cap, dayShort, fmtRange, peso, toMin, fmtTime } from '../../utils/format'
import { GRID_DAYS, WIN_END, WIN_START, classesOn, freeBlocks } from '../../utils/schedule'

const ROW = 44 // px per hour in the grid
const top = (min) => ((min - WIN_START) / 60) * ROW

// 6 Schedule: weekly grid of classes (blue) and free time (green)
function Schedule() {
  const { data: classes, loading, error, reload } = useFetch('/api/schedule')
  const fits = useFetch('/api/jobs', { fitsMySchedule: true })
  const [modal, setModal] = useState(false)
  const [picked, setPicked] = useState(null)
  const [form, setForm] = useState({ subject: '', dayOfWeek: 'MONDAY', startTime: '08:00', endTime: '10:00' })
  const [formErr, setFormErr] = useState('')

  async function add(e) {
    e.preventDefault()
    setFormErr('')
    if (form.endTime <= form.startTime) return setFormErr('End time must be after the start time')
    try {
      await api('/api/schedule', { method: 'POST', body: form })
      setModal(false)
      setForm({ subject: '', dayOfWeek: 'MONDAY', startTime: '08:00', endTime: '10:00' })
      reload()
      fits.reload()
    } catch (err) {
      setFormErr(err.message) // e.g. overlaps another class
    }
  }

  async function remove(id) {
    try {
      await api(`/api/schedule/${id}`, { method: 'DELETE' })
      setPicked(null)
      reload()
      fits.reload()
    } catch (err) {
      setFormErr(err.message)
    }
  }

  if (loading) return <Loading />
  const list = classes || []
  const hours = []
  for (let m = WIN_START; m <= WIN_END; m += 120) hours.push(m)

  return (
    <>
      <div className="page-head">
        <div>
          <h1>My schedule</h1>
          <p>Add your classes once. UniEarn only shows jobs that fit your free hours.</p>
        </div>
        <button className="btn gold" onClick={() => setModal(true)}>
          Add class
        </button>
      </div>
      <ErrorNote text={error} />

      <div className="grid-2" style={{ gridTemplateColumns: '1fr 290px' }}>
        <div className="card">
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 14 }}>
            <b>This week</b>
            <span className="tag">Class</span>
            <span className="pill green">Free</span>
          </div>
          <div className="week">
            <div>
              <h5 style={{ margin: '0 0 8px', fontSize: 12, color: 'transparent' }}>.</h5>
              <div className="hours" style={{ height: ((WIN_END - WIN_START) / 60) * ROW }}>
                {hours.map((m) => (
                  <span key={m} style={{ top: top(m) }}>
                    {fmtTime(m)}
                  </span>
                ))}
              </div>
            </div>
            {GRID_DAYS.map((d) => (
              <div className="day" key={d}>
                <h5>{dayShort(d)}</h5>
                <div className="col" style={{ height: ((WIN_END - WIN_START) / 60) * ROW }}>
                  {freeBlocks(list, d).map(([a, b]) => (
                    <div key={`f${a}`} className="block free" style={{ top: top(a), height: top(b) - top(a) - 2 }}>
                      <b>Free</b>
                      {fmtTime(a)} – {fmtTime(b)}
                    </div>
                  ))}
                  {classesOn(list, d).map((c) => (
                    <button
                      key={c.id}
                      className="block class"
                      onClick={() => setPicked(c)}
                      style={{
                        top: top(Math.max(toMin(c.startTime), WIN_START)),
                        height:
                          top(Math.min(toMin(c.endTime), WIN_END)) - top(Math.max(toMin(c.startTime), WIN_START)) - 2,
                      }}
                    >
                      <b>{c.subject}</b>
                      {fmtRange(c.startTime, c.endTime)}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          {list.length === 0 && (
            <p className="hint" style={{ marginTop: 14 }}>
              No classes yet. Click Add class to start.
            </p>
          )}
        </div>

        <div className="card">
          <h3>Jobs that fit your free time</h3>
          {(fits.data || []).length === 0 ? (
            <p className="hint">No fitting jobs right now.</p>
          ) : (
            fits.data.slice(0, 4).map((j) => (
              <Link to={`/student/jobs/${j.id}`} className="list-row" key={j.id}>
                <span className="avatar square sm">{j.title.charAt(0)}</span>
                <div className="grow">
                  <b style={{ fontSize: 13 }}>{j.title}</b>
                  <small>{j.companyName}</small>
                </div>
                <b style={{ fontSize: 13 }}>{peso(j.pay)}/hr</b>
              </Link>
            ))
          )}
        </div>
      </div>

      {modal && (
        <Modal title="Add class" onClose={() => setModal(false)}>
          <form onSubmit={add}>
            <ErrorNote text={formErr} />
            <div className="field">
              <label>Subject</label>
              <input
                className="input"
                placeholder="Math 101"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                required
              />
            </div>
            <div className="field">
              <label>Day</label>
              <select
                className="select"
                value={form.dayOfWeek}
                onChange={(e) => setForm({ ...form, dayOfWeek: e.target.value })}
              >
                {DAYS.map((d) => (
                  <option key={d} value={d}>
                    {cap(d)}
                  </option>
                ))}
              </select>
            </div>
            <div className="row">
              <div className="field">
                <label>Starts</label>
                <input
                  className="input"
                  type="time"
                  value={form.startTime}
                  onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                  required
                />
              </div>
              <div className="field">
                <label>Ends</label>
                <input
                  className="input"
                  type="time"
                  value={form.endTime}
                  onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="actions">
              <button className="btn gold">Save class</button>
              <button type="button" className="btn" onClick={() => setModal(false)}>
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}

      {picked && (
        <Modal title={picked.subject} onClose={() => setPicked(null)}>
          <p className="hint" style={{ marginBottom: 14 }}>
            {cap(picked.dayOfWeek)} · {fmtRange(picked.startTime, picked.endTime)}
          </p>
          <ErrorNote text={formErr} />
          <div className="actions">
            <button className="btn danger" onClick={() => remove(picked.id)}>
              Delete class
            </button>
            <button className="btn" onClick={() => setPicked(null)}>
              Close
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}

export default Schedule
