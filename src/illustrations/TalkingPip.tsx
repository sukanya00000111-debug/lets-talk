import { useEffect, useId, useState } from 'react'
import { Square, Volume2, VolumeX } from 'lucide-react'
import { languages, type Language } from '../content/languages'
import { playPrompt, stopSpeaking, useAudio } from '../speech/synthesis'
import { FaceShapes } from './Caricature'

const greetings:Record<Language,string>={
  en:'A little practice goes a long way.',
  hi:'थोड़ा-सा अभ्यास भी बहुत काम आता है।',
  bn:'অল্প একটু অনুশীলনও অনেক কাজে আসে।',
  ta:'சிறிது பயிற்சியும் பெரிய மாற்றத்தைத் தரும்.',
  mr:'थोडासा सरावही खूप उपयोगी पडतो.',
}
export function TalkingPip({language}:{language:Language}) {
  const id=useId()
  const audio=useAudio()
  const [mute,setMute]=useState(()=>sessionStorage.getItem('lets-talk-pip-muted')==='true')
  const playing=audio.playing===id
  const speaking=audio.speaking===id
  const message=greetings[language]
  useEffect(()=>()=>stopSpeaking(id),[id,language])
  function toggleMute(){
    if(!mute)stopSpeaking(id)
    setMute(!mute)
    sessionStorage.setItem('lets-talk-pip-muted',String(!mute))
  }
  return <section className={`talking-pip ${speaking?'pip-speaking':''}`} aria-label="Pip’s greeting">
    <svg className="pip-portrait" viewBox="-8 -7 119 110" aria-hidden="true">
      <defs><linearGradient id={id+'headphones'} x2="0%" y2="100%"><stop stopColor="#9861f1"/><stop offset="1" stopColor="#561eb5"/></linearGradient></defs>
      <g className="pip-head">
        <path className="pip-headband" d="M11 55Q5 19 31 10 54 0 75 17 86 27 88 52" fill="none" stroke="#43217d" strokeWidth="6"/>
        <FaceShapes headset/>
        <g className="pip-headphones">
        <rect x="6" y="42" width="18" height="29" rx="9" fill={`url(#${id}headphones)`}/><rect x="77" y="41" width="18" height="29" rx="9" fill={`url(#${id}headphones)`}/>
        <path d="M13 49v13m74-14v13" stroke="#e1cafd" strokeWidth="2.5" strokeLinecap="round"/>
        <path d="M85 65q-5 12-20 12" fill="none" stroke="#43217d" strokeWidth="3.5" strokeLinecap="round"/><ellipse cx="63" cy="77" rx="6" ry="3.2" fill="#43217d"/>
        </g>
        <path className="pip-sound-marks" d="M97 27l7-7m-4 12 9-3m-9 8 8 2" stroke="#eca137" strokeWidth="3.3" fill="none" strokeLinecap="round"/>
      </g>
    </svg>
    <p lang={languages[language].locale}><span aria-hidden="true" className="pip-waves"><i/><i/><i/></span>{message}</p>
    <div className="actions">
      <button className="text-button" disabled={mute||audio.listening} onClick={()=>playing?stopSpeaking(id):playPrompt(id,message,languages[language].locale)}>{playing?<Square size={17}/>:<Volume2 size={17}/>} {playing?'Stop greeting':'Play greeting'}</button>
      <button className="text-button" onClick={toggleMute} aria-pressed={mute}><VolumeX size={17}/> {mute?'Greeting muted':'Mute greeting'}</button>
    </div>
    {audio.error&&<small role="status">{audio.error}</small>}
  </section>
}
