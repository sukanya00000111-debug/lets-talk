import { ArrowDown, AudioLines, Globe2, Route } from 'lucide-react'
import { Link } from 'react-router-dom'
import { TalkingPip } from '../illustrations/TalkingPip'
import type { Language } from '../content/languages'

export function Welcome({ returning, language='en' }: { returning: boolean;language?:Language }) {
  return <main className="frame welcome">
    <section className="hero">
      <div className="hero-copy">
        <span className="eyebrow"><span/> YOUR VOICE. YOUR PACE.</span>
        <h1>Find your voice.<br/><em>Build your world.</em></h1>
        <p>A communication adventure for teenagers and adults who stutter, feel hesitant while speaking, or want to build everyday speaking confidence. Practise spelling, pronunciation, reading and real-life conversations as you build a village of your own.</p>
        <Link className="button primary" to={returning ? '/home' : '/onboarding'}>{returning ? 'Continue my journey' : 'Start my adventure'}</Link>
        <span className="hero-note">Speak or type. Practise at your own pace.</span>
      </div>
      <div className="hero-art"><TalkingPip language={language}/></div>
    </section>
    <section className="welcome-bottom" aria-label="What you can do">
      <div className="welcome-intro"><ArrowDown size={18}/> THE EXPERIENCE</div>
      <div className="feature-strip">
        <div><span className="icon-tile lavender"><AudioLines/></span><strong>Make it yours</strong><p>Start with what matters to you.</p></div>
        <div><span className="icon-tile lime"><Globe2/></span><strong>Speak your language</strong><p>Explore prompts in five languages.</p></div>
        <div><span className="icon-tile peach"><Route/></span><strong>Find your route</strong><p>Take little steps through playful practice.</p></div>
      </div>
    </section>
  </main>
}
