import { useEffect, useState } from 'react'
import type { Profile, Session } from './model'
import { dayKey } from './model'
import { advanceChapter, emptyAdventure, type Adventure, type ChapterAction } from './adventure'
import { village, type Chapter } from '../content/adventure'
import type { Language } from '../content/languages'
import type { QuickResult } from '../content/quickGames'

type Data = { profile: Profile | null; history: Session[]; adventure: Adventure; quickHistory: QuickResult[] }
const key = 'lets-talk-v1'
const empty: Data = { profile: null, history: [], adventure: emptyAdventure, quickHistory: [] }

function restore(): Data {
  try {
    const raw = localStorage.getItem(key)
    const saved = raw ? JSON.parse(raw) as Data | null : null
    return saved && Array.isArray(saved.history) && (saved.profile === null || saved.profile?.languages?.length)
      ? { ...saved, adventure: saved.adventure?.version === 1 ? saved.adventure : emptyAdventure, quickHistory:Array.isArray(saved.quickHistory)?saved.quickHistory:[] } : empty
  } catch {
    return empty
  }
}

export function usePracticeStore() {
  const [data, setData] = useState(restore)
  const [saveError, setSaveError] = useState(false)
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(data))
      setSaveError(false)
    } catch {
      setSaveError(true)
    }
  }, [data])

  return {
    ...data,
    saveError,
    saveProfile(profile: Profile) { setData(previous => ({ ...previous, profile })) },
    playChapter(id: Chapter, action: ChapterAction, language: Language, duration: number) {
      setData(previous => {
        const adventure = advanceChapter(previous.adventure, id, action)
        if (adventure === previous.adventure) return previous
        const finished = adventure.runs[id]?.result === 'finished' && previous.adventure.runs[id]?.result !== 'finished'
        if (!finished) return { ...previous, adventure }
        const activity = village.find(chapter => chapter.id === id)!.activity
        const entry: Session = { chapter:id, activity, language, duration, date:dayKey(), attempts:0, feedback:'skipped' }
        return { ...previous, adventure, history:[...previous.history, entry] }
      })
    },
    complete(session: Session) {
      setData(previous => {
        if (previous.history.some(entry => (session.id && entry.id === session.id) ||
          (session.branchFrom && entry.branchFrom === session.branchFrom))) return previous
        const reward = !previous.history.some(entry => entry.date === session.date && entry.reward)
        return { ...previous, history: [...previous.history, { ...session, reward }] }
      })
    },
    completeQuick(result:QuickResult){setData(previous=>previous.quickHistory.some(entry=>entry.id===result.id)?previous:{...previous,quickHistory:[...previous.quickHistory,result]})},
    clearHistory() { setData(previous => ({ ...previous, history: [], quickHistory:[] })) },
    reset() {
      try {
        localStorage.removeItem(key)
      } catch {
        setSaveError(true)
      }
      setData(empty)
    },
  }
}
