import { Face } from './Caricature'
import { useAudio } from '../speech/synthesis'
export function World({compact=false}:{compact?:boolean}) {
  const audio=useAudio()
  return <div className={`world ${compact?'world-compact':''}`} aria-hidden="true"><Face expression={audio.recording?'listening':audio.speaking?'encouraging':audio.listening?'thinking':'welcome'}/></div>
}