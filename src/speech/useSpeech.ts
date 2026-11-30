import { useEffect, useRef, useState } from 'react'
import { setListening, setRecording } from './synthesis'

type Result = { isFinal: boolean; 0: { transcript: string } }
type Recognition = {
  lang: string; interimResults: boolean; continuous: boolean
  onresult: ((event: { results: ArrayLike<Result> }) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
  onstart: (() => void) | null
  start(): void; stop(): void; abort(): void
}
const browser = window as Window & { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition }
const Recognizer = browser.SpeechRecognition ?? browser.webkitSpeechRecognition

type Phase = 'idle' | 'preparing' | 'ready' | 'listening' | 'recording' | 'processing' | 'complete'
type Options = { capture: boolean; transcribe: boolean; device: string; countdown: number; monitor?: boolean; autoSilenceMs?:number }
type Run = {
  locale: string
  stream?: MediaStream; recorder?: MediaRecorder; chunks: Blob[]; context?: AudioContext; meter?: number; countdownTimer?: number
  recognizer?: Recognition; timer?: number; finishing?: number; stopping: boolean; audioDone: boolean; textDone: boolean
  text: string[]; latest: string; latestFinal:string; silence?:number; heardSpeech?:boolean; activeSamples?:number; failures: number; fatal: boolean; options: Options; startAt: number; clip?: Blob
}

const messages: Record<string, string> = {
  NotAllowedError: 'Microphone permission was denied. Check your browser settings or type below.',
  NotFoundError: 'No microphone was found. Connect a device or type below.',
  NotReadableError: 'The microphone is busy or unavailable. Try another device or type below.',
  'not-allowed': 'Microphone access was denied. You can type below.',
  'audio-capture': 'The browser transcription service could not access the microphone.',
  network: 'Transcription is unavailable. You can keep recording or type your response.',
}

export function useSpeech(locale: string, onText: (value: string) => void, onClip?: (clip: Blob) => void) {
  const current = useRef<Run | null>(null)
  const callbacks = useRef({ onText, onClip })
  callbacks.current = { onText, onClip }
  const [phase, setPhase] = useState<Phase>('idle')
  const [interim, setInterim] = useState('')
  const [error, setError] = useState('')
  const [recordError, setRecordError] = useState('')
  const [elapsed, setElapsed] = useState(0)
  const [preparation, setPreparation] = useState(0)
  const [levels, setLevels] = useState<number[]>([])
  const [clip, setClip] = useState<Blob>()
  const canRecord = typeof navigator.mediaDevices?.getUserMedia === 'function' && typeof window.MediaRecorder === 'function'

  function release(run: Run, discard: boolean) {
    clearTimeout(run.timer)
    clearTimeout(run.finishing)
    clearTimeout(run.silence)
    clearInterval(run.meter)
    clearInterval(run.countdownTimer)
    if (discard) {
      if (run.recognizer) {
        const recognizer=run.recognizer
        run.recognizer=undefined
        recognizer.onend=null
        recognizer.onstart=null
        recognizer.onresult=null
        recognizer.onerror=null
        recognizer.abort()
      }
      if (run.recorder?.state === 'recording') { run.recorder.onstop = null; run.recorder.stop() }
    }
    run.stream?.getTracks().forEach(track => track.stop())
    if (run.context && run.context.state !== 'closed') void run.context.close().catch(() => {})
    setListening(false)
  }

  useEffect(() => () => {
    const run = current.current
    current.current = null
    if (run) release(run, true)
  }, [locale])

  function cancel() {
    const run = current.current
    current.current = null
    if (run) release(run, true)
    setInterim('')
    setPhase('idle')
    setClip(undefined)
  }

  function closeWhenReady(run: Run) {
    if (current.current !== run || !run.stopping || !run.audioDone || !run.textDone) return
    current.current = null
    release(run, false)
    const text = run.text.join(' ').trim()
    if (text) callbacks.current.onText(text)
    if (run.clip) { setClip(run.clip); callbacks.current.onClip?.(run.clip) }
    setInterim('')
    setPhase('complete')
    if (!text && run.options.transcribe && !run.fatal) setError(previous => previous || 'No transcript came through. You can type, retry, or use your recording.')
  }

  function markSpeechActivity(run:Run){
    if(!run.options.autoSilenceMs||run.stopping||current.current!==run)return
    run.heardSpeech=true
    clearTimeout(run.silence)
    run.silence=window.setTimeout(()=>{
      if(current.current===run)stop()
    },run.options.autoSilenceMs)
  }

  function recognize(run: Run) {
    if (!Recognizer || current.current !== run || run.stopping) return
    const rec = new Recognizer()
    run.recognizer = rec
    rec.lang = run.locale
    rec.continuous = true
    rec.interimResults = true
    rec.onstart = () => {
      if (current.current !== run || rec !== run.recognizer || run.stopping) return
      if (!run.recorder) { setPhase('listening'); setRecording(true) }
    }
    rec.onresult = event => {
      if (current.current !== run || rec !== run.recognizer) return
      const parts = Array.from(event.results)
      const latest=parts.map(part => part[0].transcript.trim()).filter(Boolean).join(' ')
      if(latest&&latest!==run.latest)markSpeechActivity(run)
      run.latest=latest
      run.latestFinal=parts.filter(part=>part.isFinal).map(part=>part[0].transcript.trim()).filter(Boolean).join(' ')
      if (parts.some(part => part.isFinal)) run.failures = 0
      setInterim([...run.text, run.latest].filter(Boolean).join(' '))
    }
    rec.onerror = event => {
      if (current.current !== run || rec !== run.recognizer || event.error === 'no-speech' || event.error === 'aborted') return
      run.fatal = true
      setError(messages[event.error] ?? 'Browser transcription is unavailable. You can type instead.')
    }
    rec.onend = () => {
      if (current.current !== run || run.recognizer !== rec) return
      rec.onresult=null
      rec.onerror=null
      rec.onstart=null
      rec.onend=null
      run.recognizer = undefined
      if (run.latestFinal) run.text.push(run.latestFinal)
      run.latest = ''
      run.latestFinal = ''
      if (run.stopping) { run.textDone = true; closeWhenReady(run); return }
      if (run.fatal || ++run.failures > 4) {
        setError(previous => previous || 'Transcription paused. Your speaking session is still open.')
        if (!run.recorder) setRecording(false)
        return
      }
      run.timer = window.setTimeout(() => recognize(run), 350)
    }
    try { rec.start() }
    catch {
      run.recognizer = undefined
      setError('Browser transcription could not start. You can type instead.')
    }
  }

  async function start(options: Options) {
    if (current.current) return
    const run: Run = { locale, chunks: [], stopping: false, audioDone: true, textDone: true,
      text: [], latest: '', latestFinal:'', failures: 0, fatal: false, options, startAt: 0 }
    current.current = run
    setClip(undefined); setInterim(''); setError(''); setRecordError(''); setLevels([]); setElapsed(0); setPreparation(0)
    setListening(true)
    setPhase('preparing')
    if (options.capture || options.monitor) {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('Microphone access is unavailable here.')
        const stream = await navigator.mediaDevices.getUserMedia({ audio: options.device ? { deviceId: { exact: options.device }, echoCancellation: true } : { echoCancellation: true } })
        if (current.current !== run) { stream.getTracks().forEach(track => track.stop()); return }
        run.stream = stream
        if (options.capture) {
          const recorder = new MediaRecorder(stream)
          run.recorder = recorder
          recorder.ondataavailable = event => { if (event.data.size) run.chunks.push(event.data) }
          recorder.onstart = () => {
            if (current.current !== run || run.stopping) return
            setRecording(true)
            setPhase('recording')
          }
          recorder.onstop = () => {
            if (current.current !== run) return
            if (run.chunks.length) run.clip = new Blob(run.chunks, { type: recorder.mimeType })
            if (run.stopping) stream.getTracks().forEach(track => track.stop())
            run.audioDone = true
            closeWhenReady(run)
          }
          recorder.onerror = () => {
            if (current.current !== run) return
            setRecordError('Recording was interrupted. Transcription and typing are still available.')
            if (!run.stopping) setPhase('listening')
            run.audioDone = true
            closeWhenReady(run)
          }
        }
        try {
          const context = new AudioContext()
          run.context = context
          void context.resume().catch(() => {})
          const analyser = context.createAnalyser()
          analyser.fftSize = 512
          context.createMediaStreamSource(stream).connect(analyser)
          const samples = new Float32Array(analyser.fftSize)
          run.meter = window.setInterval(() => {
            if (current.current !== run || run.stopping) return
            analyser.getFloatTimeDomainData(samples)
            const level = Math.sqrt(samples.reduce((total, sample) => total + sample * sample, 0) / samples.length)
            setLevels(previous => [...previous.slice(-23), level])
            if(run.options.autoSilenceMs){
              run.activeSamples=level>.014?(run.activeSamples??0)+1:0
              if(run.activeSamples&&(run.heardSpeech||run.activeSamples>=3))markSpeechActivity(run)
            }
          }, 75)
        } catch { /* Recording is usable without a meter. */ }
      } catch (failure) {
        if (current.current !== run) return
        const name = failure instanceof Error ? failure.name : ''
        setRecordError(messages[name] ?? 'Recording is unavailable. You can still type.')
        if (!options.transcribe || ['NotAllowedError', 'NotFoundError', 'NotReadableError'].includes(name)) {
          current.current = null
          release(run, true)
          setPhase('idle')
          return
        }
      }
    }
    if (current.current !== run) return
    if (options.transcribe && !Recognizer) setError('Browser transcription is unavailable. You can still record or type.')
    setPhase('ready')
    setPreparation(options.countdown)
    if (options.countdown) run.countdownTimer = window.setInterval(() => setPreparation(value => Math.max(0, value - 1)), 1000)
    run.timer = window.setTimeout(() => {
      if (current.current !== run) return
      clearInterval(run.countdownTimer)
      setPreparation(0)
      run.startAt = performance.now()
      if (run.recorder) {
        try { run.recorder.start(); run.audioDone = false }
        catch { setRecordError('Recording could not start. You can still type.'); run.recorder = undefined }
      }
      if (options.transcribe && Recognizer) recognize(run)
      if (options.monitor && !run.recorder && run.stream) { setPhase('listening'); setRecording(true) }
    }, Math.max(options.countdown * 1000, 150))
  }

  useEffect(() => {
    if (phase !== 'listening' && phase !== 'recording') return
    const timer = window.setInterval(() => {
      if (current.current?.startAt) setElapsed(Math.floor((performance.now() - current.current.startAt) / 1000))
    }, 250)
    return () => clearInterval(timer)
  }, [phase])

  function stop() {
    const run = current.current
    if (!run || run.stopping) return
    run.stopping = true
    clearTimeout(run.silence)
    clearTimeout(run.timer)
    clearInterval(run.meter)
    clearInterval(run.countdownTimer)
    setRecording(false)
    setPhase('processing')
    const rec = run.recognizer
    run.textDone = !rec
    if (rec) {
      try { rec.stop() } catch { run.textDone = true }
    }
    if (run.recorder?.state === 'recording') run.recorder.stop()
    else {
      run.stream?.getTracks().forEach(track => track.stop())
      if (!run.recorder) run.audioDone = true
    }
    run.finishing = window.setTimeout(() => {
      if (current.current !== run) return
      if (run.latestFinal) run.text.push(run.latestFinal)
      if (run.recognizer) { run.recognizer.onend = null; run.recognizer.abort() }
      if (!run.clip && run.chunks.length) run.clip = new Blob(run.chunks, { type: run.recorder?.mimeType })
      run.textDone = true
      run.audioDone = true
      closeWhenReady(run)
    }, 2200)
    closeWhenReady(run)
  }

  return { phase, interim, error, recordError, elapsed, preparation, levels, clip, canRecord, canTranscribe: Boolean(Recognizer), start, stop, cancel }
}
