import { useState } from 'react'
import { Mascot, NotificationIcon, REACTION_LINES, StenoLoader, StenoMark, type Reaction } from '../components/brand/Mascot'

const REACTIONS: Reaction[] = ['wave', 'happy', 'talking', 'thinking', 'celebrate', 'oops', 'wink', 'surprised', 'sleepy', 'idle']

export default function Brand() {
  const [r, setR] = useState<Reaction>('wave')
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-brand-900">STENO Brand Kit</h1>
        <p className="text-slate-600">STENO AI — <em>Learn Smarter. Write Faster. Achieve More.</em> Tap STENO to see a random reaction.</p>
      </header>
      <section className="card grid items-center gap-6 md:grid-cols-[auto_1fr]">
        <div className="flex justify-center px-10 pt-10">
          <Mascot reaction={r} size={220} say={REACTION_LINES[r][0]} />
        </div>
        <div>
          <h2 className="mb-2 font-semibold">Reactions</h2>
          <div className="flex flex-wrap gap-2">
            {REACTIONS.map((x) => (
              <button key={x} className={x === r ? 'btn-primary' : 'btn-ghost'} onClick={() => setR(x)}>
                {x}
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm text-slate-600">STENO reacts throughout the app: waves on the dashboard, thinks while the AI answers, talks while explaining, celebrates correct answers and high scores, says "oops" kindly on mistakes, and dozes when idle.</p>
        </div>
      </section>
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="card flex flex-col items-center gap-2"><StenoMark size={96} variant="app" /><b>1. App icon</b></div>
        <div className="card flex flex-col items-center gap-2"><StenoMark size={96} variant="avatar" reaction="happy" /><b>2. AI assistant avatar</b></div>
        <div className="card flex flex-col items-center gap-2"><StenoLoader size={64} label="Loading…" /><b>3. Loading animation</b></div>
        <div className="card flex flex-col items-center gap-2">
          <div className="flex items-center gap-2 rounded-full bg-white py-1 pl-1 pr-3 ring-1 ring-brand-100"><StenoMark size={40} variant="avatar" reaction="wink" /><div className="text-left text-sm leading-tight"><b>STENO</b><br /><span className="text-xs text-emerald-600">● Online · AI Professor</span></div></div>
          <b>4. Chatbot profile</b>
        </div>
        <div className="card flex flex-col items-center gap-2"><div className="flex gap-3 text-brand-700"><NotificationIcon size={16} /><NotificationIcon size={24} /><span className="rounded-lg bg-brand-600 p-1.5 text-white"><NotificationIcon size={24} /></span></div><b>5. Notification icon</b></div>
      </section>
      <section className="card text-sm text-slate-600">
        <h2 className="mb-2 font-semibold text-slate-800">Visual identity</h2>
        <div className="flex flex-wrap gap-3">
          {[['Brand blue', '#1e5bd6'], ['Sky', '#3b7cf6'], ['Visor navy', '#14234d'], ['Glow cyan', '#5fd4ff'], ['Tassel gold', '#f5b82e'], ['Paper white', '#ffffff']].map(([n, c]) => (
            <div key={n} className="flex items-center gap-2"><span className="h-6 w-6 rounded-md ring-1 ring-slate-200" style={{ background: c }} />{n} <code>{c}</code></div>
          ))}
        </div>
        <p className="mt-3">Typography: Poppins for headings, Inter for body text (system fallbacks offline). Character: a friendly robot professor in a graduation cap, holding a book — approachable, intelligent, professional.</p>
      </section>
    </div>
  )
}
