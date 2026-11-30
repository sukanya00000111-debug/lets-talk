import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, CalendarDays, ChevronRight, Clock3, Compass, Footprints, Gamepad2, Languages, Lightbulb, MessagesSquare, Settings2, Shield, Star, Target, Trophy, Zap } from 'lucide-react'
import { activities, goals, situations } from '../content/activities'
import { languages, type Language } from '../content/languages'
import { Face } from '../illustrations/Caricature'
import { Progress } from '../components/UI'
import type { Profile as ProfileData, Session } from '../state/model'
import { practiceLink, recommend, suggestedSituations } from '../state/recommend'
import { activityPreference, chapterFor, practiceSummary } from '../state/progress'
import { nextChapter, unlocked, worldInventory, type Adventure } from '../state/adventure'
import { village } from '../content/adventure'
import { AdventureArt } from '../illustrations/AdventureArt'
import { usePreferences } from '../state/preferences'
import { useAudio, voiceSettings } from '../speech/synthesis'
import { VoiceInput } from '../components/Voice'

const styles = [
  ['Gentle Starter', Footprints, 'meadow'], ['Explorer', Compass, 'lookout'], ['Storyteller', BookOpen, 'grove'],
  ['Everyday Practiser', MessagesSquare, 'market'], ['Challenge Seeker', Zap, 'cave'],
] as const
const avatarScenes = ['pip','meadow','cave','grove','market','lookout'] as const
const avatarNames = {pip:'Pip',meadow:'Turquoise',cave:'Violet glasses',grove:'Green curls',market:'Rose',lookout:'Sky blue'}

export function Profile({ profile, history, adventure, save }: { profile: ProfileData; history: Session[]; adventure: Adventure; save: (profile: ProfileData) => void }) {
  const [custom, setCustom] = useState('')
  const [editGoal, setEditGoal] = useState<number>()
  const [editingIntro, setEditingIntro] = useState(false)
  const [intro, setIntro] = useState(profile.story)
  const prefs = usePreferences()
  const audio = useAudio()
  const voiceChoice = voiceSettings().choices[languages[profile.languages[0]].locale]
  const voiceName = voiceChoice ? audio.voices.find(voice=>voice.voiceURI===voiceChoice)?.name ?? 'Selected voice unavailable' : 'Automatic voice'
  const inferred = suggestedSituations(profile)
  const selected = profile.situations ?? inferred
  const first = recommend(profile, [])
  const summary = practiceSummary(history)
  const frequent = activityPreference(history)
  const guidedCount = history.filter(entry => entry.branchFrom).length
  const favourite = profile.preferredFormats ?? (profile.format ? [profile.format] : [])
  const suggested = prefs.comfort || prefs.guided || profile.comfort === 'A gentle start' || guidedCount >= 2 ? 0
    : frequent === 'story' || favourite.includes('Storytelling') || profile.goals.includes('Express my ideas') ? 2
    : frequent === 'cafe' || favourite.includes('Real-life conversations') || profile.goals.includes('Practise everyday conversations') ? 3
    : frequent === 'quick' || favourite.includes('Quick challenges') || profile.goals.includes('Spontaneous speaking') ? 4 : 1
  const reason = suggested === 0 ? (guidedCount >= 2 ? `You completed ${guidedCount} guided routes.` : 'You chose a gentle pace or extra guidance.')
    : suggested === 2 ? (frequent === 'story' ? 'Story Builder is your most-played format.' : 'Your goals or choices include storytelling and expressing ideas.')
    : suggested === 3 ? (frequent === 'cafe' ? 'Conversations are your most-played format.' : 'Your goals or choices include everyday conversations.')
    : suggested === 4 ? 'Your practice includes quick or spontaneous speaking.' : summary.types >= 2 ? `You’ve explored ${summary.types} practice formats.` : 'Try different activities to see which ones fit your practice.'
  const style = styles.find(entry => entry[0] === profile.style) ?? styles[suggested]
  const [styleName, StyleIcon] = style
  const avatar = avatarScenes.find(value => value === profile.avatar) ?? 'pip'
  const quote = [['What feels tricky', profile.challenge], ['Where you feel at ease', profile.comfortableIn], ['What you want to practise', profile.objective]].filter(([, value]) => value?.trim())
  const customGoals = profile.customGoals ?? []
  const updateLanguage = (id: Language) => {
    if (profile.languages[0] === id) return
    save({ ...profile, languages: profile.languages.includes(id) ? profile.languages.filter(value => value !== id) : [...profile.languages, id] })
  }
  const chapter = nextChapter(adventure)
  const inventory = worldInventory(adventure)
  const complete = adventure.completed.length
  const xp = summary.xp + inventory.xp
  return <main className="page wide-progress">
    <header className="page-heading"><h1>Profile</h1><p>Your communication goals, progress and preferences.</p></header>
    <section className="panel profile-summary" aria-label="Profile summary">
      <div className="profile-identity"><Face variant={avatar}/><div>
        <h2>{profile.name || 'Your practice profile'}</h2><p>The First Village · {chapter?.title ?? 'Stage complete'}</p>
        {!history.length&&<p>Your adventure is just beginning!</p>}
        {profile.story&&<p className="profile-intro">{profile.story}</p>}
        <Link className="text-button" to="/onboarding">Edit profile</Link>
      </div></div>
      <div className="profile-progress"><div className="profile-stats">
        <span><Zap/><strong>{summary.sessions}</strong> Sessions</span><span><CalendarDays/><strong>{summary.days}</strong> Days</span><span><Gamepad2/><strong>{complete}</strong> Chapters</span><span><Star/><strong>{xp}</strong> XP</span>
      </div><div className="profile-level"><small>{complete} of 6 chapters complete</small><Progress aria-label="The First Village progress" max={6} value={complete}/></div></div>
    </section>
    <div className="profile-grid">
      <section className="panel profile-full"><div className="section-heading"><h2>My journey</h2><Link className="text-button" to="/journey">Continue journey</Link></div>
        <div className="chapter-markers">{village.map(item=><div className="chapter-marker" key={item.id}><AdventureArt kind={item.id}/><strong>{item.title}</strong><small>{adventure.completed.includes(item.id)?'Complete':unlocked(adventure,item.id)?'Unlocked':'Locked'}</small></div>)}</div>
        <p>{inventory.coins} game coins · {inventory.jars} honey jars · {inventory.plots} plots · {inventory.buildings} buildings{inventory.hall?' · Meeting hall':''}</p>
      </section>
      <section className="panel profile-full"><h2 className="section-title"><Target size={22}/> Communication goals</h2>
        <div className="choices">{goals.map(goal => <button key={goal} className="chip" aria-pressed={profile.goals.includes(goal)} onClick={() => save({ ...profile, goals: profile.goals.includes(goal) ? profile.goals.filter(value => value !== goal) : [...profile.goals, goal] })}>{profile.goals.includes(goal) && '✓ '}{goal}</button>)}</div>
        {customGoals.map((goal, index) => <div className="custom-goal" key={index}><span>{goal}</span><button className="text-button" onClick={() => { setEditGoal(index); setCustom(goal) }}>Edit</button><button className="text-button" onClick={() => {
          save({ ...profile, customGoals: customGoals.filter((_, i) => i !== index) }); setEditGoal(undefined); setCustom('')
        }}>Remove</button></div>)}
        <form className="custom-goal" onSubmit={event => {
          event.preventDefault()
          const value = custom.trim()
          if (!value) return
          save({ ...profile, customGoals: editGoal === undefined ? [...customGoals, value] : customGoals.map((goal, index) => index === editGoal ? value : goal) })
          setCustom(''); setEditGoal(undefined)
        }}><input aria-label="Custom goal" maxLength={125} value={custom} onChange={event => setCustom(event.target.value)} placeholder="A goal of your own"/><button className="button secondary" disabled={!custom.trim()}>{editGoal === undefined ? 'Add goal' : 'Save goal'}</button></form>
      </section>
      <section className="panel profile-full profile-situations"><h2 className="section-title"><MessagesSquare size={22}/> Situations to practise</h2>
        {profile.situations === undefined && inferred.length > 0 && <p>These suggestions come from words in your notes. Confirm or change them.</p>}
        <div className="choices">{situations.map(([id,label]) => <button key={id} className="chip" aria-pressed={selected.includes(id)} onClick={() => save({ ...profile, situations: selected.includes(id) ? selected.filter(value => value !== id) : [...selected, id] })}>{selected.includes(id) && '✓ '}{label}</button>)}</div>
        {profile.situations === undefined && inferred.length > 0 && <button className="text-button" onClick={() => save({ ...profile, situations: inferred })}>Confirm suggested situations</button>}
      </section>
      <section className="panel profile-languages"><h2 className="section-title"><Languages size={22}/> Practice languages</h2>
        <label className="inline-field">Primary practice language<select value={profile.languages[0]} onChange={event => {
          const id = event.target.value as Language
          save({ ...profile, languages: [id, ...profile.languages.filter(existing => existing !== id)] })
        }}>{Object.entries(languages).map(([id,value]) => <option key={id} value={id}>{value.name}</option>)}</select></label>
        <div className="choices">{(Object.keys(languages) as Language[]).filter(id => id !== profile.languages[0]).map(id => <button className="chip" key={id} aria-pressed={profile.languages.includes(id)} onClick={() => updateLanguage(id)}>{profile.languages.includes(id) && '✓ '}{languages[id].name}</button>)}</div>
        <p>You can manually switch languages in practice. Each browser recognition attempt uses one locale.</p>
      </section>
      <section className="panel profile-preferences"><h2 className="section-title"><Settings2 size={22}/> My preferences</h2><ul>
        {[`${prefs.duration} minute target`,profile.comfort || 'Flexible pace',prefs.comfort || prefs.guided ? 'Guided' : 'Independent',`${prefs.difficulty} difficulty`,`${prefs.feedback} feedback`,voiceName,`Voice speed ${voiceSettings().rate.toFixed(2)}×`,prefs.reminderMinutes ? `Reminder after ${prefs.reminderMinutes} min` : 'Reminders off',...favourite].map(value=><li key={value}><span aria-hidden="true">◆</span> {value}</li>)}
      </ul></section>
      <div className="profile-aside"><section className="panel"><div><h2 className="section-title"><Lightbulb size={22}/> Practice insight</h2>
        <p>{frequent ? `You’ve chosen ${activities[frequent].world} more often than other formats.` : guidedCount>=2 ? `You’ve completed ${guidedCount} guided routes.` : summary.types>=2 ? `You’ve explored ${summary.types} practice formats across ${summary.days} ${summary.days===1?'day':'days'}.` : 'Your practice insights will grow as you explore different activities.'}</p>
        {!history.length && <Link className="text-button" to={practiceLink(first)}>Start your first practice</Link>}</div>
      </section>
      <nav className="profile-shortcuts" aria-label="Profile shortcuts">
        <Link to="/history"><Clock3 size={21}/> View practice history <ChevronRight size={18}/></Link>
        <Link to="/achievements"><Trophy size={21}/> View achievements <ChevronRight size={18}/></Link>
        <Link to="/settings?section=privacy"><Shield size={21}/> Manage privacy and data <ChevronRight size={18}/></Link>
        <Link to="/settings"><Settings2 size={21}/> Edit preferences <ChevronRight size={18}/></Link>
      </nav></div>
      <details className="panel"><summary>About me</summary>
        {editingIntro ? <><VoiceInput id="profile-intro" value={intro} locale={languages[profile.languages[0]].locale} onChange={setIntro} label="In your own words"/>
          <div className="actions"><button className="button primary" onClick={() => { save({ ...profile, story: intro }); setEditingIntro(false) }}>Save introduction</button><button className="text-button" onClick={() => setEditingIntro(false)}>Cancel</button></div></>
          : <><p className="personal-quote">{profile.story || 'Tell us a little about yourself.'}</p><button className="text-button" onClick={() => { setIntro(profile.story); setEditingIntro(true) }}>{profile.story ? 'Edit introduction' : 'Add an introduction'}</button></>}
        <label className="inline-field">Profile avatar<select value={avatar} onChange={event => save({ ...profile, avatar: event.target.value })}>{avatarScenes.map(value => <option key={value} value={value}>{avatarNames[value]}</option>)}</select></label>
        {quote.map(([label, value]) => <div className="quote-block" key={label}><strong>{label}</strong><p className="personal-quote">{value}</p></div>)}
      </details>
      <details className="panel"><summary>My practice style</summary>
        {profile.style === 'dismissed' ? <button className="text-button" onClick={() => save({ ...profile, style: undefined })}>Show suggested style</button> : <>
          <h3><StyleIcon size={20}/> {styleName}</h3>
          <p>{profile.style ? 'You picked this practice style.' : reason} Your style describes how you like to practise.</p>
          <button className="text-button" onClick={() => save({ ...profile, style: 'dismissed' })}>Hide style</button>
        </>}
        <label className="inline-field">Practice style<select value={profile.style ?? ''} onChange={event => save({ ...profile, style: event.target.value || undefined })}>
          <option value="">Suggested from my practice</option>{styles.map(([value]) => <option key={value}>{value}</option>)}<option value="dismissed">Hidden</option>
        </select></label>
        <div className="next-up"><strong>{chapterFor(first.id).title} · {activities[first.id].world}</strong><p>{first.reason}</p><Link className="text-button" to={practiceLink(first)}>Try starting activity</Link></div>
      </details>

    </div>
  </main>
}
