import type { ReactNode } from 'react'
import type { Transcript } from '../speech/transcript'

export function TranscriptEditor({text,locale,onSaved,highlight,className='village-transcript'}:{
  text:Transcript;locale:string;onSaved?:(value:string)=>void;highlight?:ReactNode;className?:string
}) {
  if(!text.original)return <div className={className}><strong>Original transcript</strong><p>Your words will appear here after you finish speaking.</p></div>
  return <div className={className}>
    <strong>Original transcript</strong><p lang={locale}>{text.corrected||!highlight?text.original:highlight}</p>
    {text.corrected&&<div><strong>Saved correction</strong><p lang={locale}>{highlight??text.corrected}</p></div>}
    {text.draft===undefined?<button type="button" className="text-button" onClick={text.edit}>Correct transcript</button>:
      <div className="transcript-editor">
        <label>Transcript correction<textarea value={text.draft} lang={locale} onChange={event=>text.setDraft(event.target.value)} rows={2}/></label>
        <div className="actions"><button type="button" className="button secondary" disabled={!text.draft.trim()} onClick={()=>{
          const saved=text.save()
          if(saved)onSaved?.(saved)
        }}>Save correction</button><button type="button" className="text-button" onClick={text.cancel}>Cancel</button></div>
      </div>}
  </div>
}
