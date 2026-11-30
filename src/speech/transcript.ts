import { useState } from 'react'

export const effectiveTranscript=(original:string,correction?:string)=>correction?.trim()||original.trim()

export function useTranscript() {
  const [original,setOriginal]=useState('')
  const [corrected,setCorrected]=useState<string>()
  const [draft,setDraft]=useState<string>()
  const effective=effectiveTranscript(original,corrected)

  function receive(text:string){
    setOriginal(text.trim())
    setCorrected(undefined)
    setDraft(undefined)
  }
  function save(value=draft){
    const next=value?.trim()
    if(!original||!next)return
    setCorrected(next===original?undefined:next)
    setDraft(undefined)
    return next
  }
  return {original,corrected,effective,draft,setDraft,receive,save,
    reset:()=>receive(''),edit:()=>setDraft(effective),cancel:()=>setDraft(undefined)}
}
export type Transcript=ReturnType<typeof useTranscript>
