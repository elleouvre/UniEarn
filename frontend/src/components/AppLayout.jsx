import './AppLayout.css'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import Logo from './Logo'
import { Avatar } from './ui'
import { useAuth } from '../context/AuthContext'

// sidebar links per role. only pages that exist so far
const LINKS = {
  STUDENT: [
    ['/student', 'Dashboard'],
    ['/student/jobs', 'Find jobs'],
    ['/student/applications', 'My applications'],
    ['/student/saved', 'Saved jobs'],
    ['/student/schedule', 'My schedule'],
    ['/student/notifications', 'Notifications'],
    ['/student/profile', 'Profile'],
    ['/student/settings', 'Settings'],
  ],
  EMPLOYER: [
    ['/employer/listings', 'My listings'],
    ['/employer/post', 'Post a job'],
    ['/employer/notifications', 'Notifications'],
    ['/employer/company', 'Company profile'],
  ],
  ADMIN: [['/admin/verification', 'Verification']],
}

// sidebar + page area for logged-in screens
function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const out = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <Logo size={24} />
        </div>
        <nav>
          {(LINKS[user?.role] || []).map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/student'}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="me">
          <Avatar name={user?.name} />
          <div className="who">
            <b>{user?.name}</b>
            <small>{user?.role?.toLowerCase()}</small>
          </div>
        </div>
        <button className="btn block" onClick={out}>
          Log out
        </button>
      </aside>
      <main className="main">
        <Outlet />
      </main>
    </div>
  )
}

export default AppLayout
