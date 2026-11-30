import { jobText, toMin } from './format'

// filters live in the url so the filter panel, the results page and the back button all agree
export const PAY_CHIPS = [75, 100, 150]
export const AVAIL_CHIPS = ['Mornings', 'Evenings', 'Weekends']
export const MODE_CHIPS = ['On-site', 'Hybrid', 'Remote']
export const TYPE_CHIPS = ['Part-time', 'Freelance', 'Internship']
export const CATEGORY_CHIPS = ['Tutoring', 'Food & Beverage', 'Retail', 'Office']

const list = (p, k) => (p.get(k) ? p.get(k).split(',').filter(Boolean) : [])

export function readFilters(params) {
  return {
    q: params.get('q') || '',
    skill: params.get('skill') || '',
    minPay: params.get('minPay') || '',
    fits: params.get('fits') === '1',
    avail: list(params, 'avail'),
    mode: list(params, 'mode'),
    type: list(params, 'type'),
    cat: list(params, 'cat'),
  }
}

export function writeFilters(f) {
  const p = new URLSearchParams()
  if (f.q) p.set('q', f.q)
  if (f.skill) p.set('skill', f.skill)
  if (f.minPay) p.set('minPay', f.minPay)
  if (f.fits) p.set('fits', '1')
  ;['avail', 'mode', 'type', 'cat'].forEach((k) => f[k].length && p.set(k, f[k].join(',')))
  return p.toString()
}

// how many filters are on (the number shown on the Filters button)
export const countFilters = (f) =>
  (f.skill ? 1 : 0) +
  (f.minPay ? 1 : 0) +
  (f.fits ? 1 : 0) +
  f.avail.length +
  f.mode.length +
  f.type.length +
  f.cat.length

// what the backend can filter itself
export const apiQuery = (f) => ({ keyword: f.q, skill: f.skill, minPay: f.minPay, fitsMySchedule: f.fits })

const WORDS = {
  'on-site': ['on-site', 'onsite', 'on site'],
  remote: ['remote', 'work from home', 'wfh'],
  hybrid: ['hybrid'],
  'part-time': ['part-time', 'part time'],
  freelance: ['freelance'],
  internship: ['internship', 'intern'],
  'food & beverage': ['food', 'beverage', 'coffee', 'cafe', 'barista', 'restaurant', 'crew'],
  tutoring: ['tutor'],
  retail: ['retail', 'cashier', 'store'],
  office: ['office', 'admin', 'clerk', 'encoder'],
}
const anyWord = (text, label) => (WORDS[label.toLowerCase()] || [label.toLowerCase()]).some((w) => text.includes(w))

function matchesAvail(job, label) {
  const text = jobText(job)
  const start = toMin(job.startTime)
  if (label === 'Mornings') return (start != null && start < 12 * 60) || text.includes('morning')
  if (label === 'Evenings') return (start != null && start >= 17 * 60) || text.includes('evening')
  return job.workDays?.some((d) => d === 'SATURDAY' || d === 'SUNDAY') || text.includes('weekend')
}

// the chips the backend has no field for (availability, work mode, job type, category) are matched on the job text
export function clientFilter(jobs, f) {
  return jobs.filter((j) => {
    const text = jobText(j)
    if (f.avail.length && !f.avail.some((a) => matchesAvail(j, a))) return false
    if (f.mode.length && !f.mode.some((m) => anyWord(text, m))) return false
    if (f.type.length && !f.type.some((t) => anyWord(text, t))) return false
    if (f.cat.length && !f.cat.some((c) => anyWord(text, c))) return false
    return true
  })
}

// best match first: jobs that fit the schedule, then unknown, then clashes
const rank = (j) => (j.conflictsWithMySchedule === false ? 0 : j.conflictsWithMySchedule == null ? 1 : 2)
export const bestMatch = (jobs) => [...jobs].sort((a, b) => rank(a) - rank(b))
