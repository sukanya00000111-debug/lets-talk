import { useId } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { usePreferences } from '../state/preferences'
import { useAudio } from '../speech/synthesis'
import { FaceShapes } from './Caricature'

export type SceneName = 'meadow' | 'cave' | 'grove' | 'market' | 'lookout' | 'station' | 'office' | 'phone' | 'letters'

export function Pip({ x = 0, y = 0 }: { x?: number; y?: number }) {
  const audio = useAudio()
  return <g transform={`translate(${x} ${y}) scale(.76)`}>
    <FaceShapes expression={audio.recording?'listening':audio.speaking?'encouraging':audio.listening?'thinking':'welcome'}/>
  </g>
}

export function Scene({ name, stage = 0, character = true, fit = false }: { name: SceneName; stage?: number; character?: boolean; fit?: boolean }) {
  const label = useId()
  const systemReduce = useReducedMotion()
  const settings = usePreferences()
  const reduce = systemReduce || settings.reduce
  const sky = { meadow: '#81dafa', cave: '#c7aafa', grove: '#d7b0f3', market: '#ffd38d', lookout: '#86d7ff', station: '#a8dcfd', office: '#d9c9ff', phone: '#ffc5dd', letters: '#ffcc66' }[name]
  return <svg className="scene" viewBox="0 0 480 176" preserveAspectRatio={fit ? 'xMidYMid slice' : undefined} role="img" aria-labelledby={label}>
    <title id={label}>{`Pip’s ${name} scene`}</title>
    <rect width="480" height="176" fill={sky}/>
    <g stroke="#312349" strokeWidth="2" strokeLinejoin="round">
      {name === 'letters' ? <>
        <path d="M0 136q87-24 165 1 55 10 133-2 92-13 182 4v37H0Z" fill="#ffac55" stroke="none"/>
        {['A','B','C'].map((letter, index) => <g key={letter} transform={`translate(${124 + index * 113} ${111 - (index % 2) * 18}) rotate(${(index - 1) * 12})`}>
          <rect x="-32" y="-35" width="68" height="68" rx="15" fill="#c78139" stroke="none"/>
          <rect x="-34" y="-43" width="68" height="68" rx="15" fill={['#fff5cd','#f8beed','#aeddff'][index]}/>
          <text textAnchor="middle" y="5" fontSize="34" fontWeight="900" fill="#382251" stroke="none">{letter}</text>
        </g>)}
        <path d="M58 55h20m-10-10v20m326-11h19m-10-9v19M237 29h19m-10-10v20" stroke="#fff6d4" strokeWidth="5" strokeLinecap="round"/>
      </> : name === 'cave' ? <>
        <path d="M0 0h480v60l-50-25-38 46-40-54-55 33-36-49-48 38-38-30-45 44-38-40L0 67Z" fill="#7655b2"/>
        <path d="M0 176v-27l65-22 74 21 76-9 64 13 69-20 132 17v27Z" fill="#a283d3"/>
        {[125, 236, 351].map((x, index) => <path key={x} d={`M${x} 139l-22-38 19-25 21 24-18 39z`} fill={index < stage ? '#dafa78' : '#b8a6ed'}/>)}
      </> : name === 'market' || name === 'station' || name === 'office' || name === 'phone' ? <>
        <path d="M0 149h480v27H0Z" fill="#fff6df"/>
        {name === 'market' && <><path d="M101 58h251v83H101z" fill="#fff2d9"/><path d="M91 66l23-41h225l22 41Z" fill="#d96c91"/><path d="M129 66l12-41m35 41 6-41m34 41V25m34 41-7-41m41 41-14-41m45 41-18-41" stroke="#fff2d9" strokeWidth="11"/><path d="M109 107h232v34H109z" fill="#b882d0"/><path d="M137 91h24v16h-24zm135 0h24v16h-24z" fill="#ecba70"/></>}
        {name === 'station' && <><path d="M95 128l50-75h190l52 75Z" fill="#f9e7a5"/><path d="M82 141h313M102 149h272" strokeWidth="5"/><path d="M225 66h92v39h-92z" fill="#a4b1ff"/><path d="M245 86h47m-10-9 10 9-10 9" fill="none" strokeWidth="4"/></>}
        {name === 'office' && <><path d="M92 29h295v104H92z" fill="#fffcf1"/><path d="M123 51h70v61h-70zm164 0h70v61h-70z" fill="#c7d4fa"/><path d="M181 110h119v23H181zm15 23v22m89-22v22" fill="#dfa76d" strokeWidth="4"/></>}
        {name === 'phone' && <><path d="M159 36h162v98H159z" rx="10" fill="#fa9bbb"/><path d="M187 86q24-25 53-22t53 22l-13 19-19-14h-42l-19 14z" fill="#fcebd4"/><path d="M144 51l-20-14m207 14 20-14m-203 88-24 16m208-16 22 16" fill="none" strokeWidth="4"/></>}
        {name !== 'phone' && <g transform="translate(296 74)"><path d="M-16 45q-6-27 16-32 22 5 18 32Z" fill="#dc6287"/><circle cy="8" r="15" fill="#d99667"/><path d="M-15 7q-4-23 12-22 17 0 18 19Q1 3-4-4-7 4-15 7Z" fill="#312349"/><path d="M-4 12h1m10 0h1m-9 5q4 4 7-1" fill="none" strokeLinecap="round"/></g>}
      </> : <>
        <circle cx="375" cy="38" r="22" fill="#fae58a"/>
        <path d="M0 121Q72 45 154 116q83-86 159 3 94-93 167-16v73H0Z" fill={name === 'lookout' ? '#99a2ef' : '#51c478'}/>
        <path d="M0 150q97-37 190-12 106 27 290-19v57H0Z" fill={name === 'grove' ? '#73ca63' : '#a6e951'}/>
        <path d="M100 175q74-56 194-54l72-7-22 9q-129 18-147 52Z" fill="#fff0cf"/>
        <path d="M28 145q9-22 18 0 7-16 16-2m353 4q8-26 17-6 7-20 17-9" stroke="#489e47" strokeWidth="3" fill="none" strokeLinecap="round"/>
        {[24, 70, 101, 363, 412, 450].map((x, i) => <g key={x} transform={`translate(${x} ${154 - i % 3 * 7})`} stroke="none"><path d="M0 0v10" stroke="#369848" strokeWidth="2"/><circle r="4" fill={i % 2 ? '#ff7ea4' : '#fffbd1'}/><circle r="1.5" fill="#ffad3b"/></g>)}
        {name === 'grove' && <><path d="M85 142V53m305 89V56" strokeWidth="8"/><path d="M40 72l42-60 44 60Zm308 4 42-60 47 60Z" fill="#8461bb"/>
          <path d="M229 124v-26q10-22 25-5l9 29z" fill={stage ? '#f9dc74' : '#6295dc'}/>{stage > 0 && <path d="M242 69V54m17 21 12-9m-44 7-12-11" stroke="#a66318" strokeWidth="3"/>}</>}
        {name === 'lookout' && <path d="M61 127l66-87 65 87m104-5 56-71 53 71" fill="#c4bcff"/>}
        {name === 'meadow' && [114, 225, 337].map((x, index) => <ellipse key={x} cx={x} cy={157 - index * 10} rx="28" ry="9" fill={stage > index ? '#d9fa76' : '#a795c7'}/>)}
      </>}
    </g>
    {character && <motion.g initial={false} animate={{ x: name === 'meadow' || name === 'cave' ? 51 + stage * 82 : 39 }}
      transition={{ duration: reduce ? 0 : .2 }}><Pip y={78}/></motion.g>}
  </svg>
}
