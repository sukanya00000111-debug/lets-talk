import { useEffect, useId, useState } from 'react'
import { Volume2 } from 'lucide-react'
import { playPrompt, stopSpeaking, useAudio } from '../speech/synthesis'
import emptyCell from '../assets/revision/hive-cell-empty.png'
import filledCell from '../assets/revision/hive-cell-filled.png'
import bee from '../assets/revision/hive-bee.png'
import honeyDrop from '../assets/revision/hive-drop.png'
import openJar from '../assets/revision/hive-jar.png'
import jarHoney from '../assets/revision/hive-jar-honey.png'
import marketStall from '../assets/revision/market-stall.jpg'
import marketJar from '../assets/revision/market-jar.png'
import stampHand from '../assets/revision/market-stamp-hand.png'
import piggyBank from '../assets/final-village/piggy.png'
import goldCoin from '../assets/final-village/coins.png'

const honeyCells=[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[3,1],[0,2],[1,2],[2,2]]

function HiveArt({filled,amount=0,extraction=false,pouring=false}:{filled:number;amount?:number;extraction?:boolean;pouring?:boolean}) {
  return <div className={`raster-hive ${extraction?'hive-extraction':''} ${pouring?'pouring':''}`} data-fill={amount*5} role="img" aria-label={`${filled} of 10 honeycomb cells filled, open jar ${amount*5}% full`}>
    <div className="raster-comb" aria-hidden="true">
      {honeyCells.map(([col,row],i)=><img key={i} alt="" className={`nectar-cell ${i<filled?'filled':''}`} src={i<filled?filledCell:emptyCell} style={{left:`${(col+(row===1?0:.5))*24.5}%`,top:`${row*30}%`}}/>)}
    </div>
    <img aria-hidden="true" alt="" src={bee} className="raster-bee bee-left"/>
    <img aria-hidden="true" alt="" src={bee} key={filled} className={`raster-bee bee-right ${filled&&!extraction?'bee-deposit':''}`}/>
    {pouring&&<div className="raster-honey-flow" aria-hidden="true"><img src={honeyDrop} alt=""/></div>}
    <div className="raster-hive-jar" aria-hidden="true">
      <img src={openJar} alt=""/>
      {amount>0&&<img className="raster-jar-fill" src={jarHoney} alt="" style={{clipPath:`inset(${89-amount/20*55}% 0 0)`}}/>}
    </div>
  </div>
}

function Stamp({animated}:{animated:boolean}) {
  return <>
    <span className={`jar-sold-label ${animated?'market-stamp':''}`}>SOLD</span>
    {animated&&<><img className="stamp-arm" src={stampHand} alt="" aria-hidden="true"/><span className="stamp-sparkles" aria-hidden="true">✦</span></>}
  </>
}

function MarketArt({round,word,locale,stamping}:{round:number;word?:string;locale?:string;stamping:boolean}) {
  const id=useId()
  const audio=useAudio()
  useEffect(()=>()=>stopSpeaking(id),[id,word,locale])
  return <div className="raster-market">
    <img className="market-stall-art" src={marketStall} alt="Illustrated Honey Market stall with two wooden shelves"/>
    <div className="raster-market-jars" role="group" aria-label={`${round} of 10 jars sold`}>
      {Array.from({length:10},(_,i)=>{
        const sold=i<round
        const active=i===round
        const press=active&&stamping
        return <div key={i} className={`raster-market-jar ${sold?'sold':active?'packing':'waiting'} ${press?'pressing':''}`}>
          <img className="market-jar-art" src={marketJar} alt="" />
          {!sold&&!press&&<button className="market-jar-speaker" aria-label={audio.playing===id&&active?'Stop word audio':`Hear word for jar ${i+1}`} disabled={!active||!word||!locale||audio.listening||stamping} onClick={()=>{
            if(audio.playing===id)stopSpeaking(id)
            else if(word&&locale)playPrompt(id,word,locale)
          }}><Volume2/></button>}
          {(sold||press)&&<Stamp animated={press}/>}
        </div>
      })}
    </div>
    {audio.error&&word&&<p role="status" className="market-audio-notice">{audio.error}</p>}
  </div>
}

export function HoneyWorld({market=false,round=0,nectar=0,word,locale,stamping=false}:{market?:boolean;round?:number;nectar?:number;word?:string;locale?:string;stamping?:boolean}) {
  return market?<MarketArt round={round} word={word} locale={locale} stamping={stamping}/>:<HiveArt filled={Math.round(nectar/2)}/>
}

export function HoneyReward({market,points,filled=10,reward=0,onDone}:{market:boolean;points:number;filled?:number;reward?:number;onDone?:()=>void}) {
  const [skip,setSkip]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('reduce-app-motion'))
  const [progress,setProgress]=useState(0)
  useEffect(()=>{
    if(skip)return
    let counter:number|undefined
    const start=window.setTimeout(()=>{counter=window.setInterval(()=>setProgress(value=>Math.min(points,value+1)),market?90:100)},market?1800:650)
    const end=window.setTimeout(()=>setSkip(true),market?3800:Math.max(1800,850+points*100))
    return()=>{clearTimeout(start);clearTimeout(end);clearInterval(counter)}
  },[skip,points,market])
  useEffect(()=>{if(skip)onDone?.()},[skip,onDone])
  const amount=skip?points:progress
  return <div className={`honey-reward ${skip?'settled':''}`}>
    {market?<div className="sale-reward">
      <h3>Congratulations! You’ve sold all your honey jars!</h3>
      <div className="sale-animation" aria-hidden="true">
        {!skip&&<div className="sale-stall"><HoneyWorld market round={10}/></div>}
        <img className="sale-bank" src={piggyBank} alt=""/>
        {!skip&&Array.from({length:10},(_,index)=><img className="sale-coin" src={goldCoin} alt="" key={index} style={{left:`${24+index%5*12}%`,animationDelay:`${.65+index*.13}s`}}/>)}
      </div>
    </div>:<HiveArt filled={filled} amount={amount} extraction pouring={!skip&&points>0}/>}
    <strong className="market-reward-counter">{market?`+${Math.round(amount/20*reward)} game coins${skip?' earned!':''}`:`${amount*5}% honey fill`}</strong>
    {!skip&&<button className="text-button" onClick={()=>setSkip(true)}>Skip animation</button>}
  </div>
}

export function HoneyIntroduction({market,children}:{market:boolean;children:React.ReactNode}) {
  return <section className="honey-layout panel">
    <HoneyWorld market={market}/>
    <div className="honey-intro">
      <h2>{market?'Open your honey stall':'Help the hive make honey'}</h2>
      <p>{market?'The village builders need land. Pack honey at your stall and trade it for the coins to buy their first five plots.':'The village is counting on its first jar of honey. Listen closely to the beekeeper and spell the words that bring the bees back to the comb.'}</p>
      <h3>What you’ll practise</h3><p>{market?'Saying useful words one at a time. Replay them at a slower pace and check what the browser heard.':'Listening, breaking words into written units, and checking each unit before you submit.'}</p>
      <h3>How to play · 10 rounds</h3><p>{market?'Use the active jar’s speaker button and repeat its word. Pack one jar for each matching original transcript. Another example swaps the word in the current round.':'Spell each word one unit at a time. A match earns 2 points. A confirmed miss costs 1 point. You have two written-word reveals per run.'}</p>
      <h3>Take it at your pace</h3><p>{market?'Try the word again whenever the browser hears something different. This can help you practise unfamiliar words before a conversation.':'Listen again or correct the boxes before confirming. Practise breaking unfamiliar words into smaller parts, which can help when saying names or spelling information aloud.'}</p>
      <p>Take as long as you need. Speaking with pauses or a stutter is welcome.</p>
      <p className="honey-prize">{market?'Reward · Sell all ten jars to earn 250 game coins for the village’s first plots':'Reward · Match at least eight words to open the market. Your spelling score determines the jar’s fill.'}</p>
      {children}
    </div>
  </section>
}
