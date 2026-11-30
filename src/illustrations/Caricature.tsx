export type Expression = 'welcome'|'listening'|'thinking'|'encouraging'|'celebrating'
const avatars = {
  pip: ['#f2ab35','M15 41Q11 28 26 24L24 12 39 23 44 8 56 23 68 14 73 26Q88 27 87 51L84 66Q81 85 52 89 23 88 16 67Z'],
  meadow: ['#63c8ab','M12 47Q12 23 36 25Q40 11 54 17Q62 9 72 25Q88 27 89 49L85 67Q80 86 53 88 20 89 15 68Z'],
  cave: ['#a984f5','M13 44Q5 24 27 26Q34 12 47 22Q59 9 73 24Q92 28 87 53L82 71Q73 93 48 86 23 88 14 66Z'],
  grove: ['#78d268','M16 59Q4 46 18 33Q16 16 35 22Q43 9 57 22Q78 16 86 32Q99 46 85 61L78 78Q65 91 43 85 22 88 16 59Z'],
  market: ['#ff8db5','M15 39Q11 25 31 25Q33 10 47 14L59 24Q71 12 84 28Q96 33 86 55L80 75Q66 88 48 87 23 85 17 68Z'],
  lookout: ['#78baf0','M16 46 11 29 28 31 36 17 49 24 63 15 76 28 89 25 86 51 85 67Q79 86 52 87 24 89 16 70Z'],
} as const
export type Avatar = keyof typeof avatars
const flecks = Array.from({length:51},(_,i)=>[22+(i*17)%57,34+(i*11)%44] as const)
export function FaceShapes({expression='welcome',variant='pip',headset=false}:{expression?:Expression;variant?:Avatar;headset?:boolean}) {
  const [color,shape]=avatars[variant]
  const excited=expression==='celebrating'
  const closed=excited||expression==='encouraging'
  return <g>
    <path d="M17 48q-15-9-13 5 2 9 16 9m63-15q14-11 14 2-1 13-15 14" fill={color}/>
    <path d={shape} fill={color}/>
    {flecks.map(([x,y],i)=><path key={i} d={`M${x} ${y}l${i%2?1.3:-1} .5`} stroke={i%2?'#fff':'#4a2b38'} opacity={i%2?.27:.12} strokeWidth=".7" strokeLinecap="round"/>)}
    <path className={headset?'pip-brows':undefined} d="M27 33q5-7 12-6m-7 9q6-9 14-10m12 1q9-6 16 1m-11 2q8-5 14 3" fill="none" stroke="#fffdf8" strokeWidth="2.4" strokeLinecap="round"/>
    <path d="M20 60l7 2m45 1 7-3" stroke="#613d44" opacity=".4" strokeWidth="2.4" strokeLinecap="round"/>
    {closed?<path d="M31 52q5-6 11 0m15 0q5-6 11 0" stroke="#241f28" strokeWidth="2.7" fill="none" strokeLinecap="round"/>:
      <g className={headset?'pip-eyes':undefined}><ellipse cx="37" cy="49" rx="6.5" ry={expression==='listening'?10:8.5} fill="#fffaf2"/><ellipse cx="62" cy="48" rx="6.5" ry={expression==='listening'?10:8.5} fill="#fffaf2"/><ellipse cx={expression==='thinking'?40:38} cy="51" rx="3.6" ry="5" fill="#241f28"/><ellipse cx={expression==='thinking'?65:62} cy="50" rx="3.6" ry="5" fill="#241f28"/></g>}
    {headset&&<path className="pip-cheerful-eyes" d="M31 52q5-8 11 0m15 0q5-8 11 0" stroke="#241f28" strokeWidth="2.7" fill="none" strokeLinecap="round"/>}
    {variant==='cave'&&<path d="M27 44q9-5 20 1v11q-10 5-18 0zm26 1q10-7 20-3l-2 13q-11 5-18 1zM47 48h6" fill="none" stroke="#302239" strokeWidth="2"/>}
    {headset?<g className="pip-mouth"><path d="M36 62q16 10 32-2-7 20-18 19-10-1-14-17" fill="#271739"/><path d="M44 75q7-7 15-2-7 7-15 2" fill="#fa798b"/></g>:expression==='thinking'?<path d="M48 68q4-2 8 0" fill="none" stroke="#241f28" strokeWidth="2.8" strokeLinecap="round"/>:expression==='listening'?<path d="M46 66q6 5 11-1" fill="none" stroke="#241f28" strokeWidth="2.5" strokeLinecap="round"/>:excited?<path d="M36 62q16 10 33-2-11 24-23 15-6-4-10-13" fill="#241f28"/>:
     <path d="M36 62q16 19 31-2" fill="none" stroke="#241f28" strokeWidth="2.8" strokeLinecap="round"/>}
    <path d="M8 54l6 1m72-2 6-2" stroke="#241f28" strokeWidth="1.8" strokeLinecap="round"/>
    {excited&&<path d="M10 21l3 6m78-10-5 8M48 1l1 5" stroke="#cc7842" strokeWidth="3" strokeLinecap="round"/>}
  </g>
}
export function Face({expression='welcome',variant='pip',className}:{expression?:Expression;variant?:Avatar;className?:string}) {
  return <svg viewBox="0 0 100 100" className={`caricature ${className??''}`} aria-hidden="true"><FaceShapes variant={variant} expression={expression}/></svg>
}
