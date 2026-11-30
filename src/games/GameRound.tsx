import { useState } from 'react'
import { CircleHelp, RotateCcw, Sparkles } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { situations, type ActivityId, type Situation } from '../content/activities'
import { languages, type Language } from '../content/languages'
import { conversation, firstReply, followedUp, sceneOptions } from '../content/conversation'
import { practiceLabels, rounds, spellingTiles } from '../content/rounds'
import { Speak, VoiceInput, PipAudio } from '../components/Voice'
import { Scene, type SceneName } from '../illustrations/Scenes'
import { Progress } from '../components/UI'
import type { Profile } from '../state/model'
import { usePreferences } from '../state/preferences'
import { useAudio } from '../speech/synthesis'

const sceneNames: Record<Situation, SceneName> = { food: 'market', directions: 'station', intro: 'grove', interview: 'office', help: 'market', phone: 'phone' }
const topicCues = [
  /food|chai|cook|খাবার|खाना|जेवण|உணவு/i,
  /child|memor|ছোটবেলা|बचपन|लहानपण|சிறுவய/i,
  /hobb|music|art|sport|শখ|शौक|छंद|பொழுதுபோக்கு/i,
  /travel|trip|ভ্রমণ|यात्रा|प्रवास|பயணம்/i,
  /object|describ|বর্ণনা|वर्णन|விவரி/i,
  /explain|idea|ধারণা|विचार|கருத்து/i,
  /today|everyday|আজ|आज|இன்று/i,
]

type Props = {
  id: ActivityId
  language: Language
  profile: Profile
  scenario: Situation
  guided: boolean
  stretch: boolean
  onDone: () => void
  onAttempt: () => void
  onHint: () => void
}

export function GameRound({ id, language, profile, scenario, guided, stretch, onDone, onAttempt, onHint }: Props) {
  const settings = usePreferences()
  const [step, setStep] = useState(0)
  const [answer, setAnswer] = useState('')
  const [recorded, setRecorded] = useState(false)
  const [live, setLive] = useState('')
  const [hint, setHint] = useState(guided || settings.hints)
  const [choice, setChoice] = useState(0)
  const [spin, setSpin] = useState(0)
  const [clarify, setClarify] = useState(false)
  const [intent, setIntent] = useState(0)
  const [story, setStory] = useState<string[]>([])
  const [storyMode, setStoryMode] = useState<'scene' | 'memory'>('scene')
  const [closing, setClosing] = useState(false)
  const reduce = useReducedMotion()
  const audio = useAudio()
  const reduced = Boolean(reduce || settings.reduce)
  const [textOpen, setTextOpen] = useState(false)
  const dict = rounds(language)
  const locale = languages[language].locale
  const labels = practiceLabels[language]
  const participation = ['read','short','repeat','quick'].includes(id)
  const dialogue = conversation(language, scenario)
  const preferredTopic = topicCues.findIndex(cue => cue.test([profile.story, profile.objective, profile.comfortableIn, ...profile.goals].join(' ')))
  const count = id === 'short' || id === 'quick' ? 1 : id === 'cafe' ? 2 : guided ? 1 : stretch || id === 'story' ? 3 : 2
  const word = dict.words[(step + choice) % dict.words.length]
  const prompt = id === 'read' ? dict.read[guided ? 0 : step] : id === 'short' ? dict.short
    : id === 'repeat' ? dict.repeat[step] : id === 'spell' ? word
    : id === 'story' ? (storyMode === 'memory' ? [dict.topics[1], dict.topics[6], dict.topics[5]][step] : dict.story[step])
    : id === 'quick' ? dict.topics[choice]
    : closing ? dialogue[4] : clarify && step === 0 ? dialogue[3] : step === 0 ? dialogue[0] : dialogue[intent ? 2 : 1]
  const scene = id === 'repeat' ? 'cave' : id === 'story' ? 'grove' : id === 'cafe' ? sceneNames[scenario] : id === 'quick' ? 'lookout' : 'meadow'
  const tiles = id === 'spell' ? spellingTiles([answer, live].filter(Boolean).join(' '), language) : []
  const target = id === 'spell' ? spellingTiles(word, language) : []
  const showHint = () => { if (!hint) onHint(); setHint(!hint) }

  function advance(option?: number) {
    if (id === 'cafe') {
      if (step === 0) {
        const recognized = option ?? firstReply(scenario, answer)
        if (recognized < 0) { onAttempt(); setClarify(true); return }
        setIntent(recognized)
        setClarify(false)
      } else {
        if (option === undefined && !followedUp(scenario, answer)) { onAttempt(); setClarify(true); return }
        setClarify(false)
        setClosing(true)
        setAnswer('')
        return
      }
    }
    if (id === 'story') setStory([...story, answer])
    if (step + 1 >= count) {
      if (id === 'story') { setClosing(true); setAnswer(''); return }
      onDone()
      return
    }
    setStep(step + 1)
    setAnswer('')
    setRecorded(false)
    setTextOpen(false)
    setLive('')
    setHint(guided || settings.hints)
  }

  function reveal() {
    setChoice(spin === 0 ? Math.max(0, preferredTopic) : (choice + 1 + Math.floor(Math.random() * (dict.topics.length - 1))) % dict.topics.length)
    setSpin(spin + 1)
    setAnswer('')
    setRecorded(false)
    setTextOpen(false)
    setHint(guided || settings.hints)
  }

  if (closing) return <section className="game-stage">
    <Scene name={scene} stage={2}/><PipAudio/>
    <h2>{id === 'story' ? 'Your story, in your words' : 'Conversation complete'}</h2>
    {id === 'story' ? <ol className="story-lines">{story.map((line, index) => <li key={index}>{line}</li>)}</ol>
      : <><blockquote lang={locale}>{prompt}</blockquote><Speak text={prompt} locale={locale}/></>}
    <button className="button primary" onClick={onDone}>Finish practice</button>
  </section>

  return <section className={`game-stage stage-${id}`}>
    {id === 'quick' ? <div className="wheel-stage">
      <motion.div className="surprise-wheel" aria-hidden="true" animate={{ rotate: spin * 360 + choice * 51 }} transition={{ duration: reduced ? 0 : .2 }}><Sparkles/></motion.div>
      <button className="button primary" onClick={reveal}>{spin ? 'Spin for another topic' : 'Spin for a topic'}</button>
    </div> : id === 'spell' ? <div className="tile-stage" aria-label="Your letter tiles">
      {(tiles.length ? tiles : Array.from({ length: target.length }, () => '·')).slice(0, 40).map((tile, index) =>
        <span className="letter-tile" key={`${index}-${tile}`}>{tile}</span>)}
    </div> : <Scene name={scene} stage={step}/>}
    <PipAudio/>
    {id !== 'quick' && <div><small>Round {step + 1} of {count}</small><Progress max={count} value={step + 1} aria-label={`Round ${step + 1} of ${count}`}/></div>}
    {id === 'story' && step === 0 && <div className="choices">
      <button className="chip" aria-pressed={storyMode === 'scene'} onClick={() => setStoryMode('scene')}>Describe the scene</button>
      <button className="chip" aria-pressed={storyMode === 'memory'} onClick={() => setStoryMode('memory')}>Tell a memory</button>
    </div>}
    {(id !== 'quick' || spin > 0) && <>
      <div className={`prompt prompt-${id}`}>
        {id === 'cafe' && <span className="eyebrow">MEERA · {situations.find(([key]) => key === scenario)?.[1]}</span>}
        {id === 'spell' && <p>{language === 'en' ? 'Say the letters or type them. You can edit any tile by editing the transcript.' : 'Say the whole word or type it in its own script. The tiles show groups of characters.'}</p>}
        {settings.written === 'always' || textOpen || guided || settings.hints || !audio.voices.some(voice => voice.lang.split('-')[0] === locale.split('-')[0]) || id === 'spell' || Boolean(audio.error)
          ? <blockquote lang={locale}>{prompt}</blockquote>
          : <button type="button" className="text-button" onClick={() => setTextOpen(true)}>Show written prompt</button>}
        <div className="actions">
          <Speak text={prompt} locale={locale} label={labels.listen} automatic={step === 0 && spin <= 1 ? settings.autoplay : settings.autoNext}/>
          <button className="text-button" aria-expanded={hint} onClick={showHint}><CircleHelp size={17}/> {hint ? 'Hide hint' : 'Show hint'}</button>
          {id === 'spell' && <button className="text-button" onClick={() => { setChoice(choice + 1); setAnswer('') }}><RotateCcw size={16}/> Another word</button>}
        </div>
        {hint && <div className="game-hint" lang={locale}>
          {id === 'spell' ? target.join(' · ') : id === 'story' || id === 'quick' ? dict.stem
            : id === 'cafe' ? dialogue[3] : prompt.split(/\s+/).join('  /  ')}
        </div>}
      </div>
      {id === 'cafe' && step === 1 && clarify && <p className="notice" role="status">Could you tell me a little more, or choose to move on?</p>}
      <VoiceInput key={`${step}-${id === 'spell' ? word : ''}-${spin}`} id="practice-answer" locale={locale} label={labels.response} value={answer} onLive={setLive} onChange={setAnswer} onAttempt={onAttempt} onRecorded={setRecorded}/>
      {id === 'spell' && answer.trim() && settings.feedback !== 'minimal' && <p className="notice" role="status">{tiles.join('') === target.join('') ? 'Your tiles match the word.' : 'Compare your tiles with the word above. You can edit them or keep going.'}</p>}
      <div className="actions">
        <button className="button primary" disabled={audio.listening || (!answer.trim() && !(recorded && participation))} onClick={() => advance()}>{id === 'cafe' ? 'Send reply' : step + 1 === count ? (id === 'story' ? 'Read my story' : 'Finish practice') : 'Next round'}</button>
        {participation && !recorded && !answer.trim() && !audio.listening && <button type="button" className="text-button" onClick={() => advance()}>I practised aloud</button>}
        {id === 'cafe' && step === 0 && (clarify || hint) && sceneOptions[scenario].map((option, index) => <button className="button secondary" key={option} onClick={() => advance(index)}>{option}</button>)}
        {id === 'cafe' && step === 1 && (clarify || hint) && <button className="text-button" onClick={() => advance(intent)}>Continue this practice</button>}
      </div>
    </>}
  </section>
}
