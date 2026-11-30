import { useState } from 'react'
import { Hammer, ShoppingCart } from 'lucide-react'
import { readingPassage } from '../content/readingPassages'
import { buildingMinWords, markedTranscript, readingMaxMistakes, readingReport, sceneReport } from '../content/villageSpeech'
import { languages, type Language } from '../content/languages'
import { useAudio } from '../speech/synthesis'
import { Recorder } from './HoneyRound'
import { useTranscript } from '../speech/transcript'
import { TranscriptEditor } from '../components/TranscriptEditor'
import cafe from '../assets/stage-one/cafe.jpg'
import market from '../assets/stage-one/market.jpg'
import classroom from '../assets/stage-one/classroom.jpg'
import kitchen from '../assets/stage-one/kitchen.jpg'
import office from '../assets/stage-one/office.jpg'

const scenes=[
  {src:cafe,alt:'Two people talk across a counter. Cups, a metal machine, and a glass case of baked goods stand nearby.'},
  {src:market,alt:'Two people exchange money over a display of fresh produce. Baskets, a scale, and other shoppers surround them.'},
  {src:classroom,alt:'Three people sit together at a desk. One points to a page of marked work. Books and a chalkboard are visible.'},
  {src:kitchen,alt:'People of different ages gather around a worktop. One washes dishes, another cuts food, and another stirs a pot.'},
  {src:office,alt:'A person stands near a screen with a rising graph. People around a long table watch, with laptops open in front of them.'},
]

export function ScenePanorama({round}:{round:number}) {
  return <img className="scene-panorama" {...scenes[round]}/>
}

export function VillageRound({reading,round,language,affordable,onAccept}:{reading:boolean;round:number;language:Language;affordable:boolean;onAccept:(original:string,edited?:string)=>void}) {
  const locale=languages[language].locale
  const text=useTranscript()
  const {original,effective,corrected}=text
  const [retry,setRetry]=useState(0)
  const [notice,setNotice]=useState('')
  const [blocked,setBlocked]=useState(false)
  const [font,setFont]=useState(19)
  const [space,setSpace]=useState(false)
  const audio=useAudio()
  const passage=reading?readingPassage(language,round):''
  const read=reading&&original?readingReport(passage,effective,language):null
  const scene=!reading&&original?sceneReport(effective,round,language):null
  const enabled=!audio.listening&&text.draft===undefined&&Boolean(original)&&(reading?Boolean(read&&read.meaningful&&read.mistakes<=readingMaxMistakes&&affordable):Boolean(scene&&scene.words>=buildingMinWords))
  function clear(){text.reset();setNotice('');setBlocked(false)}
  function accept(){
    if(!enabled)return
    if(!reading&&!scene?.eligible){setNotice('Try describing more of what you can see in the scene.');return}
    onAccept(original,corrected)
  }
  return <div className="village-round">
    {reading?<><div className="reading-tools"><label>Text size <input type="range" min={16} max={32} value={font} onChange={event=>setFont(Number(event.target.value))}/></label>
      <label><input type="checkbox" checked={space} onChange={event=>setSpace(event.target.checked)}/> Wider line spacing</label></div>
      <p className="reading-passage" lang={locale} style={{fontSize:`${font/16}rem`,lineHeight:space?2:1.55}}>{passage}</p>
    </>:<ScenePanorama round={round}/>}
    <div className="village-response">
      <Recorder key={retry} locale={locale} reset={clear} blocked={setBlocked} receive={value=>{text.receive(value);setNotice('')}}/>
      <TranscriptEditor text={text} locale={locale} onSaved={()=>setNotice('')} highlight={read?markedTranscript(effective,language,read.changes.flatMap(change=>change.position===undefined?[]:[change.position])).map(({segment,highlight},i)=>highlight?<mark key={i}>{segment}</mark>:segment):undefined}/>
    </div>
    {blocked&&<p className="notice">This round needs a browser speech transcript. Check microphone access or try another browser. Your previous rounds are saved.</p>}
    {read&&<div className="reading-report">
      <p role="status">{read.mistakes} {read.mistakes===1?'transcription difference':'transcription differences'} detected. {read.mistakes>readingMaxMistakes||!read.meaningful?'Some parts of the passage were difficult to recognise. You can try reading it again at your own pace.':affordable?'You can continue.':'You need enough coins to continue.'}</p>
      {read.changes.length>0&&<details><summary>Review word differences</summary><ul>{read.changes.map(({status,expected,heard},i)=><li key={i}>
        {status==='omitted'?<>Missing · <mark>{expected}</mark></>:status==='inserted'?<>Extra · <mark>{heard}</mark></>:<>Heard <mark>{heard}</mark> instead of {expected}</>}
      </li>)}</ul></details>}
    </div>}
    {reading&&!affordable&&<p className="notice">You need 40 game coins to buy this plot.</p>}
    {!reading&&<p role="status">{scene?.words??0} of {buildingMinWords} words needed</p>}
    {notice&&<p className="notice" role="status">{notice}</p>}
    <div className="actions">
      <button className="button primary" disabled={!enabled} onClick={accept}>{reading?<ShoppingCart size={18}/>:<Hammer size={18}/>} {reading?'Buy plot':'Build it'}</button>
      <button className="text-button" disabled={audio.listening||!original} onClick={()=>{clear();setRetry(value=>value+1)}}>Try again</button>
    </div>
  </div>
}
