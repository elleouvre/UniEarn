import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../../api'
import { Empty, ErrorNote, Loading, StatusPill } from '../../components/ui'
import useFetch from '../../utils/useFetch'
import { jobShift, peso, timeAgo } from '../../utils/format'

// all of the employer's jobs, open and closed
function MyListings() {
  const navigate = useNavigate()
  const { data, loading, error, reload } = useFetch('/api/jobs/mine')
  const [msg, setMsg] = useState('')

  async function close(id) {
    try {
      await api(`/api/jobs/${id}/close`, { method: 'PATCH' })
      reload()
    } catch (e) {
      setMsg(e.message)
    }
  }
  async function remove(id) {
    if (!window.confirm('Delete this job?')) return
    try {
      await api(`/api/jobs/${id}`, { method: 'DELETE' })
      reload()
    } catch (e) {
      setMsg(e.message)
    } // 409 when it has applications
  }

  if (loading) return <Loading />
  return (
    <>
      <div className="page-head">
        <div>
          <h1>My listings</h1>
          <p>Every job you posted.</p>
        </div>
        <Link to="/employer/post" className="btn gold">
          Post a job
        </Link>
      </div>
      <ErrorNote text={error || msg} />
      {(data || []).length === 0 ? (
        <Empty title="No listings yet" text="Post your first job to start getting applicants." />
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Job</th>
              <th>Pay</th>
              <th>Shift</th>
              <th>Posted</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {data.map((j) => (
              <tr key={j.id}>
                <td>{j.title}</td>
                <td>{peso(j.pay)}/hr</td>
                <td>{jobShift(j)}</td>
                <td>{timeAgo(j.postedAt)}</td>
                <td>
                  <StatusPill status={j.status} />
                </td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <button className="btn small" onClick={() => navigate(`/employer/jobs/${j.id}/applicants`)}>
                    Applicants
                  </button>{' '}
                  {j.status === 'OPEN' && (
                    <button className="btn small" onClick={() => close(j.id)}>
                      Close
                    </button>
                  )}{' '}
                  <button className="btn small danger" onClick={() => remove(j.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}

export default MyListings
