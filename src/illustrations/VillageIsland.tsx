import { Check, Lock, LockOpen } from 'lucide-react'
import { sceneNames } from '../content/villageSpeech'
import island from '../assets/revision/island.jpg'
import cafe from '../assets/revision/building-cafe.png'
import farm from '../assets/revision/building-farm.png'
import school from '../assets/revision/building-school.png'
import house from '../assets/revision/building-house.png'
import office from '../assets/revision/building-office.png'

const plots=[[30,27],[68,27],[50,44],[29,61],[70,61]]
const buildings=[cafe,farm,school,house,office]

function Building({index,constructing}:{index:number;constructing:boolean}) {
  return <div className={`island-building ${constructing?'constructing':''}`} aria-hidden="true">
    {constructing?['foundation','structure','roof'].map(layer=><img key={layer} className={layer} src={buildings[index]} alt=""/>):<img src={buildings[index]} alt=""/>}
  </div>
}

export function VillageIsland({owned,built=0,active=-1,animate=false}:{owned:number;built?:number;active?:number;animate?:boolean}) {
  const focus=plots[active]
  return <figure className={`village-island raster-island ${animate?'island-animated':''}`} role="img" aria-label={`Island with ${owned} owned plots and ${built} completed buildings.${built?' Buildings: '+sceneNames.slice(0,built).join(', ')+'.':''}`}>
    <div className="island-camera" style={{transformOrigin:focus?`${focus[0]}% ${focus[1]}%`:'center'}}>
      <img className="island-ground" src={island} alt="" />
      {plots.map(([left,top],i)=><div className={`island-plot ${i<owned?'owned':'locked'} ${active===i?'island-active-plot':''}`} key={i} style={{left:`${left}%`,top:`${top}%`}}>
        {i<built?<Building index={i} constructing={animate&&active===i}/>:i<owned?
          <><span className={`island-marker ${animate&&active===i?'island-ownership':''}`}><Check/></span>{animate&&active===i&&<span className="island-marker island-opening-lock"><LockOpen/></span>}</>:
          <span className="island-marker"><Lock/></span>}
      </div>)}
      {plots.map(([left,top],i)=><span className="island-label" key={i} style={{left:`${left}%`,top:`${top+7.1}%`}}>{i<built?sceneNames[i]:`Land ${i+1}`}</span>)}
    </div>
  </figure>
}
