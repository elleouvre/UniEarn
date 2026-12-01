import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import ProtectedRoute from './components/ProtectedRoute'
import { Loading } from './components/ui'
import { homeFor, useAuth } from './context/AuthContext'

// public + auth
import Landing from './pages/public/Landing'
import SignUpStudent from './pages/public/SignUpStudent'
import SignUpEmployer from './pages/public/SignUpEmployer'
import Login from './pages/auth/Login'
import ForgotPassword from './pages/auth/ForgotPassword'
import CheckEmail from './pages/auth/CheckEmail'
import ResetPassword from './pages/auth/ResetPassword'
import PasswordUpdated from './pages/auth/PasswordUpdated'

// student
import Dashboard from './pages/student/Dashboard'
import FindJobs from './pages/student/FindJobs'
import FilteredResults from './pages/student/FilteredResults'
import JobDetails from './pages/student/JobDetails'
import SavedJobs from './pages/student/SavedJobs'
import Schedule from './pages/student/Schedule'
import Notifications from './pages/student/Notifications'
import MyApplications from './pages/student/MyApplications'
import Profile from './pages/student/Profile'
import Settings from './pages/student/Settings'

// employer
import MyListings from './pages/employer/MyListings'
import PostJob from './pages/employer/PostJob'
import CompanyProfile from './pages/employer/CompanyProfile'

// admin
import Verification from './pages/admin/Verification'

// logged in users skip the landing / login pages
function PublicOnly({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <Loading />
  return user ? <Navigate to={homeFor(user.role)} replace /> : children
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicOnly><Landing /></PublicOnly>} />
      <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
      <Route path="/signup" element={<Navigate to="/signup/student" replace />} />
      <Route path="/signup/student" element={<PublicOnly><SignUpStudent /></PublicOnly>} />
      <Route path="/signup/employer" element={<PublicOnly><SignUpEmployer /></PublicOnly>} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/check-email" element={<CheckEmail />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/password-updated" element={<PasswordUpdated />} />

      {/* student */}
      <Route element={<ProtectedRoute role="STUDENT" />}>
        <Route element={<AppLayout />}>
          <Route path="/student" element={<Dashboard />} />
          <Route path="/student/jobs" element={<FindJobs />} />
          <Route path="/student/jobs/filter" element={<FindJobs />} />
          <Route path="/student/jobs/results" element={<FilteredResults />} />
          <Route path="/student/jobs/:id" element={<JobDetails />} />
          <Route path="/student/saved" element={<SavedJobs />} />
          <Route path="/student/schedule" element={<Schedule />} />
          <Route path="/student/notifications" element={<Notifications />} />
          <Route path="/student/applications" element={<MyApplications />} />
          <Route path="/student/profile" element={<Profile />} />
          <Route path="/student/settings" element={<Settings />} />
        </Route>
      </Route>

      {/* employer */}
      <Route element={<ProtectedRoute role="EMPLOYER" />}>
        <Route element={<AppLayout />}>
          <Route path="/employer" element={<Navigate to="/employer/listings" replace />} />
          <Route path="/employer/listings" element={<MyListings />} />
          <Route path="/employer/post" element={<PostJob />} />
          <Route path="/employer/notifications" element={<Notifications />} />
          <Route path="/employer/company" element={<CompanyProfile />} />
        </Route>
      </Route>

      {/* admin */}
      <Route element={<ProtectedRoute role="ADMIN" />}>
        <Route element={<AppLayout />}>
          <Route path="/admin" element={<Navigate to="/admin/verification" replace />} />
          <Route path="/admin/verification" element={<Verification />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
