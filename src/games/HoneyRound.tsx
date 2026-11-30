import { useEffect, useRef, useState } from 'react'
import { Mic, Square } from 'lucide-react'
import { AudioClip, Speak, Waveform } from '../components/Voice'
import { alignUnits, matchesWord, segments, unitTokens } from '../content/honey'
import { languages, type Language } from '../content/languages'
import { currentHoneyWord, type ChapterAction, type Run } from '../state/adventure'
import { usePreferences } from '../state/preferences'
import { useSpeech } from '../speech/useSpeech'
import { saveClip } from '../speech/recordings'
import { stopSpeaking, useAudio } from '../speech/synthesis'
import { useTranscript } from '../speech/transcript'
import { TranscriptEditor } from '../components/TranscriptEditor'

export function Recorder({ locale, receive, reset, blocked, onLive, stopRequested=false, startLabel='Start speaking', autoSilenceMs }: {
  locale: string; receive: (text:string)=>void; reset:()=>void; blocked:(value:boolean)=>void; onLive?:(text:string)=>void; stopRequested?:boolean; startLabel?:string; autoSilenceMs?:number
}) {
  const settings=usePreferences()
  const [heard,setHeard]=useState(false)
  const [languageMismatch,setLanguageMismatch]=useState(false)
  const [saveError,setSaveError]=useState(false)
  const speech=useSpeech(locale,text=>{
    if(locale==='en-IN'&&/[\p{Script=Devanagari}\p{Script=Bengali}\p{Script=Tamil}]/u.test(text)&&!/\p{Script=Latin}/u.test(text)){
      setLanguageMismatch(true)
      return
    }
    setHeard(true);receive(text)
  },clip=>{
    if(settings.record&&settings.saveAudio) void saveClip(clip).catch(()=>setSaveError(true))
  })
  const active=['preparing','ready','listening','recording','processing'].includes(speech.phase)
  useEffect(()=>{onLive?.(speech.interim)},[speech.interim])
  useEffect(()=>{
    if(!stopRequested)return
    if(['listening','recording','ready'].includes(speech.phase))speech.stop()
    if(speech.phase==='preparing')speech.cancel()
  },[stopRequested,speech.phase])
  const empty=/no transcript|transcription paused/i.test(speech.error)
  const technical=!speech.canTranscribe||Boolean(speech.recordError||speech.error&&!empty)
  const status={
    idle:'Ready when you are.', preparing:'Preparing the microphone…', ready:'Get ready to speak.',
    listening:'Listening…', recording:'Recording…', processing:'Finishing your transcript…',
    complete:heard?'Transcript ready.':'No words were captured. Try the microphone again.',
  }[speech.phase]
  return <section className="honey-recorder" aria-label="Speech recorder">
    <div className="honey-recorder-controls">
      {!active&&speech.canTranscribe&&!stopRequested&&<button className="button primary" onClick={()=>{
        reset();blocked(false);setHeard(false);setSaveError(false);setLanguageMismatch(false)
        void speech.start({capture:settings.record,transcribe:true,device:settings.device,countdown:settings.countdown,monitor:!settings.record&&Boolean(navigator.mediaDevices),autoSilenceMs})
      }}><Mic size={18}/> {speech.phase==='idle'?startLabel:'Record again'}</button>}
      <div className="honey-recorder-status">
        {active&&(speech.phase==='processing'?<span className="recorder-spinner" aria-hidden="true"/>:<Mic size={18} aria-hidden="true"/>)}
        <div><p role="status">{languageMismatch?'The browser returned a transcript in another script. English (India) is still selected. Please record again.':speech.canTranscribe?status:'Speech recognition is unavailable in this browser.'}</p>
          {active&&<Waveform levels={speech.levels}/>}</div>
      </div>
      {['ready','listening','recording'].includes(speech.phase)&&<button className="button primary" onClick={speech.stop}><Square size={16}/> Done speaking</button>}
    </div>
    {active&&speech.interim&&<p className="live-transcript">{speech.interim}</p>}
    {active&&speech.phase!=='processing'&&<button className="text-button" onClick={()=>{speech.cancel();reset()}}>Cancel recording</button>}
    {technical&&speech.canTranscribe&&<p className="notice">The microphone or browser speech service couldn’t finish this attempt. Check microphone permission, connectivity and language support, then retry.</p>}
    {technical&&!active&&
      <button className="text-button" onClick={()=>blocked(true)}>Microphone trouble? Show accessibility options</button>}
    {saveError&&<p role="status">This browser could not save the recording.</p>}
    {speech.clip&&settings.playback!=='never'&&<details><summary>Listen to my clip</summary><AudioClip clip={speech.clip}/></details>}
    <small>Browser transcription may use your browser’s speech service. Saving audio is optional.</small>
  </section>
}

export function HoneyRound({chapter,run,language,packing=false,submit}:{chapter:'hive'|'market';run:Run;language:Language;packing?:boolean;submit:(event:ChapterAction)=>void}) {
  const minigame=chapter==='hive'
  const {locale}=languages[language]
  const word=currentHoneyWord(chapter,run,language)
  const revealed=Boolean(run.revealed?.includes(language+':'+word))
  const remaining=2-(run.revealed?.length??0)
  const audio=useAudio()
  const text=useTranscript()
  const {original,corrected,effective}=text
  const [unitDraft,setUnitDraft]=useState<string[]>()
  const [confirm,setConfirm]=useState(false)
  const [checked,setChecked]=useState(false)
  const [accepted,setAccepted]=useState(false)
  const [fallback,setFallback]=useState(false)
  const [typed,setTyped]=useState('')
  const expected=segments(word,locale)
  const actual=unitTokens(fallback&&!original?typed:effective,language)
  const alignment=alignUnits(expected,actual)
  const correct=minigame?alignment.every(unit=>unit.status==='correct'):matchesWord(effective,word)
  const advance=useRef<number|undefined>(undefined)
  useEffect(()=>()=>window.clearTimeout(advance.current),[])
  function clearFeedback(){setConfirm(false);setChecked(false)}
  function reset(){text.reset();clearFeedback();setUnitDraft(undefined);setTyped('')}
  function accept(){
    setChecked(true)
    if(!correct&&!minigame)return
    if(!correct&&!confirm){setConfirm(true);return}
    const answer={kind:'answer',expected:run.round,correct,original,edited:corrected,language,word} as const
    if(minigame&&correct){
      setAccepted(true)
      advance.current=window.setTimeout(()=>submit(answer),650)
    }else submit(answer)
  }
  return <div className={`honey-round ${minigame?'':'market-response'}`}>
    {minigame&&<><h2>{revealed?<span lang={locale}>{word}</span>:'Listen and spell'}</h2>
    <p>{language==='en'?'Say each letter separately, with a short pause between letters.':'Say each written unit separately, with a short pause between units.'}</p></>}
    <div className="actions">
      {minigame&&<Speak locale={locale} text={word} label="Hear the word" allowReplay/>}
      {minigame&&<Speak locale={locale} text={word} label="Play slowly" rate={.68} allowReplay/>}
      {minigame?<button className="text-button" disabled={accepted||revealed||remaining===0||audio.listening} onClick={()=>submit({kind:'reveal',expected:run.round,language})}>{revealed?`Word revealed (${remaining} left)`:`Reveal written word (${remaining} left)`}</button>:
        <><button className="text-button" disabled={packing} onClick={()=>{stopSpeaking();submit({kind:'example',expected:run.round,language})}}>Another example</button>
          <details className="market-prompt-options"><summary>Word and playback options</summary>
            <p lang={locale}><strong>{word}</strong> · {language==='en'?marketExamples[word]??'Try using the word in a conversation.':localExample[language](word)}</p>
            <Speak locale={locale} text={word} label="Play slowly" rate={.68} allowReplay/>
          </details></>}
    </div>
    <fieldset disabled={accepted||packing} className="recorder-field"><legend className="sr-only">Record or review your answer</legend>
    <Recorder locale={locale} receive={value=>{text.receive(value);clearFeedback()}} reset={reset} blocked={setFallback}/>
    {fallback&&!original&&(minigame?<label className="honey-fallback">Accessibility fallback · type each unit with spaces
      <input value={typed} onChange={event=>{setTyped(event.target.value);setChecked(false);setConfirm(false)}} maxLength={180}/>
    </label>:<p className="notice">A matching microphone transcript is required for trading. You can still hear the example or try a browser with speech recognition.</p>)}
    {!minigame&&<TranscriptEditor text={text} locale={locale} onSaved={clearFeedback}/>}
    {minigame&&original&&<div className="honey-transcript"><p>Original transcript · <strong lang={locale}>{original}</strong></p>
      {corrected&&<p>Saved correction · <strong lang={locale}>{corrected}</strong></p>}
      {!unitDraft&&<button className="text-button" onClick={()=>{
        const source=checked?alignment.map(unit=>unit.value):actual
        setUnitDraft(Array.from({length:Math.max(expected.length,source.length)},(_,i)=>source[i]??''))
      }}>Correct transcript</button>}
    </div>}
    {minigame&&<ol className="honey-units" aria-label={`Spelling units · ${expected.length} slots`}>{(checked&&!unitDraft?alignment:Array.from({length:Math.max(expected.length,actual.length,unitDraft?.length??0)},(_,index)=>({value:(unitDraft??actual)[index]??'',status:'pending'}))).map(({value,status},i)=><li className={status} key={i} aria-label={`${value||'Empty'}: ${status}`}>
      {unitDraft?<input aria-label={`Spelling unit ${i+1}`} value={value} maxLength={12} lang={locale} onChange={event=>{
        const next=unitDraft.slice()
        next[i]=event.target.value.normalize('NFC').toLowerCase().trim();setUnitDraft(next)
      }}/>:value||'—'} {status==='correct'?'✓':status==='pending'?'':status==='missing'?'−':status==='extra'?'+':'×'}</li>)}</ol>}
    {unitDraft&&<div className="actions"><button className="button secondary" disabled={!unitDraft.some(Boolean)} onClick={()=>{
      text.save(unitDraft.filter(Boolean).join(' '));setUnitDraft(undefined);clearFeedback()
    }}>Save correction</button><button className="text-button" onClick={()=>setUnitDraft(undefined)}>Cancel</button></div>}
    </fieldset>
    {accepted&&<p role="status">Spelling matched. +2 points.</p>}
    {checked&&!correct&&<p className="notice" role="status">{minigame?'Some units differ. Edit or retry before you commit. Confirming subtracts one spelling point and keeps the nectar you collected.':'The browser caught a different word. Try again, play it slowly, or choose another example.'}</p>}
    <button className="button primary pack-jar" disabled={accepted||packing||audio.listening||Boolean(unitDraft)||text.draft!==undefined||(!minigame&&checked)||(!original&&!typed.trim())} onClick={accept}>{minigame?confirm?'Confirm and continue (−1 point)':'Check spelling':packing?'Packing jar…':'Pack jar'}</button>
  </div>
}

const marketExamples: Record<string,string> = {
  colleague:'I asked a colleague to look over my notes.', enthusiasm:'She spoke about the project with enthusiasm.',
  architecture:'We joined a walking tour to learn about the architecture.',
  hierarchy:'The diagram shows the team’s reporting hierarchy.',
  vocabulary:'Reading the news helped me expand my vocabulary.',
  pronunciation:'I listened to the recording to check the pronunciation.',
  negotiation:'The negotiation ended with a fair price for both sides.',
  subtle:'There was a subtle difference between the two colours.',
  thorough:'The technician carried out a thorough check.',
  genuine:'She showed a genuine interest in my work.',
  charismatic:'The charismatic speaker held the audience’s attention.',
  ambiguous:'The message was ambiguous, so I asked a question.',
  articulate:'She took a moment to articulate her concerns.',
  resilient:'The small team stayed resilient through a difficult season.',
  particularly:'I particularly enjoyed the last part of the exhibition.',
  entrepreneur:'The entrepreneur opened a bakery near the station.',
  comfortable:'Choose a chair where you feel comfortable.',
  schedule:'Let’s check the schedule before we book the room.',
  available:'Is this table available?',
  convenient:'Would Friday afternoon be convenient for you?',
  appreciate:'I appreciate you taking the time to help.',
  responsible:'Who is responsible for opening the stall?',
  opportunity:'The workshop is an opportunity to meet other designers.',
  perspective:'My neighbour offered a different perspective.',
  recommendation:'I tried the café on your recommendation.',
  sophisticated:'The bike has a sophisticated braking system.',
}

const localExample={
  hi:(word:string)=>`“${word}” कहकर देखें। आप बातचीत में इस शब्द का इस्तेमाल कहाँ करेंगे?`,
  bn:(word:string)=>`“${word}” শব্দটি বলুন। কথাবার্তায় কখন এই শব্দটি ব্যবহার করবেন?`,
  ta:(word:string)=>`“${word}” என்று சொல்லிப் பாருங்கள். உரையாடலில் இந்தச் சொல்லை எப்போது பயன்படுத்துவீர்கள்?`,
  mr:(word:string)=>`“${word}” म्हणून पाहा. बोलताना हा शब्द कुठे वापराल?`,
}
