// tiny shared pieces used across pages

const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || '?'

export function Avatar({ name, size, square }) {
  return <div className={`avatar ${size || ''} ${square ? 'square' : ''}`}>{initials(name)}</div>
}

export function Pill({ color = 'gray', children }) {
  return <span className={`pill ${color}`}>{children}</span>
}

// status enum -> colored pill (applications, jobs, verification)
const STATUS_COLOR = {
  PENDING: 'yellow',
  ACCEPTED: 'green',
  APPROVED: 'green',
  OPEN: 'green',
  REJECTED: 'red',
  CLOSED: 'gray',
}
export function StatusPill({ status }) {
  return <Pill color={STATUS_COLOR[status] || 'gray'}>{status ? status.charAt(0) + status.slice(1).toLowerCase() : '—'}</Pill>
}

export const Loading = () => <div className="loading">Loading...</div>

export function Empty({ title, text }) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      {text && <p style={{ marginTop: 6 }}>{text}</p>}
    </div>
  )
}

// render nothing when there's no message
export const ErrorNote = ({ text }) => (text ? <div className="error">{text}</div> : null)
export const OkNote = ({ text }) => (text ? <div className="ok">{text}</div> : null)

export function Modal({ title, onClose, children }) {
  return (
    <div className="modal-wrap" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        {title && <h2>{title}</h2>}
        {children}
      </div>
    </div>
  )
}

export function Toggle({ on, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={!!on}
      aria-label={label}
      className={`toggle ${on ? 'on' : ''}`}
      onClick={() => onChange(!on)}
    />
  )
}

// badge level circle. size: sm | xl
export function BadgeCircle({ badge, size }) {
  const level = (badge?.level || 'BRONZE').toLowerCase()
  return <div className={`badge-circle ${level} ${size || ''}`}>{initials(badge?.skill)}</div>
}
