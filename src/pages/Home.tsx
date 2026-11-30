import { Award, Check, Flame, GitBranch, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ActivityIcon,IconTile,Progress } from '../components/UI'
import { Face } from '../illustrations/Caricature'
import { AdventureArt } from '../illustrations/AdventureArt'
import { activities } from '../content/activities'
import { QuickCards } from './QuickGame'
import { quickGames, type QuickResult } from '../content/quickGames'
import { village } from '../content/adventure'
import { languages } from '../content/languages'
import { streak,type Profile,type Session } from '../state/model'
import { practiceSummary } from '../state/progress'
import { nextChapter,worldInventory,type Adventure } from '../state/adventure'
import { chapterMilestones } from '../state/recommend'

function BadgeList({history,adventure,expanded=false}:{history:Session[];adventure:Adventure;expanded?:boolean}) {
  const badges=[
    ['First Steps','Complete your first practice.',history.length>0,'letters'],
    ['Explorer','Try three practice formats.',practiceSummary(history).types>=3,'build'],
    ['Trailblazer','Complete a guided route or fill your first honey jar.',history.some(item=>item.branchFrom)||adventure.completed.includes('hive'),'hive'],
    ['Summit','Reach all five original practice milestones.',chapterMilestones(history.filter(item=>!item.chapter)).every(Boolean),'harvest'],
    ['First Village','Finish all six narrative chapters.',adventure.completed.length===6,'market'],
  ] as const
  const entries=expanded?[...badges,...village.map(chapter=>[chapter.title,chapter.reward,adventure.completed.includes(chapter.id),chapter.id] as const)]:badges
  return <ul className={`badge-list illustrated-badges ${expanded?'is-expanded':''}`}>{entries.map(([name,detail,earned,icon])=><li key={name} className={earned?'earned':'locked'}>
    <div className={`badge-art tone-${icon}`}><AdventureArt kind={icon}/></div><strong>{name}</strong><small>{earned?'Earned':'Locked'}</small>{expanded&&<p>{detail}</p>}
  </li>)}</ul>
}
function HistoryList({history,limit}:{history:Session[];limit?:number}) {
  return <ul className="history-list">{history.slice().reverse().slice(0,limit).map((item,index)=><li key={item.id??index}>
    <IconTile className="success-icon"><Check size={17}/></IconTile><div><strong>{village.find(chapter=>chapter.id===item.chapter)?.title??activities[item.activity].world}</strong>
    <p><time dateTime={item.date}>{new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(item.date+'T00:00:00Z'))}</time> · {languages[item.language].name} · Completed{item.duration!==undefined&&` · ${Math.floor(item.duration/60)}m ${item.duration%60}s`}</p>
    {(item.feedback!=='skipped'||item.reflection)&&<p>{item.feedback!=='skipped'&&`Felt ${item.feedback}`}{item.reflection&&` ${item.reflection}`}</p>}</div>
  </li>)}</ul>
}
function EmptyHistory(){return <div className="empty-state"><Face expression="encouraging"/><p>Your first session will appear here.</p></div>}
export function Home({profile,history,adventure,quickHistory=[],view}:{profile:Profile;history:Session[];adventure:Adventure;quickHistory?:QuickResult[];view?:'history'|'achievements'}) {
  const chapter=nextChapter(adventure)
  const current=chapter?adventure.runs[chapter.id]:undefined
  const wallet=worldInventory(adventure)
  const summary=practiceSummary(history)
  if(view) {
    const guided=history.filter(item=>item.branchFrom&&item.guideFor)
    return <main className="page wide-progress"><header className="page-heading"><h1>{view==='history'?'Practice history':'Achievements'}</h1></header>
      {view==='achievements'?<BadgeList history={history} adventure={adventure} expanded/>:history.length?<HistoryList history={history}/>:!quickHistory.length&&<EmptyHistory/>}
      {view==='history'&&quickHistory.length>0&&<section className="panel"><h2>Quick Practice scores</h2><ul className="history-list">{quickHistory.slice().reverse().map(entry=><li key={entry.id}><strong>{quickGames.find(game=>game.id===entry.game)?.title}</strong> · {entry.score} points · {entry.xp} XP · {entry.mode} · {languages[entry.language].name}</li>)}</ul></section>}
      {view==='history'&&guided.length>0&&<details className="panel guided-history"><summary><span><GitBranch size={18}/> Guided route history</span></summary>
        <ul className="history-list">{guided.slice().reverse().map((item,index)=><li key={item.id??index}><IconTile><ActivityIcon id={item.activity}/></IconTile><div>
          <strong>{activities[item.guideFor!].title} → {activities[item.activity].title}</strong><p>{item.routeReason}</p><small><time dateTime={item.date}>{item.date}</time></small></div></li>)}</ul>
      </details>}
    </main>
  }
  return <main className="page dashboard">
    <header className="dashboard-top"><div className="dashboard-greeting"><Face/><div className="page-heading">
      <h1>{profile.name?`Hi, ${profile.name}.`:'Welcome.'}</h1><p>Build your world at your own pace.</p>
    </div></div><div className="dashboard-tallies"><span className="tag"><Flame/> {streak(history)}-day streak</span><span className="tag"><Star/> {summary.xp+wallet.xp+quickHistory.reduce((total,entry)=>total+entry.xp,0)} XP</span></div></header>
    <section className="panel recommendation mission-feature">{chapter&&<AdventureArt kind={chapter.id}/>}<div>
      <span className="eyebrow">Today’s mission</span><h2>{chapter?.title??'The First Village is complete'}</h2>
      <p>{chapter?.description??'Visit your village to see what your practice built.'}</p>
      {chapter&&<small>{current?`${chapter.id==='debate'?`${current.round} exchanges`:chapter.id==='harvest'?`${current.harvested?.length??current.round} collected`:`${current.round} of ${chapter.rounds} rounds`} · ${current.result==='sale'?'Market sale ready':current.result==='review'?'Review available':'Progress saved'}`:'Your next chapter in The First Village'}</small>}
      {chapter&&current&&<Progress max={chapter.id==='debate'?300:chapter.rounds} value={chapter.id==='debate'?300-current.remaining:current.round} aria-label="Mission progress"/>}
    </div><Link className="button primary" to={chapter?`/chapter/${chapter.id}`:'/journey'}>{chapter?(current?'Continue mission':'Start mission'):'Visit your village'}</Link></section>
    <section id="quick-practice"><div className="section-heading"><h2>Quick practice</h2></div><p className="quick-context">Choose any format. These sessions earn practice XP independently of the village story.</p>
      <QuickCards history={quickHistory} language={profile.languages[0]??'en'}/></section>
    <section><div className="section-heading"><h2><Award size={20}/> Achievements</h2><Link className="text-button" to="/achievements">View all badges</Link></div><BadgeList history={history} adventure={adventure}/></section>
    <section><div className="section-heading"><h2>Recent practice</h2><Link className="text-button" to="/history">View history</Link></div>{history.length?<HistoryList history={history} limit={3}/>:<EmptyHistory/>}</section>
  </main>
}
