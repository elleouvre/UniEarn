import { api } from '../api'

// the employer's jobs plus the applications of every job (one request per job)
export async function loadEmployerData() {
  const jobs = await api('/api/jobs/mine')
  const lists = await Promise.all(jobs.map((j) => api(`/api/applications/job/${j.id}`).catch(() => [])))
  const apps = lists.flat()
  return { jobs, apps, byJob: Object.fromEntries(jobs.map((j, i) => [j.id, lists[i]])) }
}

// completed gigs that were not rated yet (the rating call answers 404 when there is none)
export async function unratedGigs(apps) {
  const done = apps.filter((a) => a.status === 'COMPLETED')
  const checks = await Promise.all(
    done.map((a) =>
      api(`/api/ratings/application/${a.id}`)
        .then(() => false)
        .catch(() => true),
    ),
  )
  return done.filter((_, i) => checks[i])
}
