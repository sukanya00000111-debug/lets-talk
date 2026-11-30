import { useRef, useState } from 'react'
import { Check } from 'lucide-react'
import { Face } from '../illustrations/Caricature'
import { Link } from 'react-router-dom'
import { ActivityIcon, LanguagePicker } from '../components/UI'
import { GameRound } from '../games/GameRound'
import { activities, situations, type ActivityId, type Situation } from '../content/activities'
import { languages, type Language } from '../content/languages'
import { dayKey, type Feedback, type Profile, type Session } from '../state/model'
import { practiceLink, recommend, scenarioFor, type Recommendation } from '../state/recommend'
import { preferredRound, usePreferences } from '../state/preferences'

export function Practice({ id, route, profile, history, onComplete }: {
  id: ActivityId; route: Partial<Recommendation>; profile: Profile; history: Session[]; onComplete: (session: Session) => void
}) {
  const [language, setLanguage] = useState<Language>(route.language ?? profile.languages[0])
  const [scenario, setScenario] = useState<Situation>(route.scenario ?? scenarioFor(profile, history))
  const [attempts, setAttempts] = useState(0)
  const [hints, setHints] = useState(0)
  const [mode, setMode] = useState<'guided' | 'stretch' | 'standard' | undefined>(route.variant)
  const prior = route.branchFrom ? history.find(entry => entry.branchFrom === route.branchFrom) : undefined
  const [phase, setPhase] = useState<'practice' | 'reflect' | 'done'>(prior ? 'done' : 'practice')
  const [result, setResult] = useState<Session | null>(prior ?? null)
  const [reflection, setReflection] = useState('')
  const started = useRef(Date.now())
  const prefs = usePreferences()
  const effectiveMode = mode === 'standard' ? undefined : mode ?? preferredRound(prefs)
  const completion = useRef<string | null>(null)
  const description = activities[id]

  function finish(feedback: Feedback) {
    if (completion.current) return
    completion.current = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`
    const session: Session = {
      id: completion.current, activity: id, language, feedback, date: dayKey(), attempts, hints,
      scenario: id === 'cafe' ? scenario : undefined, guideFor: route.guideFor, branchFrom: route.branchFrom,
      variant: effectiveMode, routeReason: route.reason, duration: Math.max(1, Math.round((Date.now() - started.current) / 1000)), reflection: reflection.trim() || undefined,
    }
    onComplete(session)
    setResult(session)
    setPhase('done')
  }

  if (phase === 'done' && result) {
    const updated = history.some(entry => entry.id === result.id) ? history : [...history, result]
    const next = recommend(profile, updated)
    return <main className="frame narrow"><section className="panel celebration">
      <Face expression="celebrating"/><h1>Small step, big moment.</h1>
      <p>{prior && !completion.current ? 'This guided practice is already saved.' : 'You earned 20 XP for practising.'} {result.guideFor && 'Your guided route is part of your journey.'}</p>
      {history.some(entry => entry.id === result.id && entry.reward) && <p className="tag">Daily mission complete · +10 XP</p>}
      <div className="next-up"><strong>Up next · {activities[next.id].title}</strong><p>{next.reason}</p></div>
      <div className="actions">
        <Link className="button primary" to={practiceLink(next)}>Try the next step</Link>
        {next.guideFor && <Link className="button secondary" to={practiceLink(recommend(profile, updated, false))}>Continue on the main trail</Link>}
        <Link className="button secondary" to={`/practice/${id === 'short' ? 'read' : id}?retry=${result.id}`}>Try this game again</Link>
        <Link className="text-button" to="/journey">See my route</Link>
        <Link className="text-button" to="/home">Back home</Link>
      </div>
    </section></main>
  }

  function clearCounters() { setAttempts(0); setHints(0) }
  return <main className="frame narrow practice">
    <Link className="text-button" to="/journey">Back to journey</Link>
    <section className="panel game">
      <div className="game-banner"><span className="icon-tile"><ActivityIcon id={id}/></span><div>
        <span className="eyebrow">{description.title}</span><h1>{description.world}</h1><p>{description.description}</p>
      </div></div>
      <div className="game-body">
        {phase === 'reflect' ? <>
          <h2>How did that feel?</h2><p>{prefs.feedback === 'encouraging' ? 'You made time to practise. What would make your next step feel right for you?' : prefs.feedback === 'minimal' ? 'Optional feedback.' : 'Your answer helps Pip suggest a next step.'}</p>
          {prefs.feedback !== 'minimal' && <label className="reflection-field">Optional reflection<textarea value={reflection} onChange={event => setReflection(event.target.value)} maxLength={300} rows={2}/></label>}
          <div className="choices">
            <button className="button primary" onClick={() => finish('comfortable')}><Check size={18}/> Felt comfortable</button>
            <button className="button secondary" onClick={() => finish('challenging')}>Felt challenging</button>
            <button className="text-button" onClick={() => finish('skipped')}>Skip reflection</button>
          </div>
        </> : <>
          <div className="game-options">
            <LanguagePicker value={language} options={prefs.mixed ? Object.keys(languages) as Language[] : profile.languages} onChange={value => { setLanguage(value); clearCounters() }}/>
            {id === 'cafe' && <label className="language-picker">Situation<select value={scenario} onChange={event => { setScenario(event.target.value as Situation); clearCounters() }}>
              {situations.map(([key, label]) => <option value={key} key={key}>{label}</option>)}
            </select></label>}
            {!route.guideFor && ['read', 'spell', 'repeat', 'story'].includes(id) && <label className="language-picker">Round length<select value={effectiveMode ?? 'standard'} onChange={event => {
              const selected = event.target.value
              setMode(selected === 'guided' || selected === 'stretch' ? selected : 'standard')
              clearCounters()
            }}><option value="guided">Short and guided</option><option value="standard">Standard</option><option value="stretch">Longer round</option></select></label>}
          </div>
          {route.guideFor && <p className="notice">{route.reason}</p>}
          <GameRound key={`${language}-${scenario}-${mode}`} id={id} language={language} scenario={scenario} profile={profile}
            guided={effectiveMode === 'guided'} stretch={effectiveMode === 'stretch'} onDone={() => setPhase('reflect')}
            onAttempt={() => setAttempts(count => count + 1)} onHint={() => setHints(count => count + 1)}/>
        </>}
      </div>
    </section>
  </main>
}
