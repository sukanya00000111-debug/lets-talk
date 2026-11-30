import { useEffect, useId, useRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { BookOpen, Coffee, Headphones, NotebookPen, SpellCheck, X, Zap } from 'lucide-react'
import { activities, type ActivityId } from '../content/activities'
import { languages, type Language } from '../content/languages'

export function ActivityIcon({id,size=22}:{id:ActivityId;size?:number}) {
  const Icon = { book:BookOpen, coffee:Coffee, headphones:Headphones, letters:SpellCheck, story:NotebookPen, zap:Zap }[activities[id].icon]
  return <Icon size={size} strokeWidth={1.8} aria-hidden="true"/>
}
export function IconTile({children,className=''}:{children:ReactNode;className?:string}) {
  return <span className={`icon-tile ${className}`} aria-hidden="true">{children}</span>
}
export function Progress(props:ComponentPropsWithoutRef<'progress'>) {
  return <progress {...props}/>
}
export function Dialog({title,children,onClose}:{title:string;children:ReactNode;onClose:()=>void}) {
  const ref=useRef<HTMLDialogElement>(null)
  const titleId=useId()
  useEffect(()=>{
    const dialog=ref.current
    dialog?.showModal()
    return ()=>{if(dialog?.open)dialog.close()}
  },[])
  return <dialog ref={ref} className="panel shared-dialog" aria-labelledby={titleId} onCancel={event=>{event.preventDefault();onClose()}}>
    <header className="dialog-header"><h2 id={titleId}>{title}</h2><button type="button" autoFocus className="icon-button" onClick={onClose} aria-label="Close"><X size={20}/></button></header>
    {children}
  </dialog>
}
export function LanguagePicker({value,options,onChange}:{value:Language;options:readonly Language[];onChange:(language:Language)=>void}) {
  return <label className="language-picker">Practice language
    <select value={value} onChange={event=>onChange(event.target.value as Language)}>{options.map(id=><option key={id} value={id}>{languages[id].name}</option>)}</select>
  </label>
}