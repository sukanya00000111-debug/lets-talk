import { useState } from 'react'
import { crops,cropNames,hiveWords,marketWords,passages,scenarios,teacherReply,type Chapter } from '../content/adventure'
import { rounds, spellingTiles } from '../content/rounds'
import { languages, type Language } from '../content/languages'
import { matchesWord } from '../content/honey'
import { AdventureArt,ScenarioArt } from '../illustrations/AdventureArt'
import { Speak,VoiceInput } from '../components/Voice'
import { useAudio } from '../speech/synthesis'
import type { ChapterAction,Run } from '../state/adventure'
import { usePreferences } from '../state/preferences'

const localCrops={hi:'गाजर टमाटर आलू मटर मक्का कद्दू',bn:'গাজর টমেটো আলু মটরশুঁটি ভুট্টা কুমড়ো',ta:'கேரட் தக்காளி உருளைக்கிழங்கு பட்டாணி சோளம் பூசணிக்காய்',mr:'गाजर टोमॅटो बटाटा वाटाणे मका भोपळा'}
const localMeeting={
  hi:['आपके बच्चे की कॉपी देर से जमा हुई। क्या आप बता सकते हैं कि क्या हुआ?','आगे ऐसे हालात में हम बच्चे की मदद कैसे कर सकते हैं?'],
  bn:['আপনার সন্তানের খাতা দেরিতে জমা পড়েছে। কী হয়েছিল বলবেন?','আবার এমন হলে আমরা কীভাবে সাহায্য করতে পারি?'],
  ta:['உங்கள் குழந்தையின் நோட்டுப் புத்தகம் தாமதமாகச் சமர்ப்பிக்கப்பட்டது. என்ன நடந்தது என்று சொல்ல முடியுமா?','மீண்டும் இப்படி நடந்தால் நாம் எப்படி உதவலாம்?'],
  mr:['तुमच्या मुलाची वही उशिरा जमा झाली. काय घडलं ते सांगाल का?','पुन्हा असं झालं तर आपण कशी मदत करू शकतो?'],
}
const teacherOpening = 'Your child’s notebook was submitted after the deadline. Deadlines help us be consistent. What would you like me to know about what happened?'
function equivalentSpelling(value:string,target:string){
  return spellingTiles(value,'en').join('')===target
}
export function AdventureRound({chapter,language,run,submit,onRetry,onResult}:{chapter:Chapter;language:Language;run:Run;submit:(event:ChapterAction)=>void;onRetry:()=>void;onResult:(value:string)=>void}) {
  const locale=languages[language].locale
  const local=rounds(language)
  const audio=useAudio()
  const prefs=usePreferences()
  const [answer,setAnswer]=useState('')
  const [recorded,setRecorded]=useState(false)
  const [show,setShow]=useState(chapter==='hive'&&(prefs.comfort||prefs.guided))
  const [hint,setHint]=useState(false)
  const [font,setFont]=useState(19)
  const [spacing,setSpacing]=useState(false)
  const [feedback,setFeedback]=useState('')
  const [confirm,setConfirm]=useState(false)
  const crop=crops[run.round]
  const cropLabel=language==='en'?crop:localCrops[language].split(' ')[run.round]
  const scenario=scenarios[run.round]
  const word=chapter==='hive'?hiveWords[run.round]:marketWords[run.round]
  const line=chapter==='debate'?(language==='en'?run.teacher??teacherOpening:localMeeting[language][Number(run.round>0)]):chapter==='letters'?(language==='en'?passages[run.round]:[local.short,...local.repeat,local.passage][run.round]):chapter==='build'?(language==='en'?scenario.prompt:local.topics[4]):chapter==='harvest'?cropLabel:word
  const semantic=chapter==='hive'||chapter==='harvest'||chapter==='debate'
  const label=chapter==='hive'?'Review or type the spelling':chapter==='harvest'?'Name the produce':'Your response'
  function accept(){
    if(audio.listening)return
    let correct=true
    if(chapter==='hive'){
      correct=equivalentSpelling(answer,word)
      if(!correct&&!confirm){setConfirm(true);return}
    }
    if(chapter==='harvest'&&!(language==='en'?cropNames[crop].includes(answer.trim().toLowerCase().replace(/^(?:an?|the|some)\s+/,'').replace(/[.!?]+$/,'')):matchesWord(answer,cropLabel))){
      setFeedback('That name doesn’t match this crop. Edit your answer or reveal its name and say or type it.');return
    }
    onResult(chapter==='hive'?(correct?'Nectar collected · +2 spelling points':`The word was ${word} · −1 spelling point`):chapter==='harvest'?'Produce added to your basket.':chapter==='market'?'A jar is ready for the market.':chapter==='letters'?'A land plot has been purchased.':chapter==='build'?`${scenario.building} added to your village.`:'Reply received.')
    submit({kind:'answer',expected:run.round,correct,teacher:chapter==='debate'?teacherReply(answer,run.round):undefined})
  }
  return <div className="chapter-round">
    {chapter==='harvest'?<div className="chapter-object"><AdventureArt kind={crop}/><div><h2>{run.image&&!show?'Name this produce':cropLabel}</h2>
      {run.image&&!show&&<button className="text-button" onClick={()=>setShow(true)}>Reveal name or use text mode for this item</button>}
      {(!run.image||show)&&<Speak text={cropLabel} locale={locale} allowReplay/>}</div></div>:
    chapter==='build'?<><ScenarioArt index={run.round} title={scenario.name}/><h2>{scenario.name}</h2><p>{line}</p><Speak text={line} locale={locale} allowReplay/></>:
    chapter==='debate'?<><ScenarioArt index={2} title="School meeting"/><p className="eyebrow">Teacher · scripted practice</p><blockquote>{line}</blockquote><Speak text={line} locale={locale} allowReplay/></>:
    chapter==='letters'?<><div className="reading-tools"><label>Text size <input type="range" min={16} max={32} value={font} onChange={event=>setFont(Number(event.target.value))}/></label><label><input type="checkbox" checked={spacing} onChange={event=>setSpacing(event.target.checked)}/> Wider line spacing</label></div>
      <p className="reading-passage" style={{fontSize:`${font/16}rem`,lineHeight:spacing?2:1.55}}>{line}</p><Speak text={line} locale={locale} allowReplay/></>:
    <div className="chapter-object"><AdventureArt kind={chapter}/><div><h2>{chapter==='hive'&&!show?'Listen and spell':word}</h2>
      <div className="actions"><Speak text={word} locale={locale} label="Hear the word" allowReplay/>
        {chapter==='hive'?<button className="text-button" onClick={()=>setShow(!show)}>{show?'Hide written word':'Show written word'}</button>:
          <><Speak text={word} locale={locale} label="Play slowly" rate={.68} allowReplay/><button className="text-button" onClick={()=>setHint(!hint)}>{hint?'Hide example':'Another example'}</button></>}
      </div>{hint&&<div><p>I wrote the word “{word}” on a label for the market.</p><Speak text={`I wrote the word ${word} on a label for the market.`} locale={locale} label="Hear example sentence" allowReplay/></div>}</div></div>}
    {chapter==='market'&&<p>Practise saying the word in a way that feels comfortable. Check in with yourself after you try it.</p>}
    {chapter==='build'&&<details><summary>Get a starting phrase</summary><p>“The first thing I notice is…” or “I think this person might say…”</p></details>}
    <VoiceInput id="chapter-response" key={`voice-${run.round}`} locale={locale} value={answer} onChange={value=>{setAnswer(value);setConfirm(false);setFeedback('')}} label={label} onRecorded={setRecorded}/>
    {feedback&&<p className="notice" role="status">{feedback}</p>}
    {confirm&&<p className="notice" role="status">This spelling doesn’t match the word. Edit or retry if the transcript is uncertain. Confirming it will subtract one spelling point.</p>}
    <div className="actions">
      <button className="button primary" disabled={audio.listening||(semantic&&!answer.trim())} onClick={accept}>
        {chapter==='hive'?(confirm?'Confirm submitted spelling':'Submit spelling'):chapter==='harvest'?'Pick produce':chapter==='debate'?'Send reply':chapter==='market'?(answer.trim()||recorded?'Comfortable · Pack jar':'I said it · Pack jar'):chapter==='letters'?'I read it · Buy plot':'I described it · Build'}
      </button>
      <button className="text-button" disabled={audio.listening} onClick={onRetry}>Try again</button>
    </div>
    {chapter==='market'&&<small>Feedback is based on your participation. The game does not score pronunciation.</small>}
  </div>
}
