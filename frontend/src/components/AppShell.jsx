import './AppShell.css'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Avatar } from './ui'
import useFetch from '../utils/useFetch'

const STUDENT_LINKS = [
  ['/student', 'Dashboard', true],
  ['/student/jobs', 'Find Jobs'],
  ['/student/applications', 'Applications'],
  ['/student/schedule', 'Schedule'],
  ['/student/saved', 'Saved Jobs'],
  ['/student/notifications', 'Notifications', false, true],
  ['/student/profile', 'Profile'],
]
const EMPLOYER_LINKS = [
  ['/employer', 'Dashboard', true],
  ['/employer/post', 'Post a Job'],
  ['/employer/applicants', 'Applicants'],
  ['/employer/listings', 'My Listings'],
  ['/employer/notifications', 'Notifications', false, true],
  ['/employer/company', 'Company Profile'],
]
const ADMIN_LINKS = [['/admin', 'Verification requests', true]]

// the sidebar layout used by every logged-in screen
function AppShell({ role, children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const links = role === 'EMPLOYER' ? EMPLOYER_LINKS : role === 'ADMIN' ? ADMIN_LINKS : STUDENT_LINKS
  const { data: unread } = useFetch(role === 'ADMIN' ? null : '/api/notifications/unread-count')
  const unreadCount = unread?.unread ?? 0
  const name = role === 'EMPLOYER' ? user?.companyName || user?.name : user?.name

  return (
    <div className="shell">
      <aside className="sidebar">
        <span className="brand">
          <img src="/logo.png" alt="" />
          <span>
            Uni<b>Earn</b>
          </span>
        </span>
        <nav className="nav">
          {links.map(([to, label, end, withCount]) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? 'active' : '')}>
              {label}
              {withCount && unreadCount > 0 && <span className="count">{unreadCount}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="me">
          <Avatar name={name} size="sm" />
          <span>
            {role === 'STUDENT' ? shortName(name) : name}
            {role !== 'STUDENT' && <small>{role === 'ADMIN' ? 'Admin' : 'Employer'}</small>}
          </span>
          <button
            onClick={() => {
              logout()
              navigate('/login')
            }}
          >
            Log out
          </button>
        </div>
      </aside>
      <main className="main">{children}</main>
    </div>
  )
}

// "Sharlene Sanjorjo" -> "Sharlene S."
const shortName = (n = '') => {
  const p = n.trim().split(/\s+/)
  return p.length > 1 ? `${p[0]} ${p[p.length - 1].charAt(0)}.` : n
}

export default AppShell
