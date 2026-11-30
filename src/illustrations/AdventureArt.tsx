import type { ActivityId } from '../content/activities'
import type { Chapter } from '../content/adventure'
import { useId } from 'react'

const shapes:Record<string,string> = {
  carrot:'M42 32Q63 28 66 51L51 88Q48 93 43 88L29 50Q26 37 42 32', tomato:'M25 44Q46 26 63 37Q81 41 80 59Q75 84 53 86Q21 85 20 61Q18 52 25 44',
  potato:'M22 56Q25 35 51 37Q78 46 78 69Q74 91 48 87Q21 83 22 56',peas:'M20 48Q45 38 80 46Q72 74 48 79Q27 75 20 48',
  corn:'M35 40Q50 25 65 40L68 72Q55 91 39 77Z',pumpkin:'M21 55Q19 36 37 41Q47 32 59 41Q76 34 81 53Q88 80 61 86Q28 91 20 67Z',
}
const fill:Record<string,string>={carrot:'#ef8345',tomato:'#e56660',potato:'#c99b72',peas:'#81ae56',corn:'#f4bc46',pumpkin:'#ee9654'}
export function HoneyJar({points}:{points:number}) {
  const id=useId()
  const fillHeight=50*Math.min(20,Math.max(0,points))/20
  const outline='M27 30h46l7 12v35q0 10-10 10H30q-10 0-10-10V42Z'
  return <svg className="adventure-art honey-jar" viewBox="0 0 100 100" aria-hidden="true">
    <defs>
      <clipPath id={id}><path d={outline}/></clipPath>
      <linearGradient id={id+'glass'}><stop stopColor="#fffef5" stopOpacity=".7"/><stop offset=".6" stopColor="#fffef5" stopOpacity=".22"/><stop offset="1" stopColor="#fff5d9" stopOpacity=".8"/></linearGradient>
      <linearGradient id={id+'liquid'} x2="0%" y2="100%"><stop stopColor="#ffcf55"/><stop offset=".37" stopColor="#f7a42d"/><stop offset="1" stopColor="#e17f1a"/></linearGradient>
      <linearGradient id={id+'lid'} x2="0%" y2="100%"><stop stopColor="#edbb78"/><stop offset=".39" stopColor="#c78f54"/><stop offset="1" stopColor="#965838"/></linearGradient>
    </defs>
    <path d={outline} fill={`url(#${id}glass)`} stroke="#ad8063" strokeWidth="3"/>
    <rect x="21" y={85-fillHeight} width="58" height={fillHeight} fill={`url(#${id}liquid)`} clipPath={`url(#${id})`}/>
    {fillHeight>0&&<ellipse cx="50" cy={85-fillHeight} rx="28" ry="3" fill="#ffe283" clipPath={`url(#${id})`}/>}
    <rect x="26" y="19" width="48" height="14" rx="4" fill={`url(#${id}lid)`}/>
    <path d="M30 24h40M30 28h40" stroke="#f9d6a1" opacity=".6" strokeWidth="1.3"/>
    <path d="M30 43v22" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".88"/>
    <path d="M70 48v26q0 5-4 5" stroke="#fff" strokeWidth="2" fill="none" opacity=".55" strokeLinecap="round"/>
  </svg>
}
export function AdventureArt({kind,label}:{kind:Chapter|ActivityId|'coin'|string;label?:string}) {
  return <svg className="adventure-art" viewBox="0 0 100 100" role={label?'img':undefined} aria-label={label} aria-hidden={label?undefined:true}>
    <ellipse cx="50" cy="88" rx="32" ry="5" fill="#27233e" opacity=".1"/>
    {shapes[kind] ? <><path d={shapes[kind]} fill={fill[kind]}/>{kind!=='potato'&&<path d="M49 43q-10-15-4-23 7 3 9 12 8-9 14-5-3 9-19 16" fill="#43865d"/>}
      <path d="M37 62q6 4 15 0m-11 12 10-2" stroke="#fff9db" fill="none" strokeWidth="3" strokeLinecap="round" opacity=".65"/>
      {kind==='peas'&&[35,48,61].map(x=><circle key={x} cx={x} cy="60" r="6" fill="#c0d788"/>)}
    </> : (kind==='hive'||kind==='spell') ? <>
      <path d="M32 43Q12 28 23 18 38 13 48 40Q56 16 70 23 79 35 60 45" fill="#d8ecf8"/>
      <ellipse cx="46" cy="55" rx="27" ry="18" transform="rotate(-13 46 55)" fill="#f4b849"/>
      <path d="M29 43l5 27m10-31 5 32" stroke="#584649" strokeWidth="7"/><circle cx="65" cy="51" r="3" fill="#342d42"/>
      <path d="m65 37 1-7 6-4m-14 9-2-8-5-5" fill="none" stroke="#584649" strokeWidth="2" strokeLinecap="round"/>
      <rect x="59" y="59" width="24" height="24" rx="5" fill="#f9df94"/><text x="71" y="76" fontSize="15" fontWeight="800" textAnchor="middle" fill="#5f401e">A</text>
    </> : kind==='market' ? <>
      <path d="M29 35h42l7 13v26q0 11-11 11H34q-11 0-11-11V48Z" fill="#efac43"/>
      <rect x="27" y="26" width="46" height="12" rx="4" fill="#b47765"/><rect x="28" y="51" width="44" height="24" rx="5" fill="#fff0c1"/>
      <path d="M50 55q-16 16 0 17 15-2 0-17" fill="#db8f37"/>
    </> : kind==='repeat' ? <>
      <path d="M23 56V44a27 27 0 0 1 54 0v12" stroke="#8059be" strokeWidth="9" fill="none"/><rect x="16" y="48" width="20" height="28" rx="8" fill="#aa87df"/><rect x="64" y="48" width="20" height="28" rx="8" fill="#aa87df"/>
      <path d="m40 58 6-11 8 20 6-12" fill="none" stroke="#c07b54" strokeWidth="3" strokeLinecap="round"/>
    </> : ['letters','read','short','story'].includes(kind) ? <>
      <path d="M12 35q18-10 38 2 19-12 38-2v42q-20-4-38 7-18-11-38-7z" fill={kind==='story'?'#c87b67':'#66a4cc'}/>
      <path d="M17 30q17-6 33 8 17-14 33-8v40q-18-1-33 9-17-10-33-9z" fill="#fff5d8"/>
      <path d="M50 39v38m-24-37q8 0 15 6m-15 3q8 0 15 6m17-9q8-6 16-6m-16 15q8-6 16-6" stroke="#9b7781" strokeWidth="2" fill="none" strokeLinecap="round"/>
      {kind==='story'&&<path d="M60 62 67 52 77 63Z" fill="#83a56c"/>}
    </> : kind==='build' ? <>
      <path d="M22 48h56v35H22Z" fill="#e9b989"/><path d="M14 48 48 20 84 48Z" fill="#ba6c66"/><rect x="30" y="56" width="12" height="12" rx="2" fill="#a0d2de"/><path d="M54 83V55h15v28" fill="#956c70"/>
    </> : kind==='harvest' ? <>
      <path d="M26 53q1-27 24-28 25 1 25 28" stroke="#98633e" strokeWidth="6" fill="none"/><circle cx="35" cy="45" r="10" fill="#e37459"/><circle cx="58" cy="42" r="10" fill="#edab4e"/>
      <path d="M16 53h69l-9 28H26Z" fill="#d9a467"/><path d="M25 62h52m-48 9h44" stroke="#ab754a" strokeWidth="3"/>
    </> : kind==='quick' ? <path d="M52 16 25 57h20l-6 27 35-44H53l12-24Z" fill="#e6a546" stroke="#a56529" strokeWidth="2"/>
    : kind==='coin' ? <><ellipse cx="51" cy="50" rx="31" ry="31" fill="#f1b944"/><ellipse cx="51" cy="50" rx="23" ry="23" fill="#fae092" stroke="#ce8c31" strokeWidth="2"/><path d="m51 35 4 10 11 1-8 7 2 11-9-6-9 6 3-11-9-7 11-1Z" fill="#b67a31"/></>
    : <><path d="M45 50q8-10 29-7 16 2 16 13v13q0 11-16 13h-9l-9 7v-9q-13-3-13-12Z" fill="#c987a1"/><path d="M10 33q0-13 21-14 24-1 32 9l2 16q0 15-19 15H31l-11 8 2-10Q10 54 10 44Z" fill="#91af83"/>{[25,37,49].map(x=><circle key={x} cx={x} cy="39" r="3" fill="#fffbeb"/>)}</>}
  </svg>
}

export function ScenarioArt({index,title}:{index:number;title:string}) {
  return <svg className="scenario-art" viewBox="0 0 420 140" role="img" aria-label={title+' scene'}>
    <rect width="420" height="140" fill={['#f7dfcd','#e1efd5','#e4e5f7','#faeacb','#deedf2'][index]}/>
    <path d="M0 115h420v25H0" fill="#c4a78e"/>
    <rect x="166" y="28" width="92" height="51" rx="5" fill="#f8f0df"/>
    {index===1?[178,198,216,237].map((x,i)=><circle key={x} cx={x} cy={53+i%2*8} r="10" fill={['#e18348','#bb6c4f','#93aa5b'][i%3]}/>):
      <path d="M180 47h63m-63 12h44" stroke="#a8957d" strokeWidth="3" strokeLinecap="round"/>}
    {[103,313].map((x,i)=><g key={x} transform={`translate(${x} 62)`}><path d="M-22 60q-2-24 22-27 25 2 22 27" fill={i?'#799ca0':'#a674a6'}/>
      <circle r="17" cx="0" cy="19" fill={i?'#b77a5f':'#dfae79'}/><path d="M-17 20q-5-21 19-18 15 0 15 16Q6 16 3 10-4 20-17 20" fill="#51434a"/>
      <path d="M-6 21h2m8 0h2m-7 6q3 4 6-1" stroke="#49373f" fill="none" strokeLinecap="round"/></g>)}
    <path d="M138 105h144v14H138z" fill="#916856"/><path d="M153 116v21m114-21v21" stroke="#916856" strokeWidth="7"/>
    {index===0?<path d="M187 87h19v16h-19zM207 92q15-3 5 8h-6" fill="#ece4da" stroke="#8c655c" strokeWidth="2"/>:<path d="M190 96l30-5 17 8-28 5Z" fill="#f9ebc9"/>}
  </svg>
}
