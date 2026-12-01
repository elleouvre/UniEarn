import { useState } from 'react'
import { api } from '../../api'
import { Empty, ErrorNote, Loading, StatusPill } from '../../components/ui'
import useFetch from '../../utils/useFetch'
import { timeAgo } from '../../utils/format'

// admin only: approve or reject employer verification requests
function Verification() {
  const [tab, setTab] = useState('PENDING')
  const { data, loading, error, reload } = useFetch('/api/verification', { status: tab === 'ALL' ? '' : tab })
  const [notes, setNotes] = useState({})
  const [msg, setMsg] = useState('')

  async function review(id, what) {
    setMsg('')
    try {
      await api(`/api/verification/${id}/${what}`, { method: 'PATCH', body: { adminNote: notes[id] || '' } })
      reload()
    } catch (e) {
      setMsg(e.message)
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Verification requests</h1>
          <p>Review employers before they get the verified label.</p>
        </div>
      </div>
      <ErrorNote text={error || msg} />
      <div className="chips" style={{ marginBottom: 18 }}>
        {[
          ['PENDING', 'Pending'],
          ['APPROVED', 'Approved'],
          ['REJECTED', 'Rejected'],
          ['ALL', 'All'],
        ].map(([k, l]) => (
          <button key={k} className={`chip ${tab === k ? 'on' : ''}`} onClick={() => setTab(k)}>
            {l}
          </button>
        ))}
      </div>
      {loading ? (
        <Loading />
      ) : (data || []).length === 0 ? (
        <Empty title="Nothing to review" />
      ) : (
        data.map((r) => (
          <div className="card" key={r.id} style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <b className="serif" style={{ fontSize: 17 }}>
                  {r.companyName}
                </b>
                <p className="hint">
                  {r.address || 'No address'} · sent {timeAgo(r.requestedAt)}
                </p>
              </div>
              <StatusPill status={r.status} />
            </div>
            <p style={{ margin: '12px 0', lineHeight: 1.6 }}>{r.businessInfo}</p>
            {r.status === 'PENDING' ? (
              <div style={{ display: 'flex', gap: 10 }}>
                <input
                  className="input"
                  placeholder="Note for the employer (optional)"
                  value={notes[r.id] || ''}
                  onChange={(e) => setNotes({ ...notes, [r.id]: e.target.value })}
                />
                <button className="btn gold" onClick={() => review(r.id, 'approve')}>
                  Approve
                </button>
                <button className="btn danger" onClick={() => review(r.id, 'reject')}>
                  Reject
                </button>
              </div>
            ) : (
              r.adminNote && <p className="hint">Admin note: {r.adminNote}</p>
            )}
          </div>
        ))
      )}
    </>
  )
}

export default Verification
