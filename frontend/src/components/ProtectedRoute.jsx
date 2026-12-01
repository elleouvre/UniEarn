import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth, homeFor } from '../context/AuthContext'
import { Loading } from './ui'

// only lets the given role in. wrong role goes to their own home, no login goes to /login
function ProtectedRoute({ role }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Loading />
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  if (role && user.role !== role) return <Navigate to={homeFor(user.role)} replace />
  return <Outlet />
}

export default ProtectedRoute
