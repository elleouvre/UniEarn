import { initial } from '../utils/format'

export const Loading = ({ text = 'Loading...' }) => <div className="loading">{text}</div>
export const ErrorNote = ({ text }) => (text ? <div className="error">{text}</div> : null)
export const OkNote = ({ text }) => (text ? <div className="ok">{text}</div> : null)
export const Empty = ({ title, text, children }) => (
  <div className="empty">
    <b style={{ color: 'var(--navy-2)' }}>{title}</b>
    {text && <p style={{ marginTop: 6 }}>{text}</p>}
    {children}
  </div>
)

export const Avatar = ({ name, size = '', square = false }) => (
  <span className={`avatar ${size} ${square ? 'square' : ''}`}>{initial(name)}</span>
)

export const Pill = ({ color = 'gray', children }) => <span className={`pill ${color}`}>{children}</span>

export function Toggle({ on, onChange, label }) {
  return (
    <button
      type="button"
      className={`toggle ${on ? 'on' : ''}`}
      aria-pressed={on}
      aria-label={label}
      onClick={() => onChange(!on)}
    />
  )
}

const STATUS_COLOR = {
  PENDING: 'yellow',
  ACCEPTED: 'green',
  REJECTED: 'red',
  COMPLETED: 'gray',
  OPEN: 'green',
  CLOSED: 'gray',
  APPROVED: 'green',
}
const STATUS_TEXT = {
  PENDING: 'Pending',
  ACCEPTED: 'Accepted',
  REJECTED: 'Rejected',
  COMPLETED: 'Completed',
  OPEN: 'Active',
  CLOSED: 'Closed',
  APPROVED: 'Approved',
}
export const StatusPill = ({ status }) => (
  <Pill color={STATUS_COLOR[status] || 'gray'}>{STATUS_TEXT[status] || status}</Pill>
)

export const LevelPill = ({ level }) => (
  <Pill color={String(level).toLowerCase()}>{level.charAt(0) + level.slice(1).toLowerCase()}</Pill>
)

export const badgeInitials = (skill) =>
  skill
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase())
    .slice(0, 2)
    .join('')

export function BadgeCircle({ badge, size = '' }) {
  return <div className={`badge-circle ${badge.level.toLowerCase()} ${size}`}>{badgeInitials(badge.skill)}</div>
}

export function Modal({ title, onClose, children }) {
  return (
    <div className="modal-wrap" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  )
}

export function StarRow({ value }) {
  return (
    <span>
      {'★'.repeat(Math.round(value))}
      {'☆'.repeat(5 - Math.round(value))}
    </span>
  )
}
