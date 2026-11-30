export const width=1920,height=590
export const platforms=[[160,327],[463,394],[713,330],[972,390],[1275,313],[1592,376]] as const
export const chests=[[315,356],[843,353],[1134,355],[1442,340],[1743,354]] as const
export const branchPoint=(index:number)=>[platforms[index][0]+103,485] as const
export const road='M-40 356 C48 348 85 304 160 327 S249 357 315 356 S407 390 463 394 S620 327 713 330 S786 349 843 353 S904 389 972 390 S1071 375 1134 355 S1215 312 1275 313 S1376 323 1442 340 S1515 376 1592 376 S1693 358 1743 354 S1845 347 1960 379'
const trees=[[65,292,1.05],[269,296,.8],[517,318,1.1],[803,270,.76],[1118,285,.86],[1304,260,.7],[1505,255,1.05],[1788,300,.92],[41,552,.9],[418,566,.67],[1035,554,.76],[1411,554,.84],[1892,552,.9]]
export function Panorama({branches}:{branches:number[]}) {
  return <svg className="panorama" viewBox="0 0 1920 590" aria-hidden="true">
    <rect width={width} height={height} fill="#dff3fc"/>
    {[[100,122],[374,99],[706,141],[1191,106],[1500,108],[1810,135]].map(([x,y])=><g key={x} transform={`translate(${x} ${y})`} fill="#f8fdff"><ellipse rx="50" ry="11"/><ellipse cx="-17" cy="-10" rx="18" ry="17"/><ellipse cx="10" cy="-14" rx="26" ry="21"/><ellipse cx="31" cy="-6" rx="20" ry="14"/></g>)}
    <path d="M0 291Q125 225 254 247T534 235 821 237 1164 219 1492 240 1920 224V590H0Z" fill="#c1e3d5"/>
    <path d="M0 322Q119 259 273 283T560 270 871 282 1204 260 1581 278 1920 261V590H0Z" fill="#add6a6"/>
    <path d="M0 393Q171 300 350 338T680 331 961 352 1303 317 1652 337 1920 333V590H0Z" fill="#97c980"/>
    <path d="M0 500Q175 434 372 489T703 483 1088 487 1426 467 1701 480 1920 457V590H0Z" fill="#a9d393"/>
    {trees.map(([x,y,s],i)=><g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cy="12" rx="33" ry="9" fill="#6fa86a" opacity=".24"/><path d="M-6 13q5-22 1-49l14-5q-5 36 4 53z" fill="#92704e"/>
      <path d="M-31-24q-18-27 6-39 4-21 27-21 27-2 34 21 24 10 16 31-7 17-31 14-26 15-52-6z" fill={i%2?'#579d66':'#478f63'}/>
      <path d="M-28-40q-11-18 10-22 6-18 27-17 19 4 23 15 19 8 11 20-8 11-24 7-17 10-30 4-13 2-17-7z" fill={i%2?'#81b875':'#74ad6d'}/>
    </g>)}
    <g transform="translate(640 281)"><path d="M-74 30q27-58 65-56 38-4 73 56Z" fill="#8397a2"/><path d="M-27 30q3-45 28-45 24 2 30 45Z" fill="#516773"/><path d="M43 22l5-14 9 4 2 13z" fill="#c39edf"/></g>
    <g transform="translate(1195 273)"><path d="M-40 27V-5h84v32Z" fill="#f4dfb1"/><path d="M-49-3l22-23h57L52-3Z" fill="#bb7660"/><path d="M-24 6h18v13h-18z" fill="#8cb8c4"/><path d="M11 27V7h16v20" fill="#9d795f"/></g>
    {[[188,475],[361,274],[593,458],[872,478],[1102,440],[1352,475],[1758,437]].map(([x,y],i)=><g key={x} transform={`translate(${x} ${y})`}>
      <path d="M-12 5q0-12 10-13 12-3 17 10-12 8-27 3z" fill={i%2?'#bec0a2':'#d3caac'}/><path d="M-13 10h30" stroke="#78af72" strokeWidth="2" strokeLinecap="round"/></g>)}
    <path d={road} stroke="#9c7958" strokeWidth="68" opacity=".44" fill="none"/><path d={road} stroke="#e4c39c" strokeWidth="59" fill="none"/><path d={road} stroke="#f0d7b5" strokeWidth="46" fill="none"/>
    {branches.map(index=>{const [x,y]=platforms[index],[bx,by]=branchPoint(index),[ex,ey]=platforms[index+1]??chests[4];const d=`M${x} ${y}Q${x+12} ${by} ${bx} ${by}T${ex} ${ey}`
      return <g key={index}><path d={d} stroke="#8b82b4" strokeWidth="27" fill="none"/><path d={d} stroke="#e9dff9" strokeWidth="21" fill="none"/></g>})}
  </svg>
}