// small formatting helpers shared by every page

// same order + spelling as java DayOfWeek
export const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY']

// "MONDAY" -> "Monday"
export const cap = (s) => (s ? s.charAt(0) + s.slice(1).toLowerCase() : '')
// "MONDAY" -> "Mon"
export const dayShort = (d) => cap(d).slice(0, 3)

// "08:30" or "08:30:00" -> 510 (minutes). null if empty
export function toMin(t) {
  if (!t) return null
  const [h, m] = String(t).split(':').map(Number)
  return h * 60 + (m || 0)
}

// 510 -> "8:30 AM", 480 -> "8 AM"
export function fmtTime(min) {
  if (min == null) return ''
  const h = Math.floor(min / 60)
  const m = min % 60
  const ap = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 || 12
  return m ? `${h12}:${String(m).padStart(2, '0')} ${ap}` : `${h12} ${ap}`
}

// "08:00:00", "12:00:00" -> "8 AM – 12 PM"
export const fmtRange = (start, end) => `${fmtTime(toMin(start))} – ${fmtTime(toMin(end))}`

// 75 -> "₱75"
export const peso = (n) => (n == null || n === '' ? '₱—' : `₱${Number(n).toLocaleString('en-PH')}`)

// iso date -> "Nov 3, 2026"
export const shortDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'

// iso date -> "5m ago", "21h ago", "3d ago"
export function timeAgo(d) {
  if (!d) return ''
  const s = Math.max(0, (Date.now() - new Date(d).getTime()) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`
  if (s < 86400 * 30) return `${Math.floor(s / 86400)}d ago`
  return shortDate(d)
}

// the shift line for a job: "Mon, Wed 8 AM – 12 PM", else the free text schedule
export function jobShift(job) {
  if (job?.workDays?.length && job.startTime && job.endTime) {
    const days = DAYS.filter((d) => job.workDays.includes(d)).map(dayShort).join(', ')
    return `${days} ${fmtRange(job.startTime, job.endTime)}`
  }
  return job?.schedule || 'Flexible'
}

// all the job's text in lowercase, used by the client-side filters
export const jobText = (job) =>
  [job?.title, job?.description, job?.schedule, job?.skill, job?.location].filter(Boolean).join(' ').toLowerCase()
