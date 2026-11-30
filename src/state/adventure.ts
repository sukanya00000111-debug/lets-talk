import { economy, village, type Chapter } from '../content/adventure'
import { honeyWord, matchesWord } from '../content/honey'
import type { Language } from '../content/languages'
import { readingPassage } from '../content/readingPassages'
import { readingMaxMistakes, readingReport, sceneReport } from '../content/villageSpeech'
import { debateExchange, harvestPicture, harvestRelevant, harvestSeconds, harvestTarget, harvestTotal, type DebateExchange, type HarvestMode } from '../content/finalVillage'
import { effectiveTranscript } from '../speech/transcript'

export type Run = { round:number; score:number; mistakes:number[]; result:'playing'|'sale'|'review'|'finished'; remaining:number; timed:boolean; image:boolean; teacher?:string;
  language?:Language; seed?:number; offset?:number; revealed?:string[]; seen?:string[]; missed?:{word:string;language:Language}[]; nectar?:number; expandedVocabulary?:boolean
  exchanges?:DebateExchange[]; harvested?:number[]; skipped?:number[]; mode?:HarvestMode; rewardXp?:number; rewardCoins?:number }
export function currentHoneyWord(chapter:'hive'|'market',run:Run,language:Language) {
  const prefix=language+':'
  return honeyWord(chapter,language,run.round,run.seed,run.offset??0,(run.seen??[]).filter(word=>word.startsWith(prefix)).map(word=>word.slice(prefix.length)),run.expandedVocabulary)
}
export type Adventure = { version:1; completed:Chapter[]; runs:Partial<Record<Chapter,Run>>; credited:Partial<Record<Chapter,number>>; harvestBest?:Partial<Record<HarvestMode,number>> }
export const emptyAdventure:Adventure={version:1,completed:[],runs:{},credited:{}}
export const startRun=(chapter:Chapter,timed=false,image=false):Run=>({round:0,score:0,mistakes:[],result:'playing',remaining:chapter==='debate'?300:30,timed,image})
export const nextChapter=(state:Adventure)=>village.find(chapter=>!state.completed.includes(chapter.id))
export const unlocked=(state:Adventure,id:Chapter)=>village.slice(0,village.findIndex(chapter=>chapter.id===id)).every(chapter=>state.completed.includes(chapter.id))
export function worldInventory(state:Adventure) {
  const completed=(id:Chapter)=>state.completed.includes(id)
  const plots=state.credited.letters??0
  return {
    jars:Number(completed('hive'))+(completed('market')?0:state.credited.market??0), plots, buildings:state.credited.build??0,
    harvest:completed('harvest')?0:state.runs.harvest?.harvested?.length??state.runs.harvest?.round??0, hall:completed('debate'),
    coins:Number(completed('market'))*economy.honeySale+Number(completed('harvest'))*economy.harvestSale-plots*economy.plotCost,
    xp:Object.values(state.credited).reduce((total,rounds)=>total+rounds,0)+state.completed.length*economy.chapterXp+Number(!nextChapter(state))*economy.stageXp,
  }
}
export type ChapterAction = {kind:'start'; timed?:boolean; image?:boolean; language?:Language; seed?:number; mode?:Run['mode']}|{kind:'tick'; expected:number}|
  {kind:'answer'; expected:number; correct:boolean; teacher?:string; original?:string; edited?:string; language?:Language; word?:string}|{kind:'skip';expected:number}|
  {kind:'language'; language:Language}|{kind:'reveal'|'example'; expected:number; language:Language}|{kind:'sell'}|{kind:'end'}
export function advanceChapter(state:Adventure,id:Chapter,action:ChapterAction):Adventure {
  if(!unlocked(state,id))return state
  const current=state.runs[id]
  const save=(run:Run,credited=state.credited,done=false):Adventure=>({...state,runs:{...state.runs,[id]:run},credited,completed:done&&!state.completed.includes(id)?[...state.completed,id]:state.completed})
  const finish=(run:Run,credited=state.credited)=>save({...run,result:'finished'},credited,true)
  if(action.kind==='start'){
    if(current&&!['finished','review'].includes(current.result))return state
    const run={...startRun(id,action.timed,action.image),language:action.language,seed:action.seed,expandedVocabulary:id==='hive'}
    if(id==='harvest'){
      const mode=action.mode??(action.timed?'extended':'untimed')
      return save({...run,harvested:[],skipped:[],mode,timed:mode!=='untimed',remaining:harvestSeconds(mode),rewardXp:0})
    }
    return save(id==='debate'?{...run,exchanges:[],rewardXp:0}:run)
  }
  if(!current)return state
  if(action.kind==='sell')return current.result==='sale'?finish(current):state
  if(current.result!=='playing')return state
  if(action.kind==='language')return current.language===action.language?state:save({...current,language:action.language,offset:0})
  if(id==='debate'||id==='harvest'){
    const language=current.language??(action.kind==='answer'?action.language:undefined)??'en'
    const harvested=current.harvested??Array.from({length:current.round},(_,i)=>harvestPicture(i,current.seed))
    const mode=current.mode??(current.timed?'timed':'untimed')
    const finishHarvest=(run:Run,credited=state.credited)=>{
      const score=run.harvested?.length??harvested.length
      const passed=score>=harvestTarget
      const first=passed&&!state.completed.includes(id)
      return {...save({...run,result:passed?'finished':'review',rewardCoins:first?economy.harvestSale:0,
        rewardXp:(run.rewardXp??0)+(first?economy.chapterXp+economy.stageXp:0)},credited,passed),
        harvestBest:{...state.harvestBest,[mode]:Math.max(score,state.harvestBest?.[mode]??0)}}
    }
    if(action.kind==='tick')return (id==='debate'||current.timed)&&current.remaining>0&&current.remaining===action.expected?save({...current,remaining:current.remaining-1}):state
    if(action.kind==='end'){
      if(id==='harvest')return finishHarvest(current)
      return current.round>0?finish({...current,rewardXp:(current.rewardXp??0)+(state.completed.includes(id)?0:economy.chapterXp)}):save({...current,result:'review'})
    }
    if(action.kind!=='answer'&&action.kind!=='skip'||action.expected!==current.round)return state
    if(id==='debate'){
      if(action.kind!=='answer'||!action.original?.trim()||action.language&&action.language!==language)return state
      const thread=current.exchanges??[]
      const round=current.round+1
      const credited={...state.credited,debate:Math.max(round,state.credited.debate??0)}
      const reply=debateExchange(effectiveTranscript(action.original,action.edited),language,thread)
      return save({...current,round,exchanges:[...thread,{...reply,original:action.original,corrected:Boolean(action.edited)}],
        rewardXp:(current.rewardXp??0)+Number(round>(state.credited.debate??0))},credited)
    }
    if(current.round>=harvestTotal)return state
    const picture=harvestPicture(current.round,current.seed)
    if(action.kind==='answer'&&(!action.original?.trim()||action.language&&action.language!==language||!harvestRelevant(effectiveTranscript(action.original,action.edited),language,picture)))return state
    const picks=action.kind==='answer'?[...harvested,picture]:harvested
    const run={...current,round:current.round+1,score:picks.length,harvested:picks,skipped:action.kind==='skip'?[...(current.skipped??[]),picture]:current.skipped,
      rewardXp:(current.rewardXp??0)+Number(picks.length>(state.credited.harvest??0))}
    const credited={...state.credited,harvest:Math.max(picks.length,state.credited.harvest??0)}
    return run.round>=harvestTotal?finishHarvest(run,credited):save(run,credited)
  }
  if(action.kind==='tick'){
    return state
  }
  if(action.kind==='end')return state
  if(action.expected!==current.round)return state
  if('language' in action&&action.language&&current.language&&action.language!==current.language)return state
  if(action.kind==='reveal'||action.kind==='example') {
    if(id==='hive'&&action.kind==='reveal'){
      const key=action.language+':'+currentHoneyWord(id,current,action.language)
      const revealed=current.revealed??[]
      return revealed.includes(key)||revealed.length>=2?state:save({...current,revealed:[...revealed,key]})
    }
    if(id==='market'&&action.kind==='example'){
      const word=action.language+':'+currentHoneyWord(id,current,action.language)
      return save({...current,offset:(current.offset??0)+1,seen:[...(current.seen??[]),word]})
    }
    return state
  }
  if(action.kind!=='answer')return state
  if(id==='letters'||id==='build'){
    const practiceLanguage=current.language??action.language??'en'
    if(!action.original?.trim()||!action.correct)return state
    if(id==='letters'){
      const report=readingReport(readingPassage(practiceLanguage,current.round),effectiveTranscript(action.original,action.edited),practiceLanguage)
      if(!report.meaningful||report.mistakes>readingMaxMistakes)return state
    }else if(!sceneReport(effectiveTranscript(action.original,action.edited),current.round,practiceLanguage).eligible)return state
  }
  if(id==='market'||id==='hive'){
    if(!action.language||!action.word||action.word!==currentHoneyWord(id,current,action.language))return state
    if(id==='market'&&(!action.correct||!action.original?.trim()||!matchesWord(effectiveTranscript(action.original,action.edited),action.word)))return state
  }
  const goal=village.find(chapter=>chapter.id===id)!.rounds
  if(id==='letters'&&current.round>=(state.credited.letters??0)&&worldInventory(state).coins<economy.plotCost)return state
  const round=current.round+1
  const run={...current,round,offset:0,score:current.score+(id==='hive'?(action.correct?2:-1):0),
    seen:action.word&&action.language?[...(current.seen??[]),action.language+':'+action.word]:current.seen,
    missed:!action.correct&&action.word&&action.language?[...(current.missed??[]),{word:action.word,language:action.language}]:current.missed,
    nectar:id==='hive'?(current.nectar??Math.max(0,current.score))+Number(action.correct)*2:current.nectar,
    mistakes:action.correct?current.mistakes:[...current.mistakes,current.round],teacher:action.teacher}
  const credited={...state.credited,[id]:Math.max(round,state.credited[id]??0)}
  if(round<goal)return save(run,credited)
  if(id==='hive'&&round-run.mistakes.length<economy.hiveRequiredRounds)return save({...run,result:'review'},credited)
  if(id==='market')return save({...run,result:'sale'},credited)
  return finish(run,credited)
}
