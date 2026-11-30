import { useEffect, useRef, useState } from 'react'
import { Gamepad2, House, Map, PanelLeftClose, PanelLeftOpen, Settings2, UserRound } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { Face } from '../illustrations/Caricature'

const routes = [
  ['/home','Home',House],['/journey','Journey',Map],
  ['/profile','Profile',UserRound],['/settings','Settings',Settings2],
] as const

function loadSidebar() {
  try { return localStorage.getItem('lets-talk-sidebar-expanded') === 'true' } catch { return false }
}
export function useSidebarPreference() {
  const [expanded, setExpanded] = useState(loadSidebar)
  function toggle() {
    const next = !expanded
    setExpanded(next)
    try { localStorage.setItem('lets-talk-sidebar-expanded', String(next)) } catch { /* Preference remains available this session. */ }
  }
  return {expanded,toggle}
}

export function AdventureNav({expanded,toggle}:{expanded:boolean;toggle:()=>void}) {
  const [mobileOpen,setMobileOpen]=useState(false)
  const trigger=useRef<HTMLButtonElement>(null)
  const first=useRef<HTMLAnchorElement>(null)
  const location=useLocation()
  useEffect(()=>{setMobileOpen(false)},[location.pathname])
  useEffect(()=>{
    if(!mobileOpen)return
    first.current?.focus()
    function escape(event:KeyboardEvent){
      if(event.key!=='Escape')return
      setMobileOpen(false)
      trigger.current?.focus()
    }
    document.addEventListener('keydown',escape)
    return ()=>document.removeEventListener('keydown',escape)
  },[mobileOpen])
  return <>
    <a className="shell-skip" href="#app-content">Skip to content</a>
    <header className="mobile-bar">
      <button ref={trigger} type="button" className="icon-button" aria-label={mobileOpen?'Close navigation':'Open navigation'} aria-controls="primary-sidebar" aria-expanded={mobileOpen} onClick={()=>setMobileOpen(!mobileOpen)}>{mobileOpen?<PanelLeftClose/>:<PanelLeftOpen/>}</button>
    </header>
    {mobileOpen&&<div className="sidebar-scrim" aria-hidden="true" onClick={()=>{setMobileOpen(false);trigger.current?.focus()}}/>}
    <aside id="primary-sidebar" className={`sidebar ${mobileOpen?'mobile-open':''}`}>
      <div className="sidebar-intro">
        <Link className="side-brand" to="/" aria-label="Let’s Talk welcome"><Face/><span>Let’s Talk</span></Link>
        <button type="button" className="icon-button desktop-toggle" aria-expanded={expanded} aria-controls="sidebar-links" aria-label={expanded?'Collapse sidebar':'Expand sidebar'} title={expanded?'Collapse sidebar':'Expand sidebar'} onClick={toggle}>{expanded?<PanelLeftClose/>:<PanelLeftOpen/>}</button>
      </div>
      <nav aria-label="Primary navigation" id="sidebar-links">
        {routes.map(([to,label,Icon],index)=>{
          const active=location.pathname===to||(to==='/home'&&['/practice/','/quick/'].some(path=>location.pathname.startsWith(path)))||(to==='/journey'&&location.pathname.startsWith('/chapter/'))
          return <Link ref={index===0?first:undefined} key={to} to={to} title={label} aria-label={label}
            aria-current={active?'page':undefined} className={active?'nav-active':undefined} onClick={()=>{
              if(!mobileOpen)return
              setMobileOpen(false)
              requestAnimationFrame(()=>document.getElementById('app-content')?.focus({preventScroll:true}))
            }}>
            <Icon size={22} strokeWidth={1.8} aria-hidden="true"/><span>{label}</span>
          </Link>
        })}
      </nav>
    </aside>
  </>
}
