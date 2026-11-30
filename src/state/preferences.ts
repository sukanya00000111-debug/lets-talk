import { useSyncExternalStore } from 'react'

const key = 'lets-talk-practice-settings'
const defaults = {
  record: false, saveAudio: false, playback: 'ask', comfort: false, guided: false,
  duration: 3, countdown: 0, checkIn: 0, hints: false, autoplay: false, autoNext: false, difficulty: 'adaptive',
  repeat: false, replay: true, reduce: false, large: false, written: 'always',
  feedback: 'balanced', pitch: 1, volume: 1, pause: 220, quality: 'enhanced',
  locale: 'india', device: '', mixed: false, reminderMinutes: 0,
}
export type Preferences = typeof defaults
let current = defaults
try { current = { ...defaults, ...JSON.parse(localStorage.getItem(key) ?? '{}') } } catch { /* Browser storage is optional. */ }
const subscribers = new Set<() => void>()
const subscribe = (listener: () => void) => { subscribers.add(listener); return () => { subscribers.delete(listener) } }
export const preferences = () => current
export const usePreferences = () => useSyncExternalStore(subscribe, preferences)
export function setPreferences(patch: Partial<Preferences>) {
  current = { ...current, ...patch }
  try { localStorage.setItem(key, JSON.stringify(current)) } catch { /* Keep defaults in memory. */ }
  subscribers.forEach(listener => listener())
}
export function resetPreferences() { setPreferences(defaults) }
export function preferredRound(settings: Preferences): 'guided' | 'stretch' | undefined {
  if (settings.comfort || settings.guided || settings.difficulty === 'gentle') return 'guided'
  if (settings.difficulty === 'stretch') return 'stretch'
  return settings.duration <= 2 ? 'guided' : settings.duration >= 5 ? 'stretch' : undefined
}
