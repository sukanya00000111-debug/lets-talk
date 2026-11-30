import { useEffect, useState } from 'react'
import { AudioClip, Waveform } from './Voice'
import { useSpeech } from '../speech/useSpeech'
import { setPreferences, usePreferences } from '../state/preferences'

export function MicrophoneTest({ locale }: { locale: string }) {
  const settings = usePreferences()
  const [inputs, setInputs] = useState<MediaDeviceInfo[]>([])
  const [transcript, setTranscript] = useState('')
  const [noise, setNoise] = useState(false)
  const speech = useSpeech(locale, setTranscript)
  const active = !['idle', 'complete'].includes(speech.phase)
  async function devices() {
    try {
      const list = await navigator.mediaDevices.enumerateDevices()
      setInputs(list.filter(device => device.kind === 'audioinput' && device.deviceId))
    } catch { /* Device labels may require permission. */ }
  }
  useEffect(() => { void devices() }, [speech.phase])
  function begin(capture: boolean, check = false) {
    setNoise(check)
    setTranscript('')
    void speech.start({ capture: capture && !check, transcribe: !capture, device: settings.device, countdown: 0, monitor: check })
  }
  const average = speech.levels.reduce((sum, level) => sum + level, 0) / Math.max(1, speech.levels.length)
  return <section className="settings-group">
    <h2>Test your microphone</h2><p>Recording and browser transcription can work independently. Test samples are temporary.</p>
    {inputs.length > 0 && <label>Recording input<select value={inputs.some(input => input.deviceId === settings.device) ? settings.device : ''} onChange={event => setPreferences({ device: event.target.value })}>
      <option value="">System default</option>{inputs.map((device, index) => <option key={device.deviceId} value={device.deviceId}>{device.label || `Microphone ${index + 1}`}</option>)}</select></label>}
    <div className="actions">
      {!active && <><button className="button primary" disabled={!speech.canRecord} onClick={() => begin(true)}>Record a test sample</button>
        <button className="button secondary" disabled={!speech.canTranscribe} onClick={() => begin(false)}>Test transcription</button>
        <button className="text-button" disabled={!speech.canRecord} onClick={() => begin(true, true)}>Check ambient input</button></>}
      {active && <><button className="button primary" disabled={speech.phase === 'processing'} onClick={noise ? speech.cancel : speech.stop}>{noise ? 'Finish ambient check' : 'Done speaking'}</button><button className="text-button" onClick={speech.cancel}>Cancel test</button></>}
    </div>
    {!speech.canRecord && <p>Audio recording is unavailable in this browser or context.</p>}
    {!speech.canTranscribe && <p>Browser transcription is unavailable here.</p>}
    {active && <p role="status">{{ idle: '', complete: '', preparing: 'Preparing microphone…', ready: 'Ready to speak.', recording: 'Microphone active.', listening: 'Listening.', processing: 'Finishing…' }[speech.phase]}</p>}
    <Waveform levels={speech.levels}/>
    {noise && active && speech.levels.length > 0 && <p>Approximate input {average < .012 ? 'is quiet' : average < .055 ? 'is noticeable' : 'is strong'}. This is relative to your microphone, without calibration.</p>}
    {(speech.recordError || speech.error) && <p className="notice" role="status">{speech.recordError} {speech.error}</p>}
    {(speech.interim || transcript) && <p className="live-transcript">{speech.interim || transcript}</p>}
    {speech.clip && !noise && <AudioClip clip={speech.clip}/>}
  </section>
}
