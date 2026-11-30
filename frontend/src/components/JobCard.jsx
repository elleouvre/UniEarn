import './JobCard.css'
import { useNavigate } from 'react-router-dom'
import { Avatar, Pill } from './ui'
import { peso, timeAgo } from '../utils/format'

// one job in a list. shows the clash pill when the backend says so
function JobCard({ job, extra, savedAt }) {
  const navigate = useNavigate()
  return (
    <div className="job" onClick={() => navigate(`/student/jobs/${job.id}`)}>
      <Avatar name={job.title} square />
      <div className="info">
        <h3>{job.title}</h3>
        <div className="sub">
          {job.companyName} · {job.location}
        </div>
        <div className="tags">
          {job.skill && <span className="tag">{job.skill}</span>}
          {job.schedule && <span className="tag">{job.schedule}</span>}
        </div>
      </div>
      <div className="side">
        <span className="pay">{peso(job.pay)}/hr</span>
        {job.conflictsWithMySchedule === false && <Pill color="green">Fits your schedule</Pill>}
        {job.conflictsWithMySchedule === true && <Pill color="red">Clashes with {job.conflictingClass}</Pill>}
        {extra}
        <span className="posted">{savedAt ? `Saved ${timeAgo(savedAt)}` : `Posted ${timeAgo(job.postedAt)}`}</span>
      </div>
    </div>
  )
}

export default JobCard
