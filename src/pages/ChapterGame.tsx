import { useEffect,useRef,useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Pause, Play } from 'lucide-react'
import { economy,hiveWords,village,type Chapter } from '../content/adventure'
import { currentHoneyWord,nextChapter,worldInventory,type Adventure,type ChapterAction,type Run } from '../state/adventure'
import { matchesWord } from '../content/honey'
import { effectiveTranscript } from '../speech/transcript'
import { readingMaxMistakes } from '../content/villageSpeech'
import { Dialog,Progress } from '../components/UI'
import { Face } from '../illustrations/Caricature'
import { AdventureArt } from '../illustrations/AdventureArt'
import { HoneyIntroduction, HoneyReward, HoneyWorld } from '../illustrations/HoneyWorld'
import { HoneyRound } from '../games/HoneyRound'
import { ScenePanorama, VillageRound } from '../games/VillageRound'
import { VillageIsland } from '../illustrations/VillageIsland'
import { sceneNames } from '../content/villageSpeech'
import { languages, type Language } from '../content/languages'
import { DebatePlay, FinalIntro, HarvestPlay, HarvestResult } from '../games/FinalVillage'
import { Speak } from '../components/Voice'
import { stopSpeaking } from '../speech/synthesis'

export function ChapterGame({chapter,state,primary,update}:{chapter:Chapter;state:Adventure;primary:Language;update:(id:Chapter,action:ChapterAction,duration:number,language:Language)=>void}) {
  const data=village.find(item=>item.id===chapter)!
  const run=state.runs[chapter]
  const starting=useRef(Date.now())
  const [paused,setPaused]=useState(Boolean(run?.result==='playing'&&(chapter==='debate'||run.timed)))
  const [exit,setExit]=useState(false)
  const [retry,setRetry]=useState(0)
  const [review,setReview]=useState(false)
  const [selection,setSelection]=useState(run?.language??(run?'en':primary))
  const [saleCelebration,setSaleCelebration]=useState(false)
  const [rewardReady,setRewardReady]=useState(false)
  const [plotAnimation,setPlotAnimation]=useState<number|null>(null)
  const [previousBest,setPreviousBest]=useState<number|null>(null)
  const [harvestMode,setHarvestMode]=useState<Run['mode']>('extended')
  const [marketPacking,setMarketPacking]=useState<Extract<ChapterAction,{kind:'answer'}>|null>(null)
  const marketScene=useRef<HTMLDivElement>(null)
  const language=run?.result==='playing'?run.language??selection:selection
  const honey=chapter==='hive'||chapter==='market'
  const market=chapter==='market'
  const building=chapter==='build'
  const debate=chapter==='debate'
  const harvest=chapter==='harvest'
  const reading=chapter==='letters'
  const villageGame=reading||building
  const inventory=worldInventory(state)
  const next=chapter==='hive'||market||debate?village[village.indexOf(data)+1]:nextChapter(state)
  const mode=run?.mode??(run?.timed?'timed':'untimed')
  const modeBest=state.harvestBest?.[mode]
  const newBest=previousBest!==null&&(run?.harvested?.length??0)>previousBest
  const timed=chapter==='debate'||Boolean(run?.timed)
  const remaining=run?.remaining??0
  const action=(event:ChapterAction)=>update(chapter,event,Math.max(1,Math.round((Date.now()-starting.current)/1000)),language)
  function packOrSubmit(event:ChapterAction){
    if(marketPacking)return
    if(!market||event.kind!=='answer'){action(event);return}
    if(!event.original||!event.word||!matchesWord(effectiveTranscript(event.original,event.edited),event.word))return
    stopSpeaking()
    setMarketPacking(event)
  }
  useEffect(()=>{
    if(!marketPacking)return
    const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('reduce-app-motion')
    const scene=marketScene.current
    const bounds=scene?.getBoundingClientRect()
    if(bounds&&(bounds.top<0||bounds.bottom>window.innerHeight))scene?.scrollIntoView({block:'center',behavior:reduce?'instant':'smooth'})
    const timer=setTimeout(()=>{
      action(marketPacking)
      setMarketPacking(null)
    },reduce?100:1050)
    return()=>clearTimeout(timer)
  },[marketPacking])
  useEffect(()=>{
    if(plotAnimation===null)return
    const duration=matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('reduce-app-motion')?250:3300
    const timer=setTimeout(()=>setPlotAnimation(null),duration)
    return()=>clearTimeout(timer)
  },[plotAnimation])
  function trade(){
    setSaleCelebration(true)
    action({kind:'sell'})
  }
  useEffect(()=>{
    if(!market||run?.result!=='sale')return
    const timer=setTimeout(trade,1000)
    return()=>clearTimeout(timer)
  },[market,run?.result])
  useEffect(()=>{
    if(!run||run.result!=='playing'||!timed||paused||exit||remaining<=0)return
    const timer=setTimeout(()=>action({kind:'tick',expected:remaining}),1000)
    return()=>clearTimeout(timer)
  },[run?.result,timed,paused,exit,remaining])
  function start(nextMode?:Run['mode']){
    action({kind:'start',timed:Boolean(nextMode&&nextMode!=='untimed'),mode:nextMode,language,seed:Math.floor(Math.random()*1e6)})
    if(nextMode)setPreviousBest(state.harvestBest?.[nextMode]??0)
    starting.current=Date.now();setPaused(false);setReview(false);setSaleCelebration(false);setRewardReady(false);setPlotAnimation(null);setRetry(value=>value+1)
  }
  function pause(){stopSpeaking();setPaused(true)}
  function startOptions(){return harvest?<div className="harvest-options">
    <fieldset><legend>Choose a harvest mode</legend>
      <label><input type="radio" name="harvest-mode" checked={harvestMode==='extended'} onChange={()=>setHarvestMode('extended')}/> 90 seconds · Standard challenge</label>
      <label><input type="radio" name="harvest-mode" checked={harvestMode==='relaxed'} onChange={()=>setHarvestMode('relaxed')}/> 120 seconds · Relaxed challenge</label>
      <label><input type="radio" name="harvest-mode" checked={harvestMode==='untimed'} onChange={()=>setHarvestMode('untimed')}/> Untimed practice</label>
    </fieldset><button className="button primary" onClick={()=>start(harvestMode)}>{run?'Start another harvest':'Start harvest'}</button>
  </div>:<button className="button primary" onClick={()=>start()}>{run?'Retry chapter':'Start chapter'}</button>}
  return <main className="page chapter-page" data-chapter={chapter}>
    <div className="chapter-top"><button className="text-button" disabled={Boolean(marketPacking)} onClick={()=>{setExit(true);pause()}}><ArrowLeft size={18}/> Exit chapter</button>
      <div className="choices"><span className="tag">{inventory.xp} adventure XP</span><span className="tag">{inventory.coins} game coins</span>
        <label className="chapter-language">Practice language <select disabled={Boolean(marketPacking)} value={language} onChange={event=>{
          const selected=event.target.value as Language
          stopSpeaking();setSelection(selected);setRetry(value=>value+1)
          if(run?.result==='playing')action({kind:'language',language:selected})
        }}>{Object.entries(languages).map(([value,item])=><option value={value} key={value}>{item.name}</option>)}</select></label>
      </div></div>
    <header className="chapter-heading"><AdventureArt kind={chapter}/><div><p className="eyebrow">The First Village · Chapter {village.indexOf(data)+1}</p><h1>{data.title}</h1><p>{data.description}</p></div></header>
    {!run?honey?<HoneyIntroduction market={market}>{startOptions()}</HoneyIntroduction>:villageGame?<section className="panel honey-layout">
      {reading?<VillageIsland owned={0}/>:<ScenePanorama round={0}/>}
      <div className="honey-intro">
        <h2>{reading?'Buy the village’s first plots':'Give your village five new buildings'}</h2>
        <h3>What you’ll practise</h3><p>{reading?'Read at your own pace, practise phrasing, and notice how pauses help when reading instructions or a message aloud.':'Organise your observations and explain them in your own words, as you might when telling someone what happened.'}</p>
        <h3>How to play · 5 rounds</h3><p>{reading?`Read each passage aloud without an example recording. The browser compares its original transcript with the passage. Up to ${readingMaxMistakes} transcription differences are allowed after a meaningful reading attempt.`:'Look closely at each scene and speak at least 100 words. The game looks for three distinct groups of related terms in the original transcript.'}</p>
        <h3>Progress and rewards</h3><p>{reading?'Each successful reading unlocks a 40-coin purchase. Buy all five empty plots to earn the chapter’s XP reward and prepare for construction.':'Each successful description adds the building assigned to its plot. Construct all five to earn the chapter’s XP reward, with no additional coin cost.'}</p>
        <p>Take your time. Pauses and stuttering are welcome. If the browser misses words or a response needs more detail, you can record again without losing progress or coins.</p>
        {startOptions()}
      </div>
    </section>:<FinalIntro debate={debate} language={language}>{startOptions()}</FinalIntro>:
    plotAnimation!==null?<section className="panel chapter-content village-ceremony">
      <h2 role="status">{reading?`Land ${plotAnimation+1} is yours`:`${sceneNames[plotAnimation]} built`}</h2>
      <VillageIsland owned={inventory.plots} built={building?inventory.buildings:0} active={plotAnimation} animate/>
      <button className="text-button" onClick={()=>setPlotAnimation(null)}>Skip animation</button>
    </section>:
    run.result==='finished'?<section className="panel chapter-content chapter-celebration"><Face expression="celebrating"/><h2>{chapter==='hive'?rewardReady?'Your honey jar is ready!':'Extracting your honey':chapter==='harvest'?'Your village is complete!':'Chapter complete'}</h2>
      {(chapter!=='hive'||rewardReady)&&<p>{chapter==='hive'?`${run.score}/20 spelling points · ${Math.round(Math.max(0,run.score)/20*100)}% honey fill.`:`Reward earned · ${data.reward}.`}</p>}
      {chapter==='hive'&&<HoneyReward market={false} points={run.score} filled={run.round-run.mistakes.length} onDone={()=>setRewardReady(true)}/>}
      {market&&(saleCelebration?<HoneyReward market points={20} reward={economy.honeySale} onDone={()=>setRewardReady(true)}/>:<button className="text-button" onClick={()=>{setSaleCelebration(true);setRewardReady(false)}}>Replay celebration</button>)}
      {market&&<p>Coin balance · {inventory.coins} game coins</p>}
      {villageGame&&<div className="village-finale"><VillageIsland owned={inventory.plots} built={building?inventory.buildings:0}/><p>{reading?'Five empty plots are ready for you to build on.':'Your five buildings are complete and connected by village pathways.'}</p></div>}
      {debate&&<><p>Conversation completed · {run.round} {run.round===1?'exchange':'exchanges'} · {run.rewardXp??0} adventure XP earned.</p>
        <p>You practised giving your perspective{run.exchanges?.some(item=>item.intent==='solution')?' and suggesting a way forward':''}. Think about one idea you would take into a conversation like this.</p>
        {!!run.exchanges?.length&&<details><summary>Review conversation</summary>{run.exchanges.map((item,i)=><div key={i}><p><strong>Parent{item.corrected?' · corrected transcript':''}</strong> · {item.parent}</p>{item.corrected&&<p>Original transcript · {item.original}</p>}<p><strong>Teacher</strong> · {item.teacher}</p><Speak text={item.teacher} locale={languages[item.language].locale} label="Replay teacher response" allowReplay/></div>)}</details>}</>}
      {harvest&&<HarvestResult run={run} personalBest={modeBest} newBest={newBest}/>}
      {!next&&<p>Your village has five buildings, a meeting hall and a market. You earned the First Village badge.</p>}
      {(!honey||rewardReady||market&&!saleCelebration)&&<><div className="actions">{next&&<Link className="button primary" to={`/chapter/${next.id}`}>Continue to {next.title}</Link>}<Link className={`button ${next?'secondary':'primary'}`} to="/journey">See your village</Link></div>{startOptions()}</>}</section>:
    run.result==='sale'?<section className="panel chapter-content"><AdventureArt kind={chapter==='market'?'market':'harvest'}/><h2>{chapter==='market'?'Sell your honey jars':'Sell your produce'}</h2>
      <p>{chapter==='market'?`10 jars ready · Earn ${economy.honeySale} game coins.`:`6 crops ready · Earn ${economy.harvestSale} game coins.`}</p>
      {market&&<HoneyWorld market round={10}/>}
      <button className="button primary" onClick={market?trade:()=>action({kind:'sell'})}>Sell at market</button></section>:
    run.result==='review'?<section className="panel chapter-content"><Face expression="encouraging"/><h2>{chapter==='hive'?'Review and try again':'Take another turn'}</h2>
      <p>{chapter==='hive'?`${run.score}/20 spelling points. You matched ${run.round-run.mistakes.length} words. Match at least eight to open the market.`:harvest?'Try another harvest when you’re ready. A longer timer or untimed practice gives you more room to describe each picture.':'Try again when you’re ready to send a reply.'}</p>
      {harvest&&<HarvestResult run={run} personalBest={modeBest} newBest={newBest}/>}
      {chapter==='hive'&&run.round===data.rounds&&<HoneyReward market={false} points={Math.max(0,run.score)} filled={run.round-run.mistakes.length}/>}
      {chapter==='hive'&&run.mistakes.length>0&&<><button className="text-button" aria-expanded={review} onClick={()=>setReview(!review)}>Review challenging words</button>
        {review&&<ul className="review-list">{(run.missed??run.mistakes.map(index=>({word:hiveWords[index],language:'en' as const}))).map(({word,language:itemLanguage},index)=><li key={index}>{word} <Speak locale={languages[itemLanguage].locale} text={word} allowReplay/></li>)}</ul>}</>}
      {startOptions()}</section>:
    debate?<DebatePlay key={language} run={run} language={language} submit={action} paused={paused} pause={paused?()=>setPaused(false):pause}/>:
    harvest?<HarvestPlay key={language} run={run} language={language} submit={action} paused={paused} pause={paused?()=>setPaused(false):pause} best={modeBest}/>:
    <section className={`panel chapter-content ${chapter==='hive'||reading?'honey-layout':market?'market-layout':'building-layout'}`}>
      {chapter==='hive'&&<HoneyWorld nectar={(run.round-run.mistakes.length)*2}/>}
      {reading&&<VillageIsland owned={inventory.plots}/>}
      <div className="chapter-controls">
      <div className="chapter-progress"><div><strong>Round {run.round+1} of {data.rounds}</strong><Progress aria-label="Chapter round progress" max={data.rounds} value={run.round}/></div>
        {timed&&<span className="tag"><span className="sr-only">Active time remaining </span>{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,'0')}</span>}
        <button className="button secondary" disabled={Boolean(marketPacking)} onClick={paused?()=>setPaused(false):pause}>{paused?<Play size={17}/>:<Pause size={17}/>} {paused?'Resume':'Pause'}</button></div>
      {honey&&<p role="status">{market?`${run.round} of 10 jars packed`:`${run.score}/20 spelling points · ${run.nectar??Math.max(0,run.score)} nectar collected`}</p>}
      {market&&<div className="market-scene-frame" ref={marketScene}><HoneyWorld market round={run.round} stamping={Boolean(marketPacking)} word={paused?undefined:currentHoneyWord('market',run,language)} locale={languages[language].locale}/></div>}
      {chapter==='letters'&&<p>{inventory.plots} land plots owned · 40 coins per plot</p>}
      {building&&inventory.buildings>0&&<p>{inventory.buildings} of 5 buildings built</p>}
      {paused?<p>Paused. Your completed rounds are saved.</p>:honey?
        <HoneyRound key={`${run.round}-${language}-${run.offset??0}-${retry}`} chapter={chapter} run={run} language={language} packing={Boolean(marketPacking)} submit={packOrSubmit}/>:
        <VillageRound key={`${run.round}-${language}-${retry}`} reading={reading} round={run.round} language={language} affordable={run.round<inventory.plots||inventory.coins>=economy.plotCost} onAccept={(original,edited)=>{
          action({kind:'answer',expected:run.round,correct:true,language,original,edited})
          setPlotAnimation(run.round)
        }}/>}
      {building&&!paused&&inventory.buildings>0&&<details className="built-island"><summary>View your village so far</summary><VillageIsland owned={inventory.plots} built={inventory.buildings}/></details>}
      </div>
    </section>}
    {exit&&<Dialog title="Leave this chapter?" onClose={()=>setExit(false)}><p>Completed rounds and rewards are saved. An answer you haven’t submitted stays temporary.</p><div className="actions"><Link className="button primary" to="/journey">Return to journey</Link><button className="button secondary" onClick={()=>setExit(false)}>Stay here</button></div></Dialog>}
  </main>
}
