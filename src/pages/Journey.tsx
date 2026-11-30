import { useEffect,useRef,useState } from 'react'
import { Check, ChevronLeft, ChevronRight, Lock, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { regions,regionPreviews,village,type Chapter } from '../content/adventure'
import { nextChapter,unlocked,worldInventory,type Adventure } from '../state/adventure'
import { Dialog,Progress } from '../components/UI'
import { usePreferences } from '../state/preferences'
import { AdventureArt } from '../illustrations/AdventureArt'
import { Face } from '../illustrations/Caricature'

const regionWidth=1450,totalWidth=regionWidth*regions.length
const stops=[[165,385],[385,307],[610,369],[840,301],[1080,383],[1300,318]] as const
const road='M0 356Q80 386 165 385C258 385 267 307 385 307S509 369 610 369 735 301 840 301 968 383 1080 383 1194 318 1300 318 1405 356 1450 356'+
  regions.slice(1).map((_,i)=>`c145 0 194 ${i%2?82:-62} 365 ${i%2?82:-62}s260 ${i%2?-87:57} 360 ${i%2?-87:57} 228 ${i%2?52:-68} 365 ${i%2?52:-68} 258 ${i%2?-47:73} 360 ${i%2?-47:73}`).join('')
const colors=[['#abe0f7','#a9d579','#77ac6c'],['#bfe0f9','#b6d0a2','#8bae88'],['#b9c9ef','#a6b2ce','#8798b5'],['#b8e6ee','#a0c6bc','#72a5a7'],['#e1d4f8','#c4b1df','#ab92ce']]
const point=([x,y]:readonly[number,number])=>({left:`${x/totalWidth*100}%`,top:`${y/600*100}%`})

function Landscape({state}:{state:Adventure}) {
  const inventory=worldInventory(state)
  return <svg className="village-landscape" viewBox={`0 0 ${totalWidth} 600`} preserveAspectRatio="none" aria-hidden="true">
    <defs>{[0,1,2].map(layer=><linearGradient id={`village-land-${layer}`} key={layer}>
      {colors.flatMap((palette,i)=>[.03,.97].map(stop=><stop key={`${i}-${stop}`} offset={(i+stop)/colors.length} stopColor={palette[layer]}/>))}
    </linearGradient>)}<linearGradient id="village-road"><stop stopColor="#f6d49f"/><stop offset=".23" stopColor="#ebd5b9"/><stop offset=".47" stopColor="#dbd7cd"/><stop offset=".68" stopColor="#e4ceb4"/><stop offset="1" stopColor="#ffe0a8"/></linearGradient></defs>
    <rect width={totalWidth} height="600" fill="url(#village-land-0)"/>
    {[{y:238,dy:55,fill:1},{y:310,dy:80,fill:2},{y:493,dy:34,fill:1}].map(({y,dy,fill})=>
      <path key={y} d={`M0 ${y}${regions.map((_,i)=>`c200 ${-dy} 370 ${dy} 560 0s350 ${-dy} 490 0 290 ${dy} 400 0`).join('')}V600H0Z`} fill={`url(#village-land-${fill})`}/>)}
    <path d={road} stroke="#78694d" opacity=".4" strokeWidth="59" fill="none"/>
    <path d={road} stroke="url(#village-road)" strokeWidth="50" fill="none"/>
    <path d={road} stroke="#d5b68a" opacity=".52" strokeWidth="4" strokeLinecap="round" strokeDasharray="14 22" fill="none"/>
    {regions.map((name,index)=><g key={name} transform={`translate(${index*regionWidth} 0)`}>
      {[96,386,750,1112,1348].map((x,i)=><g key={x} transform={`translate(${x} ${105+i%3*35})`} fill="#fffdf4" opacity=".8"><g className="world-cloud"><ellipse rx="53" ry="12"/><ellipse cx="-14" cy="-11" rx="20" ry="18"/><ellipse cx="13" cy="-18" rx="27" ry="24"/></g></g>)}
      <RegionDetails index={index}/>
      {[63,245,509,726,957,1175,1376].map((x,i)=><g key={x} transform={`translate(${x} ${274+(i*34)%226})`}><path d="M-7 19V-22H7V19Z" fill="#96745c"/><path d="M-29-19q-13-16 5-27 3-23 24-22 20-1 26 20 21 8 13 26-10 19-30 13-24 8-38-10" fill={index?'#789e87':'#61966b'}/><path d="M-24-30q-6-12 8-16 5-17 23-13 14 5 15 18-8 15-28 12-16 2-18-1" fill={index?'#a6bca3':'#a2c488'}/></g>)}
      {[130,427,722,984,1340].map((x,i)=><g key={x} transform={`translate(${x} ${472+(i*29)%71})`}>
        <path d="M-16 12l4-8 12-3 10 4 2 8z" fill="#98977e"/><path d="M16 13q0-12-7-17m7 17Q22 1 29 0m-13 13Q17-2 20-8" stroke="#638858" fill="none" strokeWidth="3" strokeLinecap="round"/>
        {i%2===0&&<circle cx="20" cy="-9" r="3.5" fill="#ffd67b"/>}
      </g>)}
      {index===0&&state.runs[nextChapter(state)?.id??'hive']?.result==='review'&&nextChapter(state)?.id==='hive'&&<path d="M165 385Q106 492 240 476T385 307" stroke="#c2a7f2" strokeWidth="22" fill="none"/>}
      {index>0&&[235,472,1026,1280].map((x,i)=><g key={x} transform={`translate(${x} ${270+15*(i%2)})`} opacity=".62">
        <rect x="-31" y={-46-index*9-i*7} width="63" height={67+index*9+i*7} rx={index>2?9:3} fill={['#afa291','#8886a8','#83a6a9','#a08ab4'][index-1]}/>
        {[0,1,2].map(k=><path key={k} d={`M-18 ${-43+k*14}h10v8h-10zM4 ${-43+k*14}h10v8H4z`} fill="#f2e5cd"/>)}
      </g>)}
      {index===0&&Array.from({length:inventory.plots},(_,i)=><g key={i} transform={`translate(${600+i*124} ${i%2?270:502})`}>
        <path d="M-44 17-26-14h69l-15 38Z" fill={inventory.harvest?'#c69868':'#cba97f'}/>
        <path d="m-24-5 54 2m-62 5 59 2m-63 5 60 3" stroke="#9e805f" strokeWidth="2"/>
        {i<inventory.buildings&&<><rect x="-23" y="-38" width="50" height="43" rx="4" fill={['#f0d89b','#edcbb1','#b6c9e9','#ecc7ca','#c8d8b1'][i]}/><path d="M-34-36 0-65 36-36Z" fill="#ac7569"/><rect x="5" y="-22" width="9" height="26" rx="2" fill="#967363"/></>}
      </g>)}
      {index===0&&inventory.hall&&<g transform="translate(1094 270)"><rect x="-47" y="-21" width="94" height="36" rx="4" fill="#f5e3af"/><path d="M-61-20 0-56 61-20Z" fill="#74849b"/><path d="M-20 13v-22h40v22" fill="#a88275"/></g>}
    </g>)}
  </svg>
}
function RegionDetails({index}:{index:number}) {
  if(index===0)return <g>
    <path d="M0 514Q147 469 300 512T598 542Q712 555 790 534" stroke="#66b4ce" strokeWidth="42" fill="none" strokeLinecap="round"/>
    <path className="world-ripples" d="M28 513Q147 475 300 516T598 546Q712 558 790 537" stroke="#c9f3f8" strokeDasharray="17 29" strokeWidth="3" fill="none"/>
    <g transform="translate(501 235)"><path d="M-22 11v-36h44v36" fill="#f7ce88"/><path d="M-30-24 0-53 31-24Z" fill="#a45b53"/><path d="M-6 11v-22H7v22" fill="#795746"/></g>
    <g transform="translate(190 263)"><g className="world-cloud"><ellipse rx="11" ry="7" fill="#f9c057"/><path d="M-2-6v12M3-5v10" stroke="#624a30" strokeWidth="2"/><ellipse cx="-4" cy="-8" rx="5" ry="3" fill="#fff5d4"/></g></g>
  </g>
  if(index===1)return <g>
    {[350,650,940].map((x,i)=><g key={x} transform={`translate(${x} ${455+i%2*30})`}>
      <path d="M-43 4h86v47h-86z" fill="#d49b65"/><path d="M-49 4-35-28h70L50 4Z" fill={i%2?'#8d6bb6':'#c97868'}/>
      <path d="M-20-28h15L-9 4h-18zm30 0h16L38 4H19Z" fill="#f8d6a0"/><path d="M-34 19h68" stroke="#a36b4e" strokeWidth="5"/>
      <g className="town-walker"><circle cx="-69" cy="17" r="7" fill="#af6c49"/><path d="M-76 40v-13q7-8 14 0v13" fill="#6f5bb1"/></g>
    </g>)}
  </g>
  if(index===2)return <g>
    {[340,539,699,912,1111].map((x,i)=><g key={x} transform={`translate(${x} 249)`}>
      <path d={`M-28 10v${-61-i%3*21}h17v-12h24v12h16v${61+i%3*21}Z`} fill={i%2?'#6b82a3':'#7786b2'}/>
      {[0,1,2,3].map(row=><path key={row} d={`M-17 ${-42+row*13}h8v7h-8zM5 ${-42+row*13}h8v7H5z`} fill="#f9dc9a" opacity={row%2?.62:1}/>)}
    </g>)}
    <path d="M80 492h1270" stroke="#798699" strokeWidth="24"/><path d="M80 492h1270" stroke="#e8dcca" strokeDasharray="14 16" strokeWidth="2"/>
    <g transform="translate(420 482)"><g className="city-car"><path d="M-17 4-10-7h21l7 11v10h-35Z" fill="#f5b878"/><circle cx="-11" cy="14" r="4" fill="#455369"/><circle cx="12" cy="14" r="4" fill="#455369"/></g></g>
  </g>
  if(index===3)return <g>
    <path d="M218 255 413 109 479 179 591 86 828 248Z" fill="#789cad"/><path d="M375 137 413 109 445 144l-22-5-12 10-14-12-22 10Zm165-9 51-42 68 46-39-9-21 13-20-14-30 13Z" fill="#e9f6f1"/>
    <path d="M184 533Q325 442 470 492T715 517 1014 492" fill="none" stroke="#66b2c2" strokeWidth="44" strokeLinecap="round"/>
    <path className="world-ripples" d="M184 533Q325 442 470 492T715 517 1014 492" fill="none" stroke="#c5f1ee" strokeWidth="3" strokeDasharray="12 28"/>
    <path d="M718 543Q755 470 804 482T878 537M726 547Q759 489 804 500T870 543" stroke="#a47854" strokeWidth="10" fill="none"/>
  </g>
  return <g transform="translate(747 214)">
    <circle cx="0" cy="-59" r="117" fill="#fff0b4" opacity=".64"/>
    <path d="M-129 66v-46h27v-47l27-31 25 31v11h17V-58L0-110l33 52v42h17v-11l26-31 27 31v47h27v46Z" fill="#866bab" stroke="#694c8a" strokeWidth="4"/>
    <path d="M-30 66V18Q0-15 30 18V66Z" fill="#efc584"/><path d="M-5-57h10v25H-5ZM-80-23h12v17h-12zm150 0h12v17H70Z" fill="#ffe8ad"/>
    <path d="M0-115v-44l48 10-48 12" stroke="#795d9d" strokeWidth="3" fill="#f5c56a"/>
  </g>
}
export function Journey({state}:{state:Adventure}) {
  const prefs=usePreferences()
  const current=nextChapter(state)
  const currentIndex=current?village.indexOf(current):village.length-1
  const inventory=worldInventory(state)
  const rail=useRef<HTMLDivElement>(null)
  const trigger=useRef<HTMLElement|null>(null)
  const [region,setRegion]=useState(0)
  const [preview,setPreview]=useState<Chapter|number|null>(null)
  const [accessible,setAccessible]=useState(false)
  function move(x:number,animate=true){
    const element=rail.current
    if(element)element.scrollTo({left:x/totalWidth*element.scrollWidth-element.clientWidth/2,behavior:animate&&!prefs.reduce&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'})
  }
  useEffect(()=>{
    const element=rail.current
    const wheel=(event:WheelEvent)=>{
      if(!element||event.ctrlKey||Math.abs(event.deltaX)>=Math.abs(event.deltaY))return
      const scale=event.deltaMode===1?16:event.deltaMode===2?element.clientWidth:1
      event.preventDefault();element.scrollLeft+=event.deltaY*scale
    }
    element?.addEventListener('wheel',wheel,{passive:false})
    return()=>element?.removeEventListener('wheel',wheel)
  },[])
  function go(index:number){setRegion(index);move(index?index*regionWidth+regionWidth/2:0)}
  function close(){setPreview(null);requestAnimationFrame(()=>trigger.current?.focus({preventScroll:true}))}
  const chapter=village.find(item=>item.id===preview)
  return <main className="village-world">
    <div className="world-rail" ref={rail} tabIndex={0} role="region" aria-label="Horizontally scrollable adventure map" onScroll={event=>{
      const element=event.currentTarget
      setRegion(Math.min(regions.length-1,Math.floor((element.scrollLeft+element.clientWidth/2)/element.scrollWidth*regions.length)))
    }}>
      <div className="world-scene"><Landscape state={state}/>
        <div className="village-pip" style={point([stops[currentIndex][0]-62,stops[currentIndex][1]-72])}><Face expression={current?'welcome':'celebrating'}/></div>
        {village.map((item,index)=>{const done=state.completed.includes(item.id),open=unlocked(state,item.id),now=current?.id===item.id
          return <button className={`village-node ${done?'done':now?'current':!open?'locked':''}`} style={point(stops[index])} key={item.id} aria-current={now?'step':undefined}
            aria-label={item.title+(done?', completed':now?', current chapter':', locked')} aria-haspopup="dialog" onClick={event=>{trigger.current=event.currentTarget;setPreview(item.id)}}>
            <AdventureArt kind={item.id}/><span>{item.title}</span><small>{done?<Check size={15}/>:!open?<Lock size={15}/>:<MapPin size={15}/>}</small>
          </button>})}
        {current?.id==='hive'&&state.runs.hive?.result==='review'&&<Link className="button secondary village-review" style={point([225,481])} to="/chapter/hive">Review words</Link>}
        {regions.slice(1).map((name,index)=><button key={name} className="village-node locked region-node" style={point([(index+1)*regionWidth+regionWidth/2,351])} onClick={event=>{trigger.current=event.currentTarget;setPreview(index+1)}} aria-haspopup="dialog">
          <Lock size={24}/><span>{name}</span><small>Locked</small>
        </button>)}
      </div>
    </div>
    <div className="world-overlay"><header className="panel world-hud"><div><h1>{regions[region]}</h1><p>{region===0?`${state.completed.length} of 6 chapters complete`:'Locked region preview'}</p><Progress max={6} value={region===0?state.completed.length:0} aria-label="Region progress"/></div>
      <div className="world-wallet"><span className="tag">{inventory.coins} game coins</span><span className="tag">{inventory.xp} adventure XP</span></div></header>
      <div className="world-controls panel"><button aria-label="Previous region" className="button secondary icon-button" disabled={!region} onClick={()=>go(region-1)}><ChevronLeft/></button>
        <button className="button secondary" onClick={()=>{setRegion(0);move(stops[currentIndex][0])}}><MapPin size={18}/> Current chapter</button>
        <button aria-label="Next region" className="button secondary icon-button" disabled={region===4} onClick={()=>go(region+1)}><ChevronRight/></button>
        <button className="text-button" onClick={event=>{trigger.current=event.currentTarget;setAccessible(true)}}>Map index</button>
        <label className="sr-only" htmlFor="world-stage">Select stage</label><select id="world-stage" value={region} onChange={event=>go(Number(event.target.value))}>{regions.map((name,index)=><option key={name} value={index}>{index+1}. {name}</option>)}</select></div>
    </div>
    {!current&&<div className="stage-complete panel"><Face expression="celebrating"/><div><strong>The First Village is complete</strong><p>Your voice built this village. Stage badge and 25 XP earned.</p></div></div>}
    {chapter&&<Dialog title={chapter.title} onClose={close}><p>{chapter.description}</p><p>Reward · {chapter.reward}</p>
      {unlocked(state,chapter.id)?<Link className="button primary" to={`/chapter/${chapter.id}`}>{state.completed.includes(chapter.id)?'View completed chapter':state.runs[chapter.id]?'Continue chapter':'Start chapter'}</Link>:<p>Complete the previous chapter to unlock this one.</p>}</Dialog>}
    {typeof preview==='number'&&<Dialog title={regions[preview]} onClose={close}><p>{regionPreviews[preview]}</p><p>This region is locked in this version.</p></Dialog>}
    {accessible&&<Dialog title="Journey map index" onClose={()=>{setAccessible(false);requestAnimationFrame(()=>trigger.current?.focus())}}>
      <div className="map-index">{regions.map((name,index)=><button key={name} className="button secondary" onClick={()=>{go(index);setAccessible(false);rail.current?.focus()}}>{name}{index>0?' · Locked':''}</button>)}
      {village.map(item=>unlocked(state,item.id)?<Link key={item.id} className="text-button" to={`/chapter/${item.id}`}>{item.title}{state.completed.includes(item.id)?' · Complete':''}</Link>:<p key={item.id}>{item.title} · Locked</p>)}</div></Dialog>}
  </main>
}
