import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../../api'
import { ErrorNote, Loading, Pill, Toggle } from '../../components/ui'
import useFetch from '../../utils/useFetch'

// F3.3 Edit Experience. /student/resume/edit adds a new entry, /student/resume/edit/:id edits one
function EditExperience() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: x, loading, error } = useFetch(id ? `/api/experiences/${id}` : null)
  const [f, setF] = useState({ jobTitle: '', companyName: '', startDate: '', endDate: '' })
  const [current, setCurrent] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    if (x) {
      setF({
        jobTitle: x.jobTitle,
        companyName: x.companyName,
        startDate: String(x.startDate).slice(0, 10),
        endDate: x.endDate ? String(x.endDate).slice(0, 10) : '',
      })
      setCurrent(!x.endDate)
    }
  }, [x])

  async function save(e) {
    e.preventDefault()
    setMsg('')
    const body = {
      jobTitle: f.jobTitle,
      companyName: f.companyName,
      startDate: f.startDate,
      endDate: current || !f.endDate ? null : f.endDate,
    }
    try {
      await api(id ? `/api/experiences/${id}` : '/api/experiences', { method: id ? 'PUT' : 'POST', body })
      navigate('/student/resume')
    } catch (err) {
      setMsg(err.message)
    }
  }

  async function remove() {
    if (!window.confirm('Delete this experience entry?')) return
    try {
      await api(`/api/experiences/${id}`, { method: 'DELETE' })
      navigate('/student/resume')
    } catch (err) {
      setMsg(err.message)
    }
  }

  if (id && loading) return <Loading />
  return (
    <>
      <Link to="/student/resume" className="back">
        ‹ Back to resume
      </Link>
      <form className="card" style={{ maxWidth: 640 }} onSubmit={save}>
        <h1 style={{ fontSize: 26, marginBottom: 10 }}>{id ? 'Edit experience' : 'Add experience'}</h1>
        {x?.autoAdded && (
          <div style={{ marginBottom: 14 }}>
            <Pill color="yellow">Added from your completed gig</Pill>
          </div>
        )}
        <ErrorNote text={error || msg} />
        <div className="field">
          <label>Job title</label>
          <input
            className="input"
            value={f.jobTitle}
            onChange={(e) => setF({ ...f, jobTitle: e.target.value })}
            required
          />
        </div>
        <div className="field">
          <label>Company</label>
          <input
            className="input"
            value={f.companyName}
            onChange={(e) => setF({ ...f, companyName: e.target.value })}
            required
          />
        </div>
        <div className="row">
          <div className="field">
            <label>Start date</label>
            <input
              className="input"
              type="date"
              value={f.startDate}
              onChange={(e) => setF({ ...f, startDate: e.target.value })}
              required
            />
          </div>
          <div className="field">
            <label>End date</label>
            <input
              className="input"
              type="date"
              value={current ? '' : f.endDate}
              disabled={current}
              onChange={(e) => setF({ ...f, endDate: e.target.value })}
            />
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
          <Toggle on={current} onChange={setCurrent} label="I currently work here" />
          <span style={{ fontSize: 13 }}>I currently work here</span>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button className="btn gold">Save changes</button>
          <button type="button" className="btn" onClick={() => navigate('/student/resume')}>
            Cancel
          </button>
          {id && (
            <button type="button" className="link red" style={{ marginLeft: 'auto' }} onClick={remove}>
              Delete entry
            </button>
          )}
        </div>
      </form>
    </>
  )
}

export default EditExperience
