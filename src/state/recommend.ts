import { activities, chapters, mainActivities, situations, type ActivityId, type MainActivity, type Situation } from '../content/activities'
import { languages, type Language } from '../content/languages'
import type { Profile, Session } from './model'
import { activityPreference } from './progress'
import { preferences, preferredRound } from './preferences'

const cues: Record<Situation, RegExp> = {
  food: /chai|coffee|order|restaur|food|চা|चाय|चहा|தேநீர்/i,
  directions: /direction|station|route|রাস্তা|रास्ता|रस्ता|வழி/i,
  intro: /introduc|meet new|social situation|পরিচয়|परिचय|அறிமுக/i,
  interview: /interview|job|সাক্ষাৎকার|साक्षात्कार|मुलाखत|நேர்காணல்/i,
  help: /help|assist|ask(?:ing)? (?:a )?question|সাহায্য|मदद|मदत|உதவி/i,
  phone: /phone|calling|telephone|ফোন|फ़ोन|फोन|தொலைபேசி/i,
}

export function suggestedSituations(profile: Profile) {
  const text = [profile.challenge, profile.objective, profile.story, ...(profile.customGoals ?? []), ...profile.goals.filter(goal => ['Job interviews','Phone calls','Social situations','Asking questions'].includes(goal))].join(' ')
  return situations.map(([id]) => id).filter(id => cues[id].test(text))
}
export function scenarioFor(profile: Profile, history: Session[] = []): Situation {
  const options = profile.situations ?? suggestedSituations(profile)
  return options.find(id => !history.some(session => session.scenario === id)) ?? options[0] ?? 'food'
}

const formatActivity: Record<string, MainActivity> = {
  'Guided phrases': 'repeat', 'Reading aloud': 'read', 'Real-life conversations': 'cafe',
  'Quick challenges': 'quick', Storytelling: 'story', 'Word games': 'spell',
}

export function startingPoint(profile: Profile) {
  const text = [profile.challenge, profile.objective, profile.story, ...(profile.customGoals ?? [])].join(' ')
  const situation = (profile.situations ?? suggestedSituations(profile))[0]
  const preferred = (profile.preferredFormats ?? [profile.format]).find(format => Object.hasOwn(formatActivity, format))
  if (preferred) return { id: formatActivity[preferred], reason: `You chose “${preferred}” as your first practice format.` }
  const chosen = [
    ['Read aloud', 'read'], ['Practise everyday conversations', 'cafe'], ['Express my ideas', 'story'], ['Practise spelling', 'spell'], ['Pronunciation practice','repeat'], ['Spontaneous speaking','quick'], ['Job interviews','cafe'], ['Phone calls','cafe'], ['Asking questions','cafe'], ['Social situations','cafe'], ['Speak with confidence', 'quick'],
  ] as const
  const goal = chosen.find(([label]) => profile.goals.includes(label))
  if (situation && (profile.situations?.length || !goal || goal[1] === 'cafe')) {
    return { id: 'cafe' as const, reason: `Your route starts with ${situations.find(([id]) => id === situation)?.[1].toLowerCase()}, a situation from your profile.` }
  }
  if (goal) return { id: goal[1], reason: `Your goal “${goal[0]}” points to this activity.` }
  if (/spell|বানান|वर्तनी/i.test(text)) return { id: 'spell' as const, reason: 'You mentioned spelling in your notes.' }
  if (/stor(y|ies)|গল্প|कहानी/i.test(text)) return { id: 'story' as const, reason: 'You mentioned stories in your notes.' }
  if (/read|পড়|पढ़/i.test(text)) return { id: 'read' as const, reason: 'You mentioned reading in your notes.' }
  if (profile.comfort === 'A gentle start') return { id: 'read' as const, reason: 'You chose a gentle pace, so start with one short line.' }
  return { id: 'read' as const, reason: 'Start with a single word. You can choose a situation or format in your profile to change your route.' }
}

export function didLevel(id: ActivityId, history: Session[]) {
  return history.some(entry => entry.activity === id || (id === 'read' && entry.activity === 'short') || entry.guideFor === id)
}

export function canPlay(id: MainActivity, profile: Profile, history: Session[]) {
  if (didLevel(id, history) || startingPoint(profile).id === id) return true
  const index = mainActivities.indexOf(id)
  return index === 0 || mainActivities.slice(0, index).every(previous => didLevel(previous, history))
}

export function chapterMilestones(history: Session[]) {
  return chapters.map(chapter => chapter.activities.every(id => didLevel(id, history)))
}

export type Recommendation = {
  id: ActivityId
  reason: string
  language: Language
  variant?: 'guided' | 'stretch'
  guideFor?: ActivityId
  branchFrom?: string
  scenario?: Situation
}

const easier: Record<ActivityId, ActivityId> = {
  read: 'short', short: 'repeat', repeat: 'read', cafe: 'cafe', quick: 'story', story: 'story', spell: 'spell',
}

export function sessionKey(entry: Session, index: number) {
  return entry.id ?? `saved-${index}`
}

export function recommend(profile: Profile, history: Session[], allowGuidance = true): Recommendation {
  const start = startingPoint(profile)
  const last = history.at(-1)
  const language = profile.languages[0]
  if (!last) return {
    ...start, language, scenario: start.id === 'cafe' ? scenarioFor(profile) : undefined,
    variant: preferredRound(preferences()) ?? (profile.comfort === 'A gentle start' ? 'guided' : undefined),
  }
  const branchFrom = sessionKey(last, history.length - 1)
  if (allowGuidance && !last.guideFor && (last.feedback === 'challenging' || (last.feedback === 'skipped' && ((last.hints ?? 0) >= 2 || last.attempts >= 3)))) {
    const signal = last.feedback === 'challenging' ? 'you marked it challenging' : (last.hints ?? 0) >= 2 ? 'you used several hints' : 'you made several attempts'
    const tried = history.some(entry => entry.guideFor === last.activity && entry.activity === easier[last.activity])
    const id = tried && last.activity === 'read' ? 'repeat' : tried && last.activity === 'repeat' ? 'short' : easier[last.activity]
    const nextLanguage = profile.languages.includes(last.language) ? last.language : language
    return { id, guideFor: last.activity, branchFrom, language: nextLanguage, scenario: last.scenario,
      variant: 'guided',
      reason: `After ${activities[last.activity].title}, ${signal}. Try ${activities[id].title} with shorter prompts and extra guidance in ${languages[nextLanguage].name}.`,
    }
  }
  const available = mainActivities.filter(id => canPlay(id, profile, history))
  const preferred = (profile.preferredFormats ?? [profile.format]).map(format => formatActivity[format]).filter(id => available.includes(id))
  const next = [start.id, ...preferred, ...available].find(id => !didLevel(id, history))
  const frequent = activityPreference(history)
  const id = next ?? (frequent && frequent !== 'short' && available.includes(frequent) && (frequent !== last.activity || frequent === 'cafe') ? frequent : undefined)
    ?? available.find(candidate => candidate !== last.activity && !history.some(entry => entry.activity === candidate && entry.variant === 'stretch'))
    ?? (start.id === last.activity ? 'read' : start.id)
  const variant = preferredRound(preferences()) ?? (!next || last.feedback === 'comfortable' ? 'stretch' : undefined)
  const scenario = id === 'cafe' ? scenarioFor(profile, history) : undefined
  return { id, variant, language, scenario,
    reason: last.guideFor ? `You finished the guided route from ${activities[last.guideFor].title}. Rejoin the trail with ${activities[id].title}.`
      : !next && id === frequent ? `You’ve chosen ${activities[id].world} more often than other formats. Here’s another round.`
      : id === start.id ? start.reason
      : last.feedback === 'comfortable' ? `You felt comfortable with ${activities[last.activity].title}. Try a longer round of ${activities[id].title}.`
      : `Your practice opened ${activities[id].title}. Try it in ${languages[language].name}.`,
  }
}

export function practiceLink(next: Recommendation) {
  const params = new URLSearchParams({ lang: next.language })
  if (next.variant) params.set('mode', next.variant)
  if (next.branchFrom) params.set('branch', next.branchFrom)
  if (next.scenario) params.set('scene', next.scenario)
  return `/practice/${next.id}?${params}`
}
