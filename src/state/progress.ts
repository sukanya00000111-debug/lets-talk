import { activities, chapters, type ActivityId } from '../content/activities'
import type { Session } from './model'

export const xpFor = (history: Session[]) => history.filter(entry => !entry.chapter).length * 20 + new Set(history.filter(entry => entry.reward).map(entry => entry.date)).size * 10
export const chapterFor = (id: ActivityId) => chapters.find(chapter => chapter.activities.some(activity => activity === (id === 'short' ? 'read' : id))) ?? chapters[0]
export function practiceSummary(history: Session[]) {
  const days = new Set(history.map(entry => entry.date)).size
  const types = new Set(history.map(entry => entry.activity === 'short' ? 'read' : entry.activity)).size
  return { days, types, xp: xpFor(history), sessions: history.length }
}
export function activityPreference(history: Session[]) {
  if (history.length < 3) return undefined
  const counts = new Map<Session['activity'], number>()
  for (const entry of history) {
    const id = entry.activity === 'short' ? 'read' : entry.activity
    counts.set(id, (counts.get(id) ?? 0) + 1)
  }
  const ordered = [...counts].sort((a, b) => b[1] - a[1])
  return ordered[0] && ordered[0][1] >= 2 && ordered[0][1] > (ordered[1]?.[1] ?? 0) ? ordered[0][0] : undefined
}
export const activityName = (id: ActivityId) => activities[id].world
