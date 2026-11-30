import { DAYS, toMin, fmtTime } from './format'

// the week grid and the free-hours maths use 7 AM to 7 PM, Monday to Saturday
export const WIN_START = 7 * 60
export const WIN_END = 19 * 60
export const GRID_DAYS = DAYS.slice(0, 6)

export const classesOn = (classes, day) =>
  classes.filter((c) => c.dayOfWeek === day).sort((a, b) => toMin(a.startTime) - toMin(b.startTime))

// the gaps between classes inside the window, at least 30 minutes long
export function freeBlocks(classes, day) {
  const out = []
  let cursor = WIN_START
  for (const c of classesOn(classes, day)) {
    const s = Math.max(toMin(c.startTime), WIN_START)
    if (s - cursor >= 30) out.push([cursor, s])
    cursor = Math.max(cursor, Math.min(toMin(c.endTime), WIN_END))
  }
  if (WIN_END - cursor >= 30) out.push([cursor, WIN_END])
  return out
}

export const freeHours = (classes) =>
  Math.round(GRID_DAYS.reduce((sum, d) => sum + freeBlocks(classes, d).reduce((s, [a, b]) => s + (b - a), 0), 0) / 60)

// "Classes 8 AM – 12 PM" + "Free from 1 PM" for the dashboard
export function dayGlance(classes, day) {
  const list = classesOn(classes, day)
  if (list.length === 0) return { top: 'No classes', bottom: 'Free all day' }
  const first = toMin(list[0].startTime)
  const last = Math.max(...list.map((c) => toMin(c.endTime)))
  const bottom = last <= 17 * 60 ? `Free from ${fmtTime(last)}` : `Free before ${fmtTime(first)}`
  return { top: `Classes ${fmtTime(first)} – ${fmtTime(last)}`, bottom }
}
