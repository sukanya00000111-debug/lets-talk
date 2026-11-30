import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Headphones, Mic, Settings2, Shield, Sparkles } from 'lucide-react'
import { LanguagePicker } from '../components/UI'
import { AudioClip, Speak } from '../components/Voice'
import { MicrophoneTest } from '../components/MicrophoneTest'
import { languages, type Language } from '../content/languages'
import { matchingVoices, resetVoiceSettings, updateVoiceSettings, useAudio, voiceSettings } from '../speech/synthesis'
import { resetPreferences, setPreferences, usePreferences } from '../state/preferences'
import { deleteClips, listClips } from '../speech/recordings'
import type { Profile } from '../state/model'

const sections = [['voice','Voice and playback',Headphones],['practice','Practice',Settings2],['comfort','Comfort',Sparkles],['mic','Microphone and access',Mic],['privacy','Privacy',Shield]] as const

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return <label className="setting-toggle"><input type="checkbox" checked={checked} onChange={event => onChange(event.target.checked)}/><span>{label}</span></label>
}
function Choice<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: [T,string][]; onChange: (value: T) => void }) {
  return <label>{label}<select value={value} onChange={event => {
    const option = options.find(([key]) => String(key) === event.target.value)
    if (option) onChange(option[0])
  }}>{options.map(([key,text]) => <option key={key} value={key}>{text}</option>)}</select></label>
}

export function Settings({ profile, save, clearHistory, reset }: { profile: Profile | null; save: (value: Profile) => void; clearHistory: () => void; reset: () => void }) {
  const [query, setQuery] = useSearchParams()
  const section = sections.find(([key]) => key === query.get('section'))?.[0] ?? 'voice'
  const [previewLanguage, setPreviewLanguage] = useState<Language>('en')
  const [status, setStatus] = useState('')
  const [confirm, setConfirm] = useState<'clips' | 'history' | 'everything' | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [clips, setClips] = useState<Awaited<ReturnType<typeof listClips>>>([])
  const language = profile?.languages[0] ?? previewLanguage
  const settings = usePreferences()
  const { voices } = useAudio()
  const voice = voiceSettings()
  const content = languages[language]
  const options = matchingVoices(voices, content.locale)
  useEffect(() => {
    if (section === 'privacy') void listClips().then(setClips).catch(() => {})
  }, [section])
  async function remove() {
    if (deleting) return
    setDeleting(true)
    setStatus('')
    if (confirm === 'history') clearHistory()
    if (confirm === 'everything') { reset(); resetPreferences(); resetVoiceSettings() }
    try {
      if (confirm === 'clips' || confirm === 'everything') { await deleteClips(); setClips([]) }
      setStatus('Selected data cleared.')
      setConfirm(null)
    } catch { setStatus(confirm === 'everything' ? 'Profile, history and settings cleared. The browser could not verify removal of saved recordings.' : 'The browser could not clear saved recordings. Try again or clear this site’s data in browser settings.') }
    finally { setDeleting(false) }
  }
  return <main className="page settings-page">
    <header className="page-heading"><h1>Settings</h1><p>Choose how Pip sounds and how much guidance you want.</p></header>
    <div className="settings-layout">
      <nav className="settings-menu" aria-label="Settings sections">{sections.map(([key,label,Icon]) => <button key={key} className="setting-tab" type="button" aria-pressed={section === key} onClick={() => setQuery(key === 'voice' ? {} : { section: key }, { replace: true })}><Icon size={18}/>{label}</button>)}</nav>
      <div className="panel settings-content" key={section}>
        {section === 'voice' && <section className="settings-group"><h2>Voice and playback</h2><p>Pick from voices the browser makes available for your language.</p>
          <LanguagePicker value={language} options={Object.keys(languages) as Language[]} onChange={id => {
            if (profile) save({ ...profile, languages: [id, ...profile.languages.filter(value => value !== id)] })
            else setPreviewLanguage(id)
          }}/>
          <Choice label="Accent or locale" value={settings.locale} options={[[ 'india','Prefer matching Indian locale'],['any','Any matching language']]} onChange={locale => setPreferences({ locale })}/>
          <Choice label="Voice quality preference" value={settings.quality} options={[[ 'enhanced','Prefer enhanced when labelled'],['standard','Prefer standard']]} onChange={quality => setPreferences({ quality })}/>
          <label>System voice<select value={options.some(option => option.voiceURI === voice.choices[content.locale]) ? voice.choices[content.locale] : ''} onChange={event => updateVoiceSettings({ ...voice, choices: { ...voice.choices, [content.locale]: event.target.value } })}>
            <option value="">Automatic</option>{options.map(option => <option key={option.voiceURI} value={option.voiceURI}>{option.name} ({option.lang})</option>)}
          </select></label>
          {!options.length && <p className="notice">No matching voice is listed on this device yet.</p>}
          <div className="actions">{[[.75,'Slow'],[.92,'Normal'],[1.1,'Fast']].map(([rate,label]) => <button key={rate} className="chip" aria-pressed={voice.rate === rate} onClick={() => updateVoiceSettings({ ...voice, rate: Number(rate) })}>{label}</button>)}</div>
          <label>Fine speech speed <input type="range" min=".65" max="1.25" step=".01" value={voice.rate} onChange={event => updateVoiceSettings({ ...voice, rate: Number(event.target.value) })}/><output>{voice.rate.toFixed(2)}×</output></label>
          <Choice label="Pitch" value={settings.pitch} options={[[.8,'Lower'],[1,'Default'],[1.2,'Higher']]} onChange={pitch => setPreferences({ pitch })}/>
          <label>Volume <input type="range" min="0" max="1" step=".05" value={settings.volume} onChange={event => setPreferences({ volume: Number(event.target.value) })}/></label>
          <Choice label="Pause between sentences" value={settings.pause} options={[[100,'Short'],[220,'Medium'],[500,'Long']]} onChange={pause => setPreferences({ pause })}/>
          <Speak text={`${content.hello} ${content.repeat}`} locale={content.locale} label="Preview voice" allowReplay/>
        </section>}
        {section === 'practice' && <section className="settings-group"><h2>Practice preferences</h2>
          <Toggle label="Play the first example automatically" checked={settings.autoplay} onChange={autoplay => setPreferences({ autoplay })}/>
          <Toggle label="Play the next instruction automatically" checked={settings.autoNext} onChange={autoNext => setPreferences({ autoNext })}/>
          <Toggle label="Repeat spoken prompts once" checked={settings.repeat} onChange={repeat => setPreferences({ repeat })}/>
          <Toggle label="Allow prompt replay" checked={settings.replay} onChange={replay => setPreferences({ replay })}/>
          <Toggle label="Prefer guided practice" checked={settings.guided} onChange={guided => setPreferences({ guided })}/>
          <Toggle label="Show a manual switch for mixed-language practice" checked={settings.mixed} onChange={mixed => setPreferences({ mixed })}/>
          {settings.mixed && <p>Each recognition attempt uses the language you select. You can switch manually between rounds.</p>}
          <Choice label="Preparation before recording starts" value={settings.countdown} options={[[0,'None'],[3,'3 seconds'],[5,'5 seconds'],[10,'10 seconds']]} onChange={countdown => setPreferences({ countdown })}/>
          <Choice label="Preferred practice duration" value={settings.duration} options={[[2,'About 2 minutes'],[3,'About 3 minutes'],[5,'About 5 minutes']]} onChange={duration => setPreferences({ duration })}/>
          <Choice label="Preferred difficulty" value={settings.difficulty} options={[[ 'adaptive','Adapt from my practice'],['gentle','Gentle rounds'],['stretch','More challenge']]} onChange={difficulty => setPreferences({ difficulty })}/>
          {profile && <Choice label="Preferred pace" value={profile.comfort} options={[[ '','Flexible'],['A gentle start','A gentle start'],['Ready to explore','Ready to explore']]} onChange={comfort => save({ ...profile, comfort })}/>}
        </section>}
        {section === 'comfort' && <section className="settings-group"><h2>Comfort and feedback</h2>
          <Toggle label="Comfort mode · shorter rounds, slower prompts and extra guidance" checked={settings.comfort} onChange={comfort => setPreferences({ comfort })}/>
          <Toggle label="Show hints by default" checked={settings.hints} onChange={hints => setPreferences({ hints })}/>
          <Choice label="Feedback style" value={settings.feedback} options={[[ 'encouraging','Encouraging'],['balanced','Balanced'],['minimal','Minimal']]} onChange={feedback => setPreferences({ feedback })}/>
          <Choice label="Written prompts" value={settings.written} options={[[ 'always','Always'],['needed','Show on request when audio is available']]} onChange={written => setPreferences({ written })}/>
          <Choice label="Listen to my recording" value={settings.playback} options={[[ 'ask','Ask me'],['always','Show and try to play'],['never','Never']]} onChange={playback => setPreferences({ playback })}/>
          <Choice label="Optional response check-in" value={settings.checkIn} options={[[0,'No check-in or time limit'],[5,'After 5 seconds'],[10,'After 10 seconds'],[15,'After 15 seconds']]} onChange={checkIn => setPreferences({ checkIn })}/>
          <p>Check-ins never stop a speaking session. Compare your clip with the prompt by playing them in turn.</p>
        </section>}
        {section === 'mic' && <><MicrophoneTest key={language} locale={content.locale}/><section className="settings-group"><h2>Display</h2>
          <Toggle label="Reduce animation" checked={settings.reduce} onChange={reduce => setPreferences({ reduce })}/>
          <Toggle label="Larger text" checked={settings.large} onChange={large => setPreferences({ large })}/>
          <Choice label="In-app practice reminder" value={settings.reminderMinutes} options={[[0,'Off'],[5,'After 5 minutes'],[15,'After 15 minutes'],[30,'After 30 minutes']]} onChange={reminderMinutes => setPreferences({ reminderMinutes })}/>
          <p>Reminders appear while this page stays open. Background reminders depend on browser and hosting support. System reduced-motion preferences also apply.</p></section></>}
        {section === 'privacy' && <section className="settings-group"><h2>Privacy and recordings</h2>
          <p>Browser transcription may process audio remotely. Optional recording creates a temporary clip on this device.</p>
          <Toggle label="Allow recording during practice" checked={settings.record} onChange={record => setPreferences(record ? { record } : { record, saveAudio: false })}/>
          {settings.record && <Toggle label="Save new recordings in this browser" checked={settings.saveAudio} onChange={saveAudio => setPreferences({ saveAudio })}/>}
          {clips.length > 0 && <details><summary>Saved recordings ({clips.length})</summary>{clips.map(clip => <div key={clip.id}><p>{new Date(clip.date).toLocaleString()}</p><AudioClip clip={clip.blob}/></div>)}</details>}
          <div className="actions"><button className="button secondary" onClick={() => setConfirm('clips')}>Delete saved recordings</button><button className="button secondary" onClick={() => setConfirm('history')}>Clear practice history</button><button className="text-button" onClick={() => setConfirm('everything')}>Delete all personal practice data</button></div>
          {confirm && <div className="notice"><p>Clear {confirm === 'clips' ? 'saved recordings' : confirm === 'history' ? 'practice history and earned rewards' : 'your profile, settings, history and recordings'} from this browser?</p>
            <div className="actions"><button className="button destructive" disabled={deleting} onClick={() => void remove()}>{deleting ? 'Clearing data…' : 'Confirm deletion'}</button><button className="text-button" disabled={deleting} onClick={() => setConfirm(null)}>Cancel</button></div></div>}
          {status && <p role="status">{status}</p>}
        </section>}
      </div>
    </div>
  </main>
}
