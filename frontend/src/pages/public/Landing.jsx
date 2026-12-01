import './Landing.css'
import { Link } from 'react-router-dom'
import { Pill } from '../../components/ui'

// sample listings shown on the home page (illustration only, the real ones need a login)
const SAMPLE = [
  { t: 'Barista', c: "Bo's Coffee · IT Park", tags: ['Part-time', 'Mornings'], pay: '₱75/hr', posted: '21h ago' },
  {
    t: 'ESL Tutor',
    c: 'Cebu Online English · Science Bldg',
    tags: ['Tutoring', 'Work from home'],
    pay: '₱100/hr',
    posted: '2d ago',
  },
  {
    t: 'Graphic Designer',
    c: 'Creative Ad Agency · Cebu Business Park',
    tags: ['Freelance', 'Hybrid'],
    pay: '₱180/hr',
    posted: '3d ago',
  },
]

const STEPS = [
  ['Add your class schedule', 'Enter your timetable once. We only show jobs that fit your free hours.'],
  ['Apply to verified jobs', 'Browse part-time and freelance roles from vetted local employers.'],
  ['Track and get hired', 'Follow each application from pending to accepted in one place.'],
]

function Landing() {
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  return (
    <div>
      <header className="nav-top">
        <span className="brand">
          <img src="/logo.png" alt="" />
          <span>
            Uni<b>Earn</b>
          </span>
        </span>
        <nav>
          <a
            href="#how"
            onClick={(e) => {
              e.preventDefault()
              scrollTo('how')
            }}
          >
            How it works
          </a>
          <Link to="/signup/student">For students</Link>
          <Link to="/signup/employer">For employers</Link>
          <a
            href="#safety"
            onClick={(e) => {
              e.preventDefault()
              scrollTo('safety')
            }}
          >
            Safety
          </a>
        </nav>
        <div className="right">
          <Link to="/login">Log in</Link>
          <Link to="/signup/student" className="btn gold">
            Sign up free
          </Link>
        </div>
      </header>

      <section className="hero">
        <div>
          <span className="badge-top">Made for Cebu City college students</span>
          <h1>Earn between classes, not instead of them.</h1>
          <p className="lead">
            UniEarn matches you with safe, verified part-time and freelance jobs that fit your class schedule, and helps
            local employers find reliable student workers.
          </p>
          <div style={{ display: 'flex', gap: 14 }}>
            <Link to="/signup/student" className="btn gold">
              Find jobs
            </Link>
            <Link to="/signup/employer" className="btn">
              I'm an employer
            </Link>
          </div>
          <p className="tiny">Verified employers &nbsp;•&nbsp; Schedule-friendly &nbsp;•&nbsp; Free for students</p>
        </div>
        <div>
          {SAMPLE.map((j) => (
            <div className="job" key={j.t}>
              <span className="avatar square">{j.t.charAt(0)}</span>
              <div className="info">
                <h3>{j.t}</h3>
                <div className="sub">{j.c}</div>
                <div className="tags">
                  {j.tags.map((t) => (
                    <span className="tag" key={t}>
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <div className="side">
                <span className="pay">{j.pay}</span>
                <Pill color="green">Fits your schedule</Pill>
                <span className="posted">Posted {j.posted}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="how" id="how">
        <h2>How UniEarn works</h2>
        <div className="how-grid">
          {STEPS.map(([t, d], i) => (
            <div className="step" key={t}>
              <div className="num">{i + 1}</div>
              <h3>{t}</h3>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="how" id="safety" style={{ paddingTop: 0 }}>
        <div className="note">
          <h4>Verified by UniEarn</h4>
          <p>
            Employers send their business details and an admin reviews them before they get the verified label on their
            jobs.
          </p>
        </div>
      </section>

      <footer className="footer">
        <span>© UniEarn · Team TSK · CSIT321</span>
        <span>Built for college students in Cebu City</span>
      </footer>
    </div>
  )
}

export default Landing
