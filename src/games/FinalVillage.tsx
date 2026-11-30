import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Clock, SkipForward } from 'lucide-react'
import { Progress } from '../components/UI'
import { Speak } from '../components/Voice'
import { harvestPicture, harvestRelevant, harvestSeconds, harvestTarget, harvestTotal } from '../content/finalVillage'
import { TranscriptEditor } from '../components/TranscriptEditor'
import { useTranscript } from '../speech/transcript'
import { languages, type Language } from '../content/languages'
import { useAudio } from '../speech/synthesis'
import type { ChapterAction, Run } from '../state/adventure'
import { Recorder } from './HoneyRound'
import debateArt from '../assets/final-village/debate.jpg'
import farmArt from '../assets/final-village/farm-vines.jpg'
import foliage from '../assets/final-village/farm-foliage.png'
import melon from '../assets/final-village/melon.png'
import basket from '../assets/final-village/basket.png'
import pictureArt from '../assets/final-village/pictures.jpg'

const situations:Record<Language,string>={
  en:'You are a parent meeting your child’s teacher. Your child was ill and handed in an assignment late. You wrote a note, but the teacher lowered the mark because the deadline applied to the whole class. Explain your perspective, listen to the teacher’s concerns, and propose a fair way forward.',
  hi:'आप अपने बच्चे की शिक्षिका से मिल रहे हैं। बच्चा बीमार था और उसने काम देर से जमा किया। आपने एक नोट दिया था, फिर भी कक्षा की समान समय-सीमा के कारण अंक कम हुए। अपना पक्ष बताएँ, शिक्षिका की बात सुनें और कोई उचित उपाय सुझाएँ।',
  bn:'আপনি আপনার সন্তানের শিক্ষিকার সঙ্গে দেখা করছেন। অসুস্থতার কারণে আপনার সন্তান কাজটি দেরিতে জমা দিয়েছে। আপনি একটি চিঠি লিখেছিলেন, তবু সবার একই সময়সীমা থাকায় নম্বর কমেছে। আপনার দৃষ্টিভঙ্গি ব্যাখ্যা করুন, শিক্ষিকার কথা শুনুন এবং একটি ন্যায্য সমাধান প্রস্তাব করুন।',
  ta:'நீங்கள் உங்கள் குழந்தையின் ஆசிரியரைச் சந்திக்கிறீர்கள். குழந்தை உடல்நலக் குறைவால் பணியைத் தாமதமாகச் சமர்ப்பித்தது. நீங்கள் குறிப்பு எழுதியிருந்தும், வகுப்பிற்குப் பொதுவான காலக்கெடு காரணமாக மதிப்பெண் குறைக்கப்பட்டது. உங்கள் கருத்தைச் சொல்லி, ஆசிரியரின் கவலையைக் கேட்டு, நியாயமான தீர்வை முன்வையுங்கள்.',
  mr:'तुम्ही तुमच्या मुलाच्या शिक्षिकेला भेटत आहात. मुलाला आजारपणामुळे काम उशिरा सादर करावं लागलं. तुम्ही चिठ्ठी दिली होती, तरी वर्गासाठी समान मुदत असल्यामुळे गुण कमी झाले. तुमची बाजू मांडा, शिक्षिकेचं म्हणणं ऐका आणि न्याय्य उपाय सुचवा.',
}
const pictureDescriptions=['A stack of bound paper objects with visible covers','A triangular fabric shelter on the ground','A two-wheeled vehicle with pedals','A bowl of long strands of food with steam','A large building next to an aircraft','A cloud with drops falling from it','A handheld device with a round lens','A curved canopy on a handle','A folding device with a screen and keys','A vehicle made of linked carriages on rails','A wooden object with strings and a long neck','A woven container with handles']

function Illustration({debate}:{debate:boolean}) {
  return <img className="final-scene" src={debate?debateArt:farmArt} alt={debate?'A parent and teacher discuss a pupil’s assignment':'A sunny watermelon farm'}/>
}

export function FinalIntro({debate,language,children}:{debate:boolean;language:Language;children:React.ReactNode}) {
  return <section className="panel final-intro"><Illustration debate={debate}/><div>
    <h2>{debate?'Have a respectful conversation':'Describe pictures and collect watermelons'}</h2>
    <p lang={debate?languages[language].locale:undefined}>{debate?situations[language]:'Select the highlighted watermelon to reveal its picture. Describe what you see in your own words, or choose Skip to try the next picture. A relevant description collects one watermelon.'}</p>
    <h3>{debate?'One topic · five minutes':'Twelve pictures · collect at least six'}</h3>
    <p>{debate?'You speak first. Record your reply, review the text, and send it to the teacher. Use Pause any time, or finish when you are ready. You will see how many exchanges you completed and the adventure XP earned.':'Choose a shared 90-second or 120-second timer, or play untimed. You can say a single relevant word or describe the picture. Each mode has its own personal best, and all modes can complete the chapter.'}</p>
    <p>{debate?'Practise organising your thoughts and explaining a concern. The aim is to communicate clearly and respectfully.':'Practise finding words and describing everyday things without preparing a sentence in advance.'}</p>
    {children}
  </div></section>
}

type PlayProps={run:Run;language:Language;paused:boolean;pause:()=>void;submit:(event:ChapterAction)=>void}
function TimeBar({time,max,paused,pause}:{time?:number;max:number;paused:boolean;pause:()=>void}) {
  const reminder=time!==undefined&&time<=60&&time>0
    ?time>30?'1 minute left':time>10?'30 seconds left':'10 seconds left':undefined
  return <div className="final-timer">
    {time!==undefined?<div><strong><Clock size={18}/> {Math.floor(time/60)}:{String(time%60).padStart(2,'0')}</strong><Progress aria-label="Time remaining" max={max} value={time}/></div>:<strong>Untimed practice</strong>}
    {reminder&&<span className="tag" role="status">{reminder}</span>}
    <button className="button secondary" onClick={pause}>{paused?'Resume':'Pause'}</button>
  </div>
}

export function DebatePlay({run,language,paused,pause,submit}:PlayProps) {
  const text=useTranscript()
  const {original,corrected}=text
  const [sent,setSent]=useState(false)
  const audio=useAudio()
  const thread=run.exchanges??[]
  const current=thread.at(-1)
  const locale=languages[language].locale
  function clear(){text.reset()}
  useEffect(()=>{
    if(paused||run.remaining!==0||audio.listening||audio.playing||original)return
    const timer=window.setTimeout(()=>submit({kind:'end'}),400)
    return()=>clearTimeout(timer)
  },[paused,run.remaining,audio.listening,audio.playing,original])
  return <section className="final-play debate-play">
    <div className="debate-top"><Illustration debate/><section className="panel situation-card"><h2>Situation</h2><p lang={locale}>{situations[language]}</p></section></div>
    <TimeBar time={run.remaining} max={300} paused={paused} pause={()=>{if(!paused){clear();setSent(false)}pause()}}/>
    <div className="debate-panels">
      <section className="panel"><h2>Your turn</h2><p className="debater"><span className="debate-avatar parent-avatar" style={{backgroundImage:`url(${debateArt})`}}/> You · Parent</p>
        {current&&<blockquote lang={languages[current.language].locale}>{current.corrected&&<small>Corrected transcript · </small>}{current.parent}</blockquote>}
        {!paused&&(run.remaining>0||audio.listening)&&<Recorder key={run.round} locale={locale} receive={text.receive} reset={()=>{clear();setSent(false)}} blocked={()=>{}}/>}
        {!paused&&original&&<TranscriptEditor text={text} locale={locale}/>}
        <button className="button primary" disabled={paused||audio.listening||!original||sent||text.draft!==undefined} onClick={()=>{
          submit({kind:'answer',expected:run.round,correct:true,language,original:original.slice(0,2000),edited:corrected?.slice(0,2000)})
          clear();setSent(true)
        }}>Send reply</button>
      </section>
      <section className="panel"><h2>Teacher’s response</h2><p className="debater"><span className="debate-avatar teacher-avatar" style={{backgroundImage:`url(${debateArt})`}}/> Ms Rao · Teacher</p>
        {current?<><blockquote lang={languages[current.language].locale}>{current.teacher}</blockquote><Speak text={current.teacher} locale={languages[current.language].locale} label="Play teacher response" automatic={sent&&!paused} allowReplay/></>:<p>Ms Rao is ready to listen. You speak first.</p>}
        <small>Prototype conversation. Sent exchanges are saved on this device so you can review or resume.</small>
        {thread.length>1&&<details><summary>Earlier exchanges</summary>{thread.slice(0,-1).map((turn,i)=><div key={i}><p>{turn.corrected?'Corrected transcript · ':''}{turn.parent}</p>{turn.corrected&&<p>Original transcript · {turn.original}</p>}<p>{turn.teacher}</p><Speak text={turn.teacher} locale={languages[turn.language].locale} allowReplay/></div>)}</details>}
      </section>
    </div>
    <div className="debate-note"><p>Take your time. Share your perspective, give a reason, or propose a practical next step.</p><button className="text-button" disabled={!run.round||audio.listening} onClick={()=>submit({kind:'end'})}>Finish conversation</button></div>
  </section>
}

function Picture({index,className}:{index:number;className?:string}) {
  return <span className={`farm-picture ${className??''}`} role="img" aria-label={pictureDescriptions[index]} style={{backgroundImage:`url(${pictureArt})`,backgroundPosition:`${index%4*100/3}% ${Math.floor(index/4)*50}%`}}/>
}

export function HarvestPlay({run,language,paused,pause,submit,best}:PlayProps&{best?:number}) {
  const [opened,setOpened]=useState(false)
  const text=useTranscript()
  const [flight,setFlight]=useState<{style:CSSProperties;original:string;edited?:string}|null>(null)
  const claimed=useRef(false)
  const [notice,setNotice]=useState('')
  const audio=useAudio()
  const activeTile=useRef<HTMLButtonElement>(null)
  const counter=useRef<HTMLParagraphElement>(null)
  const current=harvestPicture(run.round,run.seed)
  const collected=run.harvested?.length??run.round
  const time=run.timed?run.remaining:undefined
  const locale=languages[language].locale
  function reset(){text.reset();setNotice('')}
  useEffect(()=>{
    if(!flight)return
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('reduce-app-motion')
    const timer=setTimeout(()=>{
      submit({kind:'answer',expected:run.round,correct:true,original:flight.original,edited:flight.edited,language})
      reset();setOpened(false);setFlight(null);claimed.current=false
    },reduced?0:430)
    return()=>clearTimeout(timer)
  },[flight])
  useEffect(()=>{
    if(time!==0||paused||audio.listening||flight||text.original)return
    const timer=setTimeout(()=>submit({kind:'end'}),400)
    return()=>clearTimeout(timer)
  },[time,paused,audio.listening,flight,text.original])
  function skip(){if(time===0)submit({kind:'end'});else submit({kind:'skip',expected:run.round});reset();setOpened(false)}
  function evaluateAnswer(original:string,edited?:string){
    if(!original.trim()||claimed.current)return
    if(!harvestRelevant(edited??original,language,current)){
      setNotice('I couldn’t match that transcript to the picture. You can correct it, record again, or skip.')
      return
    }
    const start=activeTile.current?.getBoundingClientRect()
    const end=counter.current?.getBoundingClientRect()
    if(!start||!end)return
    claimed.current=true
    setNotice('That matches. Watermelon collected!')
    setFlight({original,edited,style:{
      left:start.left,top:start.top,width:start.width,
      '--fly-x':`${end.left+16-start.left-start.width/2}px`,
      '--fly-y':`${end.top-start.top-start.height/2}px`,
    } as CSSProperties})
  }
  return <section className="final-play harvest-play">
    <div className="farm-field" style={{backgroundImage:`url(${farmArt})`}} aria-label="Watermelon challenges">
      <div className="farm-melons">{Array.from({length:harvestTotal},(_,i)=>{
        const picture=harvestPicture(i,run.seed)
        const done=run.harvested?.includes(picture)??i<run.round
        const skipped=run.skipped?.includes(picture)
        const active=i===run.round
        return <div className="farm-plant" key={i}>
          <button className={`farm-melon ${done?'picked':skipped?'skipped':active?'active':'locked'} ${active&&flight?'collecting':''}`} ref={active?activeTile:undefined} disabled={!active||paused||Boolean(flight)||time===0} aria-label={`Watermelon ${i+1}${done?', collected':skipped?', skipped':''}`} onClick={()=>setOpened(true)}>
            {!done&&<img src={melon} alt=""/>}{skipped?<SkipForward aria-hidden="true"/>:active&&<Picture index={picture}/>}
          </button><img className="farm-leaves" src={foliage} alt=""/>
        </div>
      })}</div>
    </div>
    <div className="harvest-controls">
      <TimeBar time={time} max={harvestSeconds(run.mode??'timed')} paused={paused} pause={()=>{if(!paused&&!flight)reset();pause()}}/>
      <details className="panel"><summary>How to play</summary><p>Select the highlighted watermelon. Describe the picture or skip it. Collect at least six before finishing.</p></details>
      <div className="harvest-summary">
        <p ref={counter} role="status"><strong>{collected} collected</strong> · Target {harvestTarget}{best===undefined?'':` · Personal best ${best}`}</p>
        <div className="actions"><button className="button secondary" disabled={Boolean(flight)||paused} onClick={skip}>Skip</button><button className="text-button" disabled={audio.listening||Boolean(flight)||paused} onClick={()=>submit({kind:'end'})}>Finish harvest</button></div>
      </div>
      {paused?<p>Paused. Your choices and timer are saved.</p>:opened?<section className="panel harvest-answer"><h2>Describe the picture</h2><Picture index={current} className="farm-picture-large"/>
        {!flight&&(time!==0||audio.listening)&&<Recorder key={run.round} locale={locale} autoSilenceMs={2800} receive={value=>{text.receive(value);evaluateAnswer(value)}} reset={reset} blocked={()=>{}}/>}
        {text.original&&!flight&&<TranscriptEditor text={text} locale={locale} onSaved={value=>evaluateAnswer(text.original,value)}/>}
        {notice&&text.draft===undefined&&<p role="status">{notice}</p>}
      </section>:<p>{time===0?'Time is up.':'Select the highlighted watermelon to reveal a picture.'}</p>}
    </div>
    {flight&&<img className="flying-melon" src={melon} style={flight.style} alt="" aria-hidden="true"/>}
  </section>
}

export function HarvestResult({run,personalBest,newBest=false}:{run:Run;personalBest?:number;newBest?:boolean}) {
  const count=run.harvested?.length??run.round
  return <div className="harvest-result">
    <div className="harvest-basket" aria-hidden="true"><img src={basket} alt=""/>{Array.from({length:count},(_,i)=><img className="basket-melon" key={i} src={melon} alt="" style={{left:`${20+(i%5)*12}%`,animationDelay:`${i*.14}s`}}/>)}</div>
    <p>{count} watermelons collected · Target {harvestTarget}{personalBest===undefined?'':` · Personal best ${personalBest}`}</p>
    {run.result==='finished'&&run.rewardCoins!==undefined&&<p>{run.rewardCoins? `+${run.rewardCoins} game coins · ${run.rewardXp??0} adventure XP`:`${run.rewardXp??0} adventure XP this attempt. Your harvest coins were already collected.`}</p>}
    {newBest&&<strong>New personal best!</strong>}
  </div>
}
