import { useSyncExternalStore } from 'react'
import { preferences as practicePreferences } from '../state/preferences'

type AudioState = { voices: SpeechSynthesisVoice[]; speaking: string | null; playing: string | null; listening: boolean; recording: boolean; error: string }
type VoiceSettings = { rate: number; choices: Record<string, string> }

interface VoiceProvider {
  voices(): SpeechSynthesisVoice[]
  onVoicesChanged(listener: () => void): void
  create(text: string): SpeechSynthesisUtterance
  speak(utterance: SpeechSynthesisUtterance): void
  cancel(): void
}

const engine = window.speechSynthesis
const synth: VoiceProvider | undefined = engine ? {
  voices: () => engine.getVoices(),
  onVoicesChanged: listener => engine.addEventListener('voiceschanged', listener),
  create: text => new SpeechSynthesisUtterance(text),
  speak: utterance => engine.speak(utterance),
  cancel: () => engine.cancel(),
} : undefined
const subscribers = new Set<() => void>()
let state: AudioState = { voices: synth?.voices() ?? [], speaking: null, playing: null, listening: false, recording: false, error: '' }
let preferences: VoiceSettings = { rate: .92, choices: {} }
try {
  const stored = JSON.parse(localStorage.getItem('lets-talk-voices') ?? 'null')
  if (stored && typeof stored.rate === 'number' && stored.choices) preferences = stored
} catch { /* Browser storage is optional. */ }
let current: SpeechSynthesisUtterance | null = null
let pauseTimer: number | undefined
function publish(update: Partial<AudioState>) {
  state = { ...state, ...update }
  subscribers.forEach(listener => listener())
}
synth?.onVoicesChanged(() => publish({ voices: synth.voices() }))
function subscribe(listener: () => void) {
  subscribers.add(listener)
  return () => { subscribers.delete(listener) }
}
export function useAudio() {
  return useSyncExternalStore(subscribe, () => state)
}
export function voiceSettings() { return preferences }
export function resetVoiceSettings() { updateVoiceSettings({ rate: .92, choices: {} }) }
export function updateVoiceSettings(settings: VoiceSettings) {
  preferences = settings
  try { localStorage.setItem('lets-talk-voices', JSON.stringify(settings)) } catch { /* Keep settings for this session. */ }
  publish({})
}
export function matchingVoices(voices: SpeechSynthesisVoice[], locale: string) {
  const base = locale.toLowerCase().split('-')[0]
  const settings = practicePreferences()
  const score = (voice: SpeechSynthesisVoice) => (settings.locale === 'india' && voice.lang.toLowerCase() === locale.toLowerCase() ? 120 : 0)
    + (/natural|premium|enhanced|neural/i.test(voice.name) ? (settings.quality === 'enhanced' ? 100 : -20) : 0) + (voice.localService ? 2 : 0)
  return voices.filter(voice => voice.lang.toLowerCase().split('-')[0] === base).sort((a, b) => score(b) - score(a))
}
export function stopSpeaking(owner?: string) {
  if (owner && owner !== state.playing) return
  current = null
  clearTimeout(pauseTimer)
  synth?.cancel()
  publish({ speaking: null, playing: null, error: '' })
}
export function setListening(listening: boolean) {
  if (listening) stopSpeaking()
  publish({ listening, recording: false })
}
export function setRecording(recording: boolean) { publish({ recording }) }
export function playPrompt(owner: string, text: string, locale: string, rate?: number) {
  if (!synth || state.listening) return
  const provider: VoiceProvider = synth
  stopSpeaking()
  const voices = matchingVoices(state.voices, locale)
  if (!voices.length) {
    publish({ error: 'No matching system voice is available yet. The prompt is shown on screen.' })
    return
  }
  const settings = practicePreferences()
  const voice = voices.find(voice => voice.voiceURI === preferences.choices[locale]) ?? voices[0]
  const phrases = text.trim().split(/(?<=[.!?।])\s+/u).filter(Boolean)
  if (settings.repeat) phrases.push(...phrases)
  publish({ playing: owner, error: '' })
  function queue(index: number) {
    if (state.playing !== owner || state.listening) return
    if (index >= phrases.length) { stopSpeaking(owner); return }
    const speech = provider.create(phrases[index])
    speech.lang = voice.lang
    speech.voice = voice
    speech.rate = rate === undefined ? (settings.comfort ? Math.min(.83, preferences.rate) : preferences.rate) : Math.min(rate, preferences.rate)
    speech.pitch = settings.pitch
    speech.volume = settings.volume
    current = speech
    speech.onstart = () => { if (current === speech) publish({ speaking: owner }) }
    speech.onend = () => {
      if (current !== speech) return
      publish({ speaking: null })
      pauseTimer = window.setTimeout(() => queue(index + 1), settings.pause)
    }
    const failed = () => {
      if (current !== speech) return
      current = null
      publish({ playing: null, speaking: null, error: 'Prompt audio could not play. You can read the prompt on screen.' })
    }
    speech.onerror = failed
    try { provider.speak(speech) } catch { failed() }
  }
  queue(0)
}
