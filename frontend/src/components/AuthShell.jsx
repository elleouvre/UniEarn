import './AuthShell.css'
import { Link } from 'react-router-dom'

// navy panel on the left, form on the right. used by sign up, login and the forgot password screens
function AuthShell({ children }) {
  return (
    <div className="auth">
      <div className="auth-left">
        <Link to="/">
          <span className="brand">
            <img src="/logo.png" alt="" />
            <span>
              Uni<b>Earn</b>
            </span>
          </span>
        </Link>
        <h2>
          Your next shift fits
          <br />
          your timetable.
        </h2>
        <ul>
          <li>Jobs matched to your free hours</li>
          <li>Verified local employers only</li>
          <li>Track every application in one place</li>
        </ul>
        <small>Built for college students in Cebu City.</small>
      </div>
      <div className="auth-right">
        <div className="auth-card">{children}</div>
      </div>
    </div>
  )
}

export default AuthShell
