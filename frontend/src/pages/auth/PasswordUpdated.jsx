import { Link } from 'react-router-dom'
import AuthShell from '../../components/AuthShell'

function PasswordUpdated() {
  return (
    <AuthShell>
      <div className="center">
        <div className="big-check">✓</div>
        <h1 style={{ fontSize: 24 }}>Password updated</h1>
        <p className="lead" style={{ marginTop: 8 }}>
          You can now log in with your new password.
        </p>
        <Link to="/login" className="btn gold block">
          Back to log in
        </Link>
      </div>
    </AuthShell>
  )
}

export default PasswordUpdated
