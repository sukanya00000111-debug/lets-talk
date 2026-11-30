import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { AdventureNav, useSidebarPreference } from './components/AdventureNav'
import { activities, situations, type ActivityId } from './content/activities'
import type { Language } from './content/languages'
import { Home } from './pages/Home'
import { Journey } from './pages/Journey'
import { Onboarding } from './pages/Onboarding'
import { Practice } from './pages/Practice'
import { QuickGame } from './pages/QuickGame'
import { quickGames } from './content/quickGames'
import { Profile } from './pages/Profile'
import { Welcome } from './pages/Welcome'
import { Settings } from './pages/Settings'
import { usePracticeStore } from './state/store'
import { recommend, sessionKey, type Recommendation } from './state/recommend'
import { ChapterGame } from './pages/ChapterGame'
import { village } from './content/adventure'
import { unlocked } from './state/adventure'
import { usePreferences } from './state/preferences'
import './styles.css'
import './village.css'
import './final-village.css'

type Store = ReturnType<typeof usePracticeStore>
function QuickRoute({store}:{store:Store}) {
  const {id}=useParams()
  const game=quickGames.find(item=>item.id===id)
  if(!store.profile)return <Navigate to="/onboarding" replace/>
  return game?<QuickGame key={game.id} id={game.id} primary={store.profile.languages[0]??'en'} history={store.quickHistory} save={store.completeQuick}/>:<Navigate to="/home#quick-practice" replace/>
}

function ActivityRoute({ store }: { store: Store }) {
  const { id } = useParams()
  const location = useLocation()
  const [query] = useSearchParams()
  if (!store.profile) return <Navigate to="/onboarding" replace/>
  if (!id || !Object.hasOwn(activities, id)) return <Navigate to="/journey" replace/>
  const activity = id as ActivityId
  const branch = query.get('branch')
  const source = store.history.findIndex((entry, index) => sessionKey(entry, index) === branch)
  const alternative = source >= 0 ? recommend(store.profile, store.history.slice(0, source + 1)) : null
  const guided = alternative?.branchFrom === branch && alternative.id === activity ? alternative : null
  const language = store.profile.languages.find(value => value === query.get('lang')) as Language | undefined
  const scenario = situations.find(([value]) => value === query.get('scene'))?.[0]
  const mode = query.get('mode')
  const route: Partial<Recommendation> = guided ?? { language, scenario, variant: mode === 'guided' || mode === 'stretch' ? mode : undefined }
  return <Practice key={location.key} id={activity} route={route} profile={store.profile} history={store.history} onComplete={store.complete}/>
}

function VillageRoute({store}:{store:Store}) {
  const {id}=useParams()
  const data=village.find(chapter=>chapter.id===id)
  if(!store.profile)return <Navigate to="/onboarding" replace/>
  if(!data||!unlocked(store.adventure,data.id))return <Navigate to="/journey" replace/>
  return <ChapterGame key={data.id} chapter={data.id} state={store.adventure} primary={store.profile.languages[0]??'en'} update={(chapter,action,duration,language)=>store.playChapter(chapter,action,language,duration)}/>
}

function App() {
  const store = usePracticeStore()
  const settings = usePreferences()
  const current = useLocation()
  const { profile, history } = store
  const sidebar = useSidebarPreference()
  const [showReminder, setShowReminder] = useState(false)
  const [reminderCycle, setReminderCycle] = useState(0)
  useEffect(() => {
    setShowReminder(false)
    if (!profile || !settings.reminderMinutes) return
    const timer = window.setTimeout(() => setShowReminder(true), settings.reminderMinutes * 60_000)
    return () => clearTimeout(timer)
  }, [Boolean(profile), history.length, settings.reminderMinutes, reminderCycle])
  useEffect(() => {
    if(current.hash)requestAnimationFrame(()=>document.getElementById(current.hash.slice(1))?.scrollIntoView())
    else window.scrollTo(0, 0)
  }, [current.pathname,current.hash])
  useEffect(() => {
    document.documentElement.classList.toggle('reduce-app-motion', settings.reduce)
    document.documentElement.classList.toggle('large-app-text', settings.large)
  }, [settings.reduce, settings.large])
  const onboarding = <Navigate to="/onboarding" replace/>
  return <MotionConfig reducedMotion={settings.reduce ? 'always' : 'user'}>
    <div className={`app-shell ${current.pathname==='/journey'?'world-shell':''}`} data-expanded={sidebar.expanded}>
    <AdventureNav expanded={sidebar.expanded} toggle={sidebar.toggle}/>
    <div className="app-content" id="app-content" tabIndex={-1}>
    {showReminder && profile && !['/practice/','/quick/','/chapter/','/journey'].some(path=>current.pathname.startsWith(path)) && <div className="frame notice practice-reminder" role="status">
      <span>Ready for a small practice break?</span><Link className="text-button" to="/home" onClick={() => setReminderCycle(value => value + 1)}>Open practice</Link><button className="text-button" onClick={() => setReminderCycle(value => value + 1)}>Dismiss</button>
    </div>}
    {store.saveError && <p className="frame notice" role="status">Browser storage is unavailable. Your progress may be lost when you reload.</p>}
    <Routes>
      <Route path="/" element={<Welcome returning={Boolean(profile)} language={profile?.languages[0]}/>}/>
      <Route path="/onboarding" element={<Onboarding existing={profile} onSave={store.saveProfile}/>}/>
      <Route path="/profile" element={profile ? <Profile profile={profile} history={history} adventure={store.adventure} save={store.saveProfile}/> : onboarding}/>
      <Route path="/settings" element={<Settings profile={profile} save={store.saveProfile} clearHistory={store.clearHistory} reset={store.reset}/>}/>
      <Route path="/home" element={profile ? <Home profile={profile} history={history} adventure={store.adventure} quickHistory={store.quickHistory}/> : onboarding}/>
      <Route path="/activities" element={<Navigate to="/home#quick-practice" replace/>}/>
      <Route path="/practice" element={<Navigate to="/home#quick-practice" replace/>}/>
      <Route path="/history" element={profile ? <Home profile={profile} history={history} adventure={store.adventure} quickHistory={store.quickHistory} view="history"/> : onboarding}/>
      <Route path="/achievements" element={profile ? <Home profile={profile} history={history} adventure={store.adventure} view="achievements"/> : onboarding}/>
      <Route path="/journey" element={profile ? <Journey state={store.adventure}/> : onboarding}/>
      <Route path="/chapter/:id" element={<VillageRoute store={store}/>}/>
      <Route path="/practice/:id" element={<ActivityRoute store={store}/>}/>
      <Route path="/quick/:id" element={<QuickRoute store={store}/>}/>
      <Route path="*" element={<Navigate to="/" replace/>}/>
    </Routes>
    </div></div>
  </MotionConfig>
}

createRoot(document.getElementById('root')!).render(<StrictMode><BrowserRouter><App/></BrowserRouter></StrictMode>)
