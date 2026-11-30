import { useEffect, useId, useRef, useState } from 'react'
import { AudioLines, Mic, Square, Volume2 } from 'lucide-react'
import { useSpeech } from '../speech/useSpeech'
import { playPrompt, stopSpeaking, useAudio } from '../speech/synthesis'
import { usePreferences } from '../state/preferences'
import { saveClip } from '../speech/recordings'
import { useTranscript } from '../speech/transcript'
import { TranscriptEditor } from './TranscriptEditor'

export function AudioClip({ clip, autoplay = false }: { clip: Blob; autoplay?: boolean }) {
  const [url, setUrl] = useState('')
  const audio = useAudio()
  const player = useRef<HTMLAudioElement>(null)
  useEffect(() => { if (audio.listening || audio.playing) player.current?.pause() }, [audio.listening, audio.playing])
  useEffect(() => {
    const next = URL.createObjectURL(clip)
    setUrl(next)
    return () => URL.revokeObjectURL(next)
  }, [clip])
  return url ? <audio ref={player} controls autoPlay={autoplay && !audio.listening} src={url} onPlay={() => {
    if (audio.listening) player.current?.pause()
    else stopSpeaking()
  }} aria-label="Your recorded sample"/> : null
}

export function Waveform({ levels }: { levels: number[] }) {
  return <div className="waveform" aria-hidden="true">{levels.map((level, index) => <i key={index} style={{ height: `${Math.max(3, Math.min(32, level * 200))}px` }}/>)}</div>
}

type InputProps = {
  id: string; locale: string; value: string; onChange: (text: string) => void; onAttempt?: () => void
  onLive?: (text: string) => void; label?: string; onRecorded?: (available: boolean) => void
}
export function VoiceInput({ id, locale, value, onChange, onAttempt, onLive, label = 'Your response', onRecorded }: InputProps) {
  const settings = usePreferences()
  const [saveError, setSaveError] = useState(false)
  const captured=useTranscript()
  const responsePrefix=useRef('')
  const applyResponse=(text:string)=>onChange([responsePrefix.current,text].filter(Boolean).join(' ').slice(0,1000))
  const speech = useSpeech(locale, text => {captured.receive(text);applyResponse(text)}, clip => {
    onRecorded?.(true)
    if (settings.record && settings.saveAudio) void saveClip(clip).catch(() => setSaveError(true))
  })
  const active = ['preparing', 'ready', 'listening', 'recording', 'processing'].includes(speech.phase)
  useEffect(() => { onLive?.(speech.interim) }, [speech.interim, onLive])
  const status = {
    idle: '', preparing: 'Preparing microphone…', ready: speech.preparation ? `Starting in ${speech.preparation}…` : 'Ready to speak. Take your time.',
    listening: 'Listening. Finish whenever you’re comfortable.', recording: 'Recording. There’s no rush.',
    processing: 'Finishing your recording or transcript…', complete: speech.clip ? 'Recording complete.' : 'Speaking session complete.',
  }[speech.phase]
  return <div className="voice">
    {speech.canTranscribe || (settings.record && speech.canRecord) ? <div className="voice-bar">
      {!active && <button type="button" className="button voice-button" onClick={() => {
        onRecorded?.(false); onAttempt?.(); setSaveError(false)
        responsePrefix.current=value.trim();captured.reset()
        void speech.start({ capture: settings.record, transcribe: speech.canTranscribe, device: settings.device, countdown: settings.countdown, monitor: !settings.record && Boolean(navigator.mediaDevices) })
      }}><Mic size={17}/> {speech.phase === 'complete' || speech.error || speech.recordError ? 'Retry microphone' : 'Speak your answer'}</button>}
      {!active && settings.record && speech.canRecord && speech.canTranscribe && <button type="button" className="text-button" onClick={() => {
        onRecorded?.(false); onAttempt?.(); setSaveError(false)
        captured.reset()
        void speech.start({ capture: true, transcribe: false, device: settings.device, countdown: settings.countdown })
      }}>Record without transcription</button>}
      {(speech.phase === 'recording' || speech.phase === 'listening' || speech.phase === 'ready') && <button type="button" className="button voice-button" onClick={speech.stop}><Square size={16}/> Done speaking</button>}
      {active && speech.phase !== 'processing' && <button type="button" className="text-button" onClick={speech.cancel}>Cancel</button>}
    </div> : <p className="notice">Voice input is unavailable here. You can type below or check microphone settings.</p>}
    {status && <p className="speech-status" role="status">{status}</p>}
    {(speech.phase === 'recording' || speech.phase === 'listening') && speech.levels.length > 0 && <div className="record-meter"><span>{speech.elapsed}s</span><Waveform levels={speech.levels}/></div>}
    {speech.interim && <p className="live-transcript">{speech.interim}</p>}
    {settings.checkIn > 0 && speech.elapsed >= settings.checkIn && active && <p>Take your time. The microphone stays open until you finish.</p>}
    {(speech.recordError || speech.error || saveError) && <p role="status" className="notice">{speech.recordError} {speech.error} {saveError && 'The clip could not be saved to this browser.'}</p>}
    {speech.clip && settings.playback !== 'never' && (settings.playback === 'ask'
      ? <details><summary>Listen to my clip</summary><AudioClip clip={speech.clip}/></details>
      : <AudioClip clip={speech.clip} autoplay/>)}
    {captured.original?<TranscriptEditor text={captured} locale={locale} onSaved={applyResponse}/>:<>
      <label htmlFor={id}>{label}</label>
      <textarea id={id} value={value} placeholder="Type here…" onChange={event => onChange(event.target.value)} rows={2} maxLength={1000}/>
    </>}
    <small>Browser transcription may send audio to its speech service. Recording is optional and saving is off by default.</small>
  </div>
}
export function Speak({ text, locale, label = 'Hear the prompt', automatic = false, allowReplay, rate }: { text: string; locale: string; label?: string; automatic?: boolean; allowReplay?: boolean; rate?: number }) {
  const id = useId()
  const audio = useAudio()
  const settings = usePreferences()
  const speaking = audio.playing === id
  const [played, setPlayed] = useState('')
  useEffect(() => () => stopSpeaking(id), [id, text, locale])
  useEffect(() => { if (audio.speaking === id) setPlayed(text) }, [audio.speaking, id, text])
  useEffect(() => {
    if (!automatic) return
    const timer = window.setTimeout(() => playPrompt(id, text, locale, rate), 180)
    return () => clearTimeout(timer)
  }, [automatic, id, text, locale, rate])
  if (!window.speechSynthesis) return <small>Prompt audio is unavailable in this browser.</small>
  return <div>
    {(speaking || (allowReplay ?? settings.replay) || played !== text) && <button type="button" className="button voice-button" disabled={audio.listening} onClick={() => speaking ? stopSpeaking(id) : playPrompt(id, text, locale, rate)}>
      {speaking ? <Square size={16}/> : <Volume2 size={17}/>} {speaking ? 'Stop audio' : played === text && label === 'Hear the prompt' ? 'Replay prompt' : label}
    </button>}
    {audio.error && <p role="status" className="notice">{audio.error}</p>}
  </div>
}
export function PipAudio() {
  const { speaking, recording } = useAudio()
  return speaking || recording ? <span className="pip-audio" role="status"><AudioLines size={16}/> {speaking ? 'Pip is speaking' : 'Microphone active'}</span> : null
}
