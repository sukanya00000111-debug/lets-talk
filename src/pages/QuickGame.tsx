import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Headphones, Mic, Square } from 'lucide-react'
import { Progress } from '../components/UI'
import { Speak, Waveform } from '../components/Voice'
import { quickBest, quickDuration, quickGames, quickPacks, quickWordMatches, soundMatches, type QuickId, type QuickMode, type QuickResult } from '../content/quickGames'
import { languages, type Language } from '../content/languages'
import { readingReport, speechWords } from '../content/villageSpeech'
import { Recorder } from '../games/HoneyRound'
import { TranscriptEditor } from '../components/TranscriptEditor'
import { useTranscript } from '../speech/transcript'
import { playPrompt, stopSpeaking, useAudio } from '../speech/synthesis'
import { useSpeech } from '../speech/useSpeech'
import { usePreferences } from '../state/preferences'
import art from '../assets/final-village/quick.jpg'
import replyArt from '../assets/final-village/replies.jpg'

export function QuickIllustration({index}:{index:number}) {
  return <span className="quick-illustration" aria-hidden="true" style={{backgroundImage:`url(${art})`,backgroundPosition:`${index%3*50}% ${index<3?0:100}%`}}/>
}

export function QuickCards({history,language}:{history:QuickResult[];language:Language}) {
  return <div className="activity-grid village-activities quick-game-cards">{quickGames.map((game,index)=>{
    const best=quickBest(history,game.id,language,'timed')
    const relaxed=quickBest(history,game.id,language,'untimed')
    return <article key={game.id} className="activity-card"><QuickIllustration index={index}/>
      <h3>{game.title}</h3><small>{quickDuration(game.id,game.seconds,game.rounds)}</small>
      <p>{game.summary}</p><small>{game.skills}</small>
      {(best!==undefined||relaxed!==undefined)&&<small>{best!==undefined?`Timed best ${best}`:''}{best!==undefined&&relaxed!==undefined?' · ':''}{relaxed!==undefined?`Untimed best ${relaxed}`:''}</small>}
      <Link className="button secondary" to={`/quick/${game.id}`} aria-label={`Play ${game.title}`}>Play</Link>
    </article>
  })}</div>
}

type StepScore={points:number;valid:boolean;words?:string[];combo?:number}
const cycle=(offset:number,round:number,size:number)=>(offset+round)%size
function SoundMeter({locale,stopRequested,onComplete,onReset}:{locale:string;stopRequested:boolean;onComplete:()=>void;onReset:()=>void}) {
  const settings=usePreferences()
  const speech=useSpeech(locale,()=>{})
  const [activity,setActivity]=useState(false)
  const active=['preparing','ready','listening','processing','recording'].includes(speech.phase)
  useEffect(()=>{if(speech.levels.some(level=>level>=.009))setActivity(true)},[speech.levels])
  useEffect(()=>{if(stopRequested&&active)speech.cancel()},[stopRequested,active])
  return <section className="voice-meter-game">
    <div className={`meter-halo ${activity&&active?'responsive':''}`} aria-hidden="true"><Mic size={44}/></div>
    {!active&&!stopRequested&&<button className="button primary" onClick={()=>{
      setActivity(false);onReset();void speech.start({capture:false,transcribe:false,monitor:true,countdown:settings.countdown,device:settings.device})
    }}>Start microphone</button>}
    {active&&<><Waveform levels={speech.levels}/><p role="status">{activity?'Sound activity detected':'Listening for comfortable sound'}</p><button className="button secondary" onClick={speech.stop}><Square size={16}/> Done speaking</button><button className="text-button" onClick={()=>{speech.cancel();setActivity(false)}}>Stop now</button></>}
    {speech.recordError&&<p role="status">{speech.recordError.split(' You can')[0]}</p>}
    <button className="button secondary" disabled={!activity||active} onClick={onComplete}>I tried this challenge</button>
    <small>The meter shows relative sound activity. You decide how the exercise felt. Use a comfortable voice and stop at any time.</small>
  </section>
}

export function QuickGame({id,primary,history,save}:{id:QuickId;primary:Language;history:QuickResult[];save:(result:QuickResult)=>void}) {
  const game=quickGames.find(item=>item.id===id)!
  const index=quickGames.indexOf(game)
  const [language,setLanguage]=useState(primary)
  const [mode,setMode]=useState<QuickMode>('timed')
  const [phase,setPhase]=useState<'intro'|'playing'|'result'>('intro')
  const [clockStarted,setClockStarted]=useState(false)
  const [remaining,setRemaining]=useState<number>(game.seconds)
  const [round,setRound]=useState(0)
  const [seed,setSeed]=useState(0)
  const text=useTranscript()
  const {original,effective}=text
  const [live,setLive]=useState('')
  const [score,setScore]=useState(0)
  const [combo,setCombo]=useState(0)
  const [longest,setLongest]=useState(0)
  const [completed,setCompleted]=useState(0)
  const [validWords,setValidWords]=useState<string[]>([])
  const [notice,setNotice]=useState('')
  const [result,setResult]=useState<QuickResult>()
  const [voicePrepared,setVoicePrepared]=useState(false)
  const [retry,setRetry]=useState(0)
  const [heardPrompt,setHeardPrompt]=useState(false)
  const detectiveAudio=useId()
  const attempt=useRef('')
  const deadline=useRef(0)
  const committedRound=useRef(-1)
  const audio=useAudio()
  const locale=languages[language].locale
  const pack=quickPacks[language]
  const sprint=id==='sound-sprint'
  const twister=id==='tongue-twister'
  const control=id==='voice-control'
  const detective=id==='sound-detective'
  const sentence=id==='sentence-snap'
  const perRound=sentence||id==='quick-reply'
  const expired=mode==='timed'&&clockStarted&&remaining===0
  const best=quickBest(history,id,language,mode)
  const difficulty=history.some(item=>item.game===id&&item.language===language&&item.completed>=3)?1:0
  const soundIndex=cycle(seed,round,pack.sounds.length)
  const sound=pack.sounds[soundIndex]
  const phrase=pack.twisters[Math.min(pack.twisters.length-1,round*2+seed%2+difficulty)]
  const targetWords=pack.triples[cycle(seed,round,pack.triples.length)].split(' ')
  const replyIndex=cycle(seed,round,pack.replies.length)
  const pair=pack.pairs[cycle(seed,round,pack.pairs.length)].split(' ')
  const same=Boolean((seed+round)%3)
  const answerIndex=(seed+round)%2
  const twoSounds=round%2===1
  const options=twoSounds?['Same','Different']:pair
  const answer=twoSounds?(same?0:1):answerIndex
  const currentPrompt=twoSounds?`${pair[0]}. ${pair[same?0:1]}.`:pair[answerIndex]
  const words=speechWords(effective||live,language)
  const sprintWords=words.map((word,i)=>({word,repeated:words.indexOf(word)!==i,valid:soundMatches(word,sound,language)}))
  useEffect(()=>{
    if(audio.speaking===detectiveAudio)setHeardPrompt(true)
  },[audio.speaking,detectiveAudio])
  useEffect(()=>()=>stopSpeaking(detectiveAudio),[detectiveAudio,round,language,phase])

  function beginClock(){deadline.current=Date.now()+game.seconds*1000;setRemaining(game.seconds);setClockStarted(true)}
  useEffect(()=>{
    if(!clockStarted||phase!=='playing'||mode==='untimed'||expired)return
    const timer=window.setInterval(()=>setRemaining(Math.max(0,Math.ceil((deadline.current-Date.now())/1000))),100)
    return()=>clearInterval(timer)
  },[clockStarted,phase,mode,expired,round])
  function clear(){text.reset();setLive('');setVoicePrepared(false);setHeardPrompt(false);setNotice('')}
  function begin(useMode:QuickMode){
    stopSpeaking();clear();setMode(useMode);setRound(0);setScore(0);setCombo(0);setLongest(0);setCompleted(0);setValidWords([]);setNotice('')
    setSeed(Math.floor(Math.random()*10000));attempt.current=crypto.randomUUID();committedRound.current=-1;setPhase('playing');setRemaining(game.seconds)
    setClockStarted(false)
    if(useMode==='timed'&&!twister)beginClock()
  }
  function finish(points:number,streak:number,count:number,accepted:string[]){
    const bonus=twister&&mode==='timed'&&remaining>0&&count===3?3:0
    const record:QuickResult={id:attempt.current,game:id,language,mode,score:points,combo:streak,completed:count,xp:count?5+count+bonus:0,date:new Date().toISOString()}
    setValidWords(accepted);setResult(record);setPhase('result');stopSpeaking()
    save(record)
  }
  function evaluateSpeech():StepScore {
    const heard=speechWords(effective,language)
    if(sprint){
      let chain=0,peak=0,bonus=0
      const accepted:string[]=[]
      for(const word of heard){
        if(accepted.includes(word))continue
        if(soundMatches(word,sound,language)){accepted.push(word);chain++;peak=Math.max(chain,peak);if(chain%3===0)bonus++}
        else chain=0
      }
      return {points:accepted.length+bonus,valid:accepted.length>0,words:accepted,combo:peak}
    }
    if(twister){
      const size=speechWords(phrase,language).length
      const matched=heard.length>0&&readingReport(phrase,effective,language).mistakes<=Math.max(1,Math.floor(size*.55))
      return {points:Number(matched),valid:matched}
    }
    if(sentence){
      const hits=targetWords.filter(target=>heard.some(word=>quickWordMatches(word,target,language))).length
      return {points:hits,valid:hits===3}
    }
    const relevant=new Set(heard).size>=3&&pack.replyTerms[replyIndex].split(' ').some(target=>heard.some(word=>quickWordMatches(word,target,language)))
    return {points:Number(relevant),valid:relevant}
  }
  function commit(step:StepScore,ending=false){
    if(committedRound.current===round)return
    committedRound.current=round
    const chain=step.valid?combo+1:0
    const peak=Math.max(longest,step.combo??chain)
    const count=completed+Number(step.valid)
    const bonus=(detective||id==='quick-reply')&&chain>0&&chain%3===0?1:0
    const total=score+step.points+bonus
    if(ending||round+1===game.rounds){finish(total,peak,count,step.words??validWords);return}
    setScore(total);setCombo(chain);setLongest(peak);setCompleted(count)
    clear();setRound(round+1);if(perRound&&mode==='timed')beginClock()
    setNotice(step.valid?'Nice work. Here’s the next challenge.':step.points?'Some target words were captured. Try the next challenge.':'Take the next challenge at your own pace.')
  }
  useEffect(()=>{
    if(phase!=='playing'||!expired||audio.listening||text.draft!==undefined)return
    const timer=setTimeout(()=>{
      const step=original?evaluateSpeech():{points:0,valid:false}
      commit(step,!perRound)
    },control&&voicePrepared?600:300)
    return()=>clearTimeout(timer)
  },[expired,phase,audio.listening,original,round,text.draft,effective])
  const noTranscript=audio.listening||!original||text.draft!==undefined||twister&&mode==='timed'&&!clockStarted
  const chapterVoice=(!detective&&!control)
  return <main className="page quick-page">
    <div className="chapter-top"><Link className="text-button" to="/home#quick-practice"><ArrowLeft size={18}/> Quick Practice</Link>
      <label className="chapter-language">Practice language <select value={language} onChange={event=>{
        stopSpeaking();clear();setPhase('intro');setClockStarted(false);setLanguage(event.target.value as Language)
      }}>{Object.entries(languages).map(([value,item])=><option value={value} key={value}>{item.name}</option>)}</select></label></div>
    <header className="chapter-heading"><QuickIllustration index={index}/><div><h1>{game.title}</h1><p>{game.summary}</p><small>{game.skills}</small></div></header>
    {phase==='intro'?<section className="panel quick-intro"><h2>How to play</h2><p>{game.summary} {game.rounds>1?`There are ${game.rounds} challenges.`:''}</p>
      <p>{sprint?'Say words one at a time. Each unique match earns a point, and three consecutive matches earn a combo bonus. Initial sounds use approximate spelling rules.':
        twister?`Listen to the first phrase before you start the countdown. The game compares the transcript with the written phrase.${difficulty?' Your earlier result opened the more challenging phrase set.':''}`:
        control?'Use only a comfortable voice. Your own confirmation completes a challenge after the microphone detects activity. Stop immediately if you feel uncomfortable.':
        detective?'Listen to one word and identify it, or listen to two and decide whether they match. Replay is available on every round.':
        sentence?'Say a sentence that includes the three cards. Earn points for the target words found in the transcript.':
        'Look at the situation and say what you might say in real life. The game looks for topic-related words and accepts different replies.'}</p>
      <div className="actions"><button className="button primary" onClick={()=>begin('timed')}>Start timed game · {quickDuration(id,game.seconds,game.rounds)}</button><button className="button secondary" onClick={()=>begin('untimed')}>Play untimed</button></div>
      <details><summary>Previous scores</summary>{history.filter(item=>item.game===id&&item.language===language).slice(-10).reverse().map(item=><p key={item.id}>{item.mode} · {item.score} points · {item.xp} XP</p>)}</details>
    </section>:phase==='result'&&result?<section className="panel quick-result">
      <h2>Practice complete</h2><p><strong>{result.score} points</strong> · {result.completed} {sprint?'word challenge':'challenges'} completed · {result.xp} practice XP</p>
      <p>Personal best · {Math.max(best??0,result.score)} · {mode}</p><p>Longest streak · {result.combo}</p>
      {validWords.length>0&&<ul className="quick-word-list" aria-label="Valid words">{validWords.map(word=><li key={word}>{word}</li>)}</ul>}
      <p>Every speaking or listening attempt is practice. Take the next round when you’re ready.</p>
      <button className="button primary" onClick={()=>setPhase('intro')}>Try again</button>
    </section>:<section className={`panel quick-play quick-${id}`}>
      <div className="chapter-progress"><div><strong>{round+1} of {game.rounds} · {score} points</strong><Progress aria-label="Game rounds" value={round} max={game.rounds}/></div>
        <span className="tag">{mode==='untimed'?'Untimed':`${remaining} seconds`}</span>
      </div>
      {sprint?<><h2 className="target-sound" lang={locale}>{sound}</h2><Speak text={pack.examples[soundIndex]} locale={locale} label="Hear a word with this sound" allowReplay/>
        <ul className="quick-word-list">{sprintWords.map(({word,valid,repeated},i)=><li key={i} className={valid&&!repeated?'word-valid':''}>{word} {repeated?'· repeated':valid?'· match':'· different sound'}</li>)}</ul></>:
      twister?<><h2 lang={locale}>{phrase}</h2><div className="actions"><Speak text={phrase} locale={locale} label="Hear the sentence" allowReplay/><Speak text={phrase} locale={locale} label="Play slowly" rate={.68} allowReplay/></div>
        {mode==='timed'&&!clockStarted&&<button className="button primary" onClick={beginClock}>Begin countdown</button>}</>:
      control?<><h2 lang={locale}>{pack.voice[cycle(seed,round,pack.voice.length)]}</h2><SoundMeter key={round} locale={locale} stopRequested={expired} onReset={()=>setVoicePrepared(true)} onComplete={()=>commit({points:1,valid:true})}/></>:
      detective?<><h2><Headphones size={25}/> {twoSounds?'Do the sounds match?':'Which word did you hear?'}</h2>
        <button className="button secondary" onClick={()=>audio.playing===detectiveAudio?stopSpeaking(detectiveAudio):playPrompt(detectiveAudio,currentPrompt,locale)}>{audio.playing===detectiveAudio?'Stop audio':twoSounds?'Play both sounds':'Play word'}</button>
        {audio.error&&<p role="status">{audio.error}</p>}
        <div className="actions detective-options">{options.map((option,i)=><button key={option} className="button secondary" disabled={expired||!heardPrompt} onClick={()=>commit({points:Number(i===answer),valid:i===answer})}>{option}</button>)}</div></>:
      sentence?<div className="sentence-cards" aria-label="Use all three words">{targetWords.map(target=>{const found=words.some(word=>quickWordMatches(word,target,language));return <span key={target} lang={locale} className={found?'word-valid':''}>{target}{found?' ✓':''}</span>})}</div>:
      <><span className="quick-illustration quick-reply-art" aria-hidden="true" style={{backgroundImage:`url(${replyArt})`,backgroundPosition:`${replyIndex%6%3*50}% ${replyIndex%6<3?0:100}%`}}/><h2 lang={locale}>{pack.replies[replyIndex]}</h2><Speak locale={locale} text={pack.replies[replyIndex]} label="Hear the situation" allowReplay/></>}
      {chapterVoice&&(!twister||mode==='untimed'||clockStarted)&&<><Recorder key={`${round}-${retry}`} locale={locale} receive={value=>{text.receive(value);setLive('')}} reset={clear} onLive={setLive} blocked={()=>{}} stopRequested={expired}/>
        {original&&<TranscriptEditor text={text} locale={locale} onSaved={()=>setNotice('')}/>}
        <div className="actions"><button className="button primary" disabled={noTranscript||expired} onClick={()=>{
          const step=evaluateSpeech()
          if(twister&&!step.valid){setNotice('The transcript caught a different phrase. Try listening and speaking again.');return}
          if(id==='quick-reply'&&!step.valid){setNotice('Try responding to one detail in the situation, or skip to the next prompt.');return}
          commit(step)
        }}>{sprint?'Score my words':sentence?'Check sentence':'Submit response'}</button>
        {mode==='untimed'&&<button className="text-button" disabled={audio.listening||!original} onClick={()=>{clear();setRetry(value=>value+1)}}>Try recording again</button>}</div></>}
      {notice&&<p role="status">{notice}</p>}
      {!sprint&&<button className="text-button" disabled={expired||audio.listening} onClick={()=>commit({points:0,valid:false})}>Skip</button>}
      <button className="text-button" disabled={audio.listening} onClick={()=>finish(score,longest,completed,validWords)}>Finish practice</button>
    </section>}
  </main>
}
