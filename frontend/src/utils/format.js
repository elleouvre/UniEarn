// small helpers for dates, times and money. backend values can be strings or arrays, so both are handled.

export const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY']
export const dayShort = (d) => d.charAt(0) + d.slice(1, 3).toLowerCase() // MONDAY -> Mon

export function toMin(t) {
  if (t == null) return null
  if (typeof t === 'number') return t // already minutes
  if (Array.isArray(t)) return t[0] * 60 + (t[1] || 0)
  const [h, m] = String(t).split(':')
  return Number(h) * 60 + Number(m || 0)
}

export function fmtTime(t) {
  const m = toMin(t)
  if (m == null) return ''
  const h = Math.floor(m / 60)
  const mm = m % 60
  const ap = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return mm === 0 ? `${h12} ${ap}` : `${h12}:${String(mm).padStart(2, '0')} ${ap}`
}

export const fmtRange = (a, b) => `${fmtTime(a)} – ${fmtTime(b)}`

// "06:00:00" -> "06:00" for <input type="time">
export const toInputTime = (t) => {
  const m = toMin(t)
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

export function parseDate(v) {
  if (!v) return null
  if (Array.isArray(v)) return new Date(v[0], v[1] - 1, v[2], v[3] || 0, v[4] || 0)
  const s = String(v)
  return new Date(s.length === 10 ? `${s}T00:00:00` : s)
}

export function timeAgo(v) {
  const d = parseDate(v)
  if (!d) return ''
  const mins = Math.floor((Date.now() - d.getTime()) / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export function shortDate(v) {
  const d = parseDate(v)
  return d ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''
}

export function monthYear(v) {
  const d = parseDate(v)
  return d ? d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : ''
}

export const peso = (n) => `₱${Number(n).toLocaleString('en-PH', { maximumFractionDigits: 2 })}`
export const initial = (s) => (s ? String(s).trim().charAt(0).toUpperCase() : '?')
export const cap = (s) => (s ? s.charAt(0) + s.slice(1).toLowerCase() : '')

// "Mon – Fri" when the days are in a row, otherwise "Mon, Wed, Sat"
export function daysLabel(days) {
  if (!days || days.length === 0) return ''
  const sorted = DAYS.filter((d) => days.includes(d))
  const idx = sorted.map((d) => DAYS.indexOf(d))
  const run = idx.every((v, i) => i === 0 || v === idx[i - 1] + 1)
  if (sorted.length > 2 && run) return `${dayShort(sorted[0])} – ${dayShort(sorted[sorted.length - 1])}`
  return sorted.map(dayShort).join(', ')
}

// one line for a job's work time, falls back to the free-text schedule
export function jobShift(job) {
  if (job.startTime && job.endTime && job.workDays?.length) {
    return `${daysLabel(job.workDays)}, ${fmtRange(job.startTime, job.endTime)}`
  }
  return job.schedule || 'Flexible'
}

// all the searchable text of a job, used for the filter chips the backend has no field for
export const jobText = (j) =>
  `${j.title} ${j.description} ${j.schedule} ${j.location} ${j.skill} ${j.companyName}`.toLowerCase()
