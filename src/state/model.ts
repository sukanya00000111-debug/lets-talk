import type { ActivityId, Situation } from '../content/activities'
import type { Language } from '../content/languages'
import type { Chapter } from '../content/adventure'

export type Profile = {
  name: string
  story: string
  challenge: string
  objective: string
  languages: Language[]
  goals: string[]
  format: string
  preferredFormats?: string[]
  comfort: string
  comfortableIn?: string
  situations?: Situation[]
  avatar?: string
  style?: string
  customGoals?: string[]
}

export type Feedback = 'challenging' | 'comfortable' | 'skipped'
export type Session = {
  chapter?: Chapter
  activity: ActivityId
  language: Language
  feedback: Feedback
  date: string
  attempts: number
  id?: string
  hints?: number
  guideFor?: ActivityId
  branchFrom?: string
  scenario?: Situation
  variant?: 'guided' | 'stretch'
  routeReason?: string
  duration?: number
  reward?: boolean
  reflection?: string
}

export const blankProfile: Profile = {
  name: '', story: '', challenge: '', objective: '', languages: ['en'], goals: [], format: '', comfort: '',
  comfortableIn: '',
}

export function dayKey(date = new Date()) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, '0')).join('-')
}
export function streak(history: Session[]) {
  const days = new Set(history.map(session => session.date))
  const date = new Date()
  if (!days.has(dayKey(date))) date.setDate(date.getDate() - 1)
  let count = 0
  while (days.has(dayKey(date))) {
    count++
    date.setDate(date.getDate() - 1)
  }
  return count
}
