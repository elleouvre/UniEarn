import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import AppShell from './components/AppShell'
import { Loading } from './components/ui'
import { useAuth, homeFor } from './context/AuthContext'

import Landing from './pages/public/Landing'
import SignUp from './pages/public/SignUp'
import Login from './pages/auth/Login'
import ForgotPassword from './pages/auth/ForgotPassword'
import CheckEmail from './pages/auth/CheckEmail'
import ResetPassword from './pages/auth/ResetPassword'
import PasswordUpdated from './pages/auth/PasswordUpdated'

import Dashboard from './pages/student/Dashboard'
import FindJobs from './pages/student/FindJobs'
import FilteredResults from './pages/student/FilteredResults'
import JobDetails from './pages/student/JobDetails'
import ApplicationSubmitted from './pages/student/ApplicationSubmitted'
import MyApplications from './pages/student/MyApplications'
import Schedule from './pages/student/Schedule'
import SavedJobs from './pages/student/SavedJobs'
import Profile from './pages/student/Profile'
import Settings from './pages/student/Settings'
import Resume from './pages/student/Resume'
import EditExperience from './pages/student/EditExperience'
import SkillBadges from './pages/student/SkillBadges'
import BadgeEarned from './pages/student/BadgeEarned'
import Notifications from './pages/student/Notifications'

import EmployerDashboard from './pages/employer/EmployerDashboard'
import PostJob from './pages/employer/PostJob'
import MyListings from './pages/employer/MyListings'
import ApplicantsIndex from './pages/employer/ApplicantsIndex'
import Applicants from './pages/employer/Applicants'
import ApplicantProfile from './pages/employer/ApplicantProfile'
import RateStudent from './pages/employer/RateStudent'
import CompanyProfile from './pages/employer/CompanyProfile'

import Verification from './pages/admin/Verification'

// sidebar around every logged-in page of one role
const Shell = ({ role }) => (
  <AppShell role={role}>
    <Outlet />
  </AppShell>
)

// only lets the given role in. no login -> /login, wrong role -> their own home
function ProtectedRoute({ role }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Loading />
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  if (user.role !== role) return <Navigate to={homeFor(user.role)} replace />
  return <Outlet />
}

// logged-in people skip the public pages and go to their own home
function Public({ children }) {
  const { user, loading } = useAuth()
  if (!loading && user) return <Navigate to={homeFor(user.role)} replace />
  return children
}

function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <Public>
            <Landing />
          </Public>
        }
      />
      <Route path="/signup" element={<Navigate to="/signup/student" replace />} />
      <Route
        path="/signup/student"
        element={
          <Public>
            <SignUp key="student" role="STUDENT" />
          </Public>
        }
      />
      <Route
        path="/signup/employer"
        element={
          <Public>
            <SignUp key="employer" role="EMPLOYER" />
          </Public>
        }
      />
      <Route
        path="/login"
        element={
          <Public>
            <Login />
          </Public>
        }
      />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/check-email" element={<CheckEmail />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/password-updated" element={<PasswordUpdated />} />

      <Route element={<ProtectedRoute role="STUDENT" />}>
        <Route element={<Shell role="STUDENT" />}>
          <Route path="/student" element={<Dashboard />} />
          <Route path="/student/jobs" element={<FindJobs />} />
          <Route path="/student/jobs/filter" element={<FindJobs />} />
          <Route path="/student/jobs/results" element={<FilteredResults />} />
          <Route path="/student/jobs/:id" element={<JobDetails />} />
          <Route path="/student/applied" element={<ApplicationSubmitted />} />
          <Route path="/student/applications" element={<MyApplications />} />
          <Route path="/student/schedule" element={<Schedule />} />
          <Route path="/student/saved" element={<SavedJobs />} />
          <Route path="/student/profile" element={<Profile />} />
          <Route path="/student/settings" element={<Settings />} />
          <Route path="/student/resume" element={<Resume />} />
          <Route path="/student/resume/edit" element={<EditExperience />} />
          <Route path="/student/resume/edit/:id" element={<EditExperience />} />
          <Route path="/student/badges" element={<SkillBadges />} />
          <Route path="/student/badge-earned" element={<BadgeEarned />} />
          <Route path="/student/notifications" element={<Notifications />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role="EMPLOYER" />}>
        <Route path="/employer/rate/:applicationId" element={<RateStudent />} />
        <Route element={<Shell role="EMPLOYER" />}>
          <Route path="/employer" element={<EmployerDashboard />} />
          <Route path="/employer/post" element={<PostJob />} />
          <Route path="/employer/listings" element={<MyListings />} />
          <Route path="/employer/applicants" element={<ApplicantsIndex />} />
          <Route path="/employer/jobs/:jobId/applicants" element={<Applicants />} />
          <Route path="/employer/applicants/:applicationId" element={<ApplicantProfile />} />
          <Route path="/employer/notifications" element={<Notifications />} />
          <Route path="/employer/company" element={<CompanyProfile />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role="ADMIN" />}>
        <Route element={<Shell role="ADMIN" />}>
          <Route path="/admin" element={<Verification />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
