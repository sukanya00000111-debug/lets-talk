import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { formats, goals } from '../content/activities'
import { languages, type Language } from '../content/languages'
import { blankProfile, type Profile } from '../state/model'
import { PipAudio, VoiceInput } from '../components/Voice'
import { LanguagePicker, Progress } from '../components/UI'
import { World } from '../illustrations/World'

const prompts = [
  { title: 'What should we call you?', help: 'I’m Pip, your practice companion. You can introduce yourself with your voice or your keyboard.' },
  { title: 'Which languages feel like home?', help: 'Pick one or more. Choose the one you want to start practising in.' },
  { title: 'What has speaking been like for you?', help: 'Share as much as you feel comfortable with.' },
  { title: 'When does speaking feel tricky?', help: 'Think of a moment you’d like to feel more at ease in, like ordering chai or introducing yourself.' },
  { title: 'What would you like to practise?', help: 'Choose goals that matter to you. You can also describe something specific.' },
  { title: 'Where do you feel at ease?', help: 'You might enjoy chatting with a friend, telling stories, or talking about something you love.' },
  { title: 'How should we start?', help: 'Choose a format and a pace that feel right today.' },
]

function toggle<T>(items: T[], item: T) {
  return items.includes(item) ? items.filter(value => value !== item) : [...items, item]
}

export function Onboarding({ existing, onSave }: { existing: Profile | null; onSave: (profile: Profile) => void }) {
  const [draft, setDraft] = useState(existing ?? blankProfile)
  const [step, setStep] = useState(0)
  const [language, setLanguage] = useState<Language>(draft.languages[0])
  const navigate = useNavigate()
  const prompt = prompts[step]
  const last = step === prompts.length - 1
  const update = <K extends keyof Profile>(key: K, value: Profile[K]) => setDraft(previous => ({ ...previous, [key]: value }))
  const voice = (key: 'name' | 'story' | 'challenge' | 'objective' | 'comfortableIn', label: string) =>
    <VoiceInput key={language} id={key} locale={languages[language].locale} label={label} value={draft[key] ?? ''} onChange={value => update(key, value)}/>

  function advance(skip = false) {
    if (last) {
      onSave({ ...draft, name: draft.name.trim().slice(0, 65), languages: [language, ...draft.languages.filter(id => id !== language)], ...(skip ? { format: '', preferredFormats: [], comfort: '' } : {}) })
      navigate('/profile')
      return
    }
    if (skip) {
      if (step === 0) update('name', '')
      if (step === 2) update('story', '')
      if (step === 3) update('challenge', '')
      if (step === 4) setDraft(previous => ({ ...previous, goals: [], objective: '' }))
      if (step === 5) update('comfortableIn', '')
    }
    setStep(step + 1)
  }

  return <main className="frame onboarding">
    <aside className="onboarding-aside"><span className="eyebrow">MEET PIP</span><World compact/><PipAudio/><strong>One small step<br/>at a time.</strong></aside>
    <section className="panel onboarding-panel">
      <div className="step-label"><span>Getting to know you</span><span>{step + 1} / {prompts.length}</span></div>
      <Progress max={prompts.length} value={step + 1} aria-label="Onboarding progress"/>
      <div key={step}>
        <h1>{prompt.title}</h1><p>{prompt.help}</p>
        {step === 0 && <><LanguagePicker value={language} options={Object.keys(languages) as Language[]} onChange={id => {
          setLanguage(id)
          if (!draft.languages.includes(id)) update('languages', [id, ...draft.languages])
        }}/>{voice('name', 'Your name')}</>}
        {step === 1 && <>
          <div className="choices" aria-label="Preferred languages">{(Object.keys(languages) as Language[]).map(id => <button type="button" className="chip" aria-pressed={draft.languages.includes(id)} disabled={draft.languages.length === 1 && draft.languages[0] === id} key={id} onClick={() => {
            const next = toggle(draft.languages, id)
            update('languages', next)
            if (!next.includes(language)) setLanguage(next[0])
          }}>{languages[id].name}</button>)}</div>
          <LanguagePicker value={language} options={draft.languages} onChange={setLanguage}/>
        </>}
        {step === 2 && voice('story', 'Your experience')}
        {step === 3 && voice('challenge', 'A challenging situation')}
        {step === 4 && <><div className="choices" aria-label="Practice goals">{goals.map(goal => <button type="button" className="chip" aria-pressed={draft.goals.includes(goal)} key={goal} onClick={() => update('goals', toggle(draft.goals, goal))}>{goal}</button>)}</div>{voice('objective', 'A personal practice goal')}</>}
        {step === 5 && voice('comfortableIn', 'A situation that feels comfortable')}
        {last && <>
          <fieldset><legend>Favourite practice formats</legend><div className="choices">{formats.map(format => {
            const selected = draft.preferredFormats ?? (draft.format ? [draft.format] : [])
            return <button type="button" key={format} className="chip" aria-pressed={selected.includes(format)} onClick={() => {
              const next = toggle(selected, format)
              setDraft(previous => ({ ...previous, format: next[0] ?? '', preferredFormats: next }))
            }}>{format}</button>
          })}</div></fieldset>
          <fieldset><legend>Starting pace</legend><div className="choices">{['A gentle start', 'Ready to explore'].map(comfort => <button type="button" key={comfort} className="chip" aria-pressed={draft.comfort === comfort} onClick={() => update('comfort', draft.comfort === comfort ? '' : comfort)}>{comfort}</button>)}</div></fieldset>
        </>}
      </div>
      <div className="form-actions">
        {step > 0 && <button className="text-button" onClick={() => setStep(step - 1)}>Back</button>}
        {step !== 1 && <button className="text-button" onClick={() => advance(true)}>Skip</button>}
        <button className="button primary" onClick={() => advance()}>{last ? 'Create my profile' : 'Continue'}</button>
      </div>
    </section>
  </main>
}
