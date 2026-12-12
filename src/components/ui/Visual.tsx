// On-screen shorthand diagrams. Only well-established strokes are drawn; each figure is labeled
// with its system so Gregg and Pitman are never mixed.
import type { VisualId } from '../../content/steno/lessons'

const INK = '#14234d'
const Cap = ({ children }: { children: string }) => <figcaption className="mt-2 text-xs italic text-slate-500">{children}</figcaption>
const Tag = ({ system }: { system: 'Gregg' | 'Pitman' | 'Gregg vs Pitman' }) => (
  <span className={`chip ${system === 'Pitman' ? '!bg-amber-50 !text-amber-800 !ring-amber-200' : system === 'Gregg' ? '' : '!bg-slate-50 !text-slate-700 !ring-slate-200'}`}>{system}</span>
)

export function Visual({ id }: { id: VisualId }) {
  const box = 'card my-4 !p-4'
  switch (id) {
    case 'pitman-straight':
      return (
        <figure className={box}>
          <Tag system="Pitman" />
          <svg viewBox="0 0 360 90" className="mt-2 w-full max-w-lg" role="img" aria-label="Pitman straight strokes P B T D CH J K G">
            {([['P', 'B', 10, 30], ['T', 'D', 0, 32], ['CH', 'J', -12, 30], ['K', 'G', 32, 0]] as [string, string, number, number][]).map(([a, b, dx, dy], i) =>
              [0, 1].map((k) => {
                const x = 20 + i * 88 + k * 36 + (dx < 0 ? 12 : 0)
                const y = dy ? 12 : 28
                return (
                  <g key={`${i}${k}`}>
                    <line x1={x} y1={y} x2={x + dx} y2={y + (dy || 0)} stroke={INK} strokeWidth={k ? 4.5 : 1.3} strokeLinecap="round" />
                    <text x={20 + i * 88 + k * 36 + 6} y={64} fontSize={12} textAnchor="middle" fill="#334155">{k ? b : a}</text>
                  </g>
                )
              }),
            )}
            <text x={0} y={84} fontSize={10} fill="#64748b">light = voiceless · heavy = voiced</text>
          </svg>
          <Cap>Pitman straight strokes. P/B, T/D and CH/J are downstrokes; K/G are written left to right. Thickness distinguishes each pair.</Cap>
        </figure>
      )
    case 'pitman-vowels':
      return (
        <figure className={box}>
          <Tag system="Pitman" />
          <svg viewBox="0 0 320 110" className="mt-2 w-full max-w-md" role="img" aria-label="Pitman vowel places beside a T stroke">
            <line x1={60} y1={10} x2={60} y2={100} stroke={INK} strokeWidth={1.5} />
            {[12, 55, 98].map((yy, i) => (
              <g key={i}>
                <circle cx={72} cy={yy} r={3.2} fill={INK} />
                <text x={90} y={yy + 4} fontSize={12} fill="#334155">{['1st place (beginning)', '2nd place (middle)', '3rd place (end)'][i]}</text>
              </g>
            ))}
          </svg>
          <ul className="mt-2 grid gap-1 text-xs text-slate-600 sm:grid-cols-2">
            <li><b>Heavy dots:</b> AH (1st), AY (2nd), EE (3rd)</li>
            <li><b>Heavy dashes:</b> AW (1st), OH (2nd), OO "food" (3rd)</li>
            <li><b>Light dots:</b> A "pat" (1st), E "pet" (2nd), I "pit" (3rd)</li>
            <li><b>Light dashes:</b> O "pot" (1st), U "putt" (2nd), OO "put" (3rd)</li>
          </ul>
          <Cap>Pitman vowels are detached signs written beside the stroke. Long vowels are heavy; short vowels are light.</Cap>
        </figure>
      )
    case 'pitman-position':
      return (
        <figure className={box}>
          <Tag system="Pitman" />
          <svg viewBox="0 0 360 80" className="mt-2 w-full max-w-lg" role="img" aria-label="Pitman position writing">
            <line x1={0} y1={45} x2={360} y2={45} stroke="#cbd5e1" />
            <line x1={60} y1={8} x2={60} y2={38} stroke={INK} strokeWidth={2} />
            <line x1={180} y1={15} x2={180} y2={45} stroke={INK} strokeWidth={2} />
            <line x1={300} y1={30} x2={300} y2={60} stroke={INK} strokeWidth={2} />
            {['1st: above', '2nd: on', '3rd: through'].map((t, i) => (
              <text key={t} x={60 + i * 120} y={76} fontSize={11} textAnchor="middle" fill="#334155">{t}</text>
            ))}
          </svg>
          <Cap>Pitman position writing for a downstroke: the first vowel sound decides the position.</Cap>
        </figure>
      )
    case 'gregg-straight':
      return (
        <figure className={box}>
          <Tag system="Gregg" />
          <svg viewBox="0 0 360 70" className="mt-2 w-full max-w-lg" role="img" aria-label="Gregg N M T D strokes">
            <line x1={15} y1={35} x2={35} y2={35} stroke={INK} strokeWidth={2} strokeLinecap="round" />
            <line x1={85} y1={35} x2={140} y2={35} stroke={INK} strokeWidth={2} strokeLinecap="round" />
            <line x1={190} y1={35} x2={204} y2={24} stroke={INK} strokeWidth={2} strokeLinecap="round" />
            <line x1={270} y1={35} x2={302} y2={10} stroke={INK} strokeWidth={2} strokeLinecap="round" />
            {[['N (short)', 25], ['M (long)', 112], ['T (short, up)', 197], ['D (long, up)', 286]].map(([t, x]) => (
              <text key={t} x={x} y={60} fontSize={11} textAnchor="middle" fill="#334155">{t}</text>
            ))}
          </svg>
          <Cap>Gregg straight strokes use uniform light lines; length (not thickness) distinguishes related sounds.</Cap>
        </figure>
      )
    case 'gregg-circles':
      return (
        <figure className={box}>
          <Tag system="Gregg" />
          <svg viewBox="0 0 260 70" className="mt-2 w-full max-w-sm" role="img" aria-label="Gregg A and E circles">
            <circle cx={50} cy={28} r={14} fill="none" stroke={INK} strokeWidth={2} />
            <circle cx={170} cy={34} r={6} fill="none" stroke={INK} strokeWidth={2} />
            <text x={50} y={62} fontSize={11} textAnchor="middle" fill="#334155">A = large circle</text>
            <text x={170} y={62} fontSize={11} textAnchor="middle" fill="#334155">E = small circle</text>
          </svg>
          <Cap>Gregg vowel circles are joined to strokes in the order the sounds are heard.</Cap>
        </figure>
      )
    case 'gregg-vs-pitman':
      return (
        <figure className={`${box} overflow-x-auto`}>
          <Tag system="Gregg vs Pitman" />
          <table className="mt-2 w-full min-w-[460px] text-sm">
            <thead>
              <tr className="text-left text-xs uppercase text-slate-500"><th className="py-1">Feature</th><th>Gregg</th><th>Pitman</th></tr>
            </thead>
            <tbody>
              {[
                ['Inventor / year', 'John Robert Gregg, 1888', 'Isaac Pitman, 1837'],
                ['Basis', 'Cursive, ellipse-based', 'Geometric (circle and line)'],
                ['Thick/thin strokes', 'No shading', 'Light vs heavy distinguishes pairs'],
                ['Vowels', 'Joined circles and hooks, in order', 'Detached dots and dashes, 3 places'],
                ['Position on line', 'Not used', 'Above / on / through the line'],
                ['Abbreviated words', 'Brief forms', 'Short forms (grammalogues)'],
              ].map((r) => (
                <tr key={r[0]} className="border-t border-slate-100"><td className="py-1.5 font-medium">{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td></tr>
              ))}
            </tbody>
          </table>
        </figure>
      )
    case 'timeline':
      return (
        <figure className={box}>
          <ol className="relative grid gap-3 border-l-2 border-brand-200 pl-4 text-sm sm:grid-cols-3 sm:border-l-0 sm:pl-0">
            {['c. 63 BC – Tironian notes (Rome)', '1588 – Bright: Characterie', '1837 – Pitman', '1888 – Gregg', 'Early 1900s – stenotype machines', 'Today – CAT & realtime'].map((e) => (
              <li key={e} className="rounded-lg bg-brand-50 px-3 py-2 font-medium text-brand-900">{e}</li>
            ))}
          </ol>
          <Cap>A short timeline of shorthand.</Cap>
        </figure>
      )
    case 'minutes-layout':
    case 'tsn-layout':
    case 'proof-marks': {
      const data = {
        'minutes-layout': ['Minutes layout', ['Heading: organization, type of meeting, date, time, venue', 'Attendance: present, absent, guests; quorum', 'Call to order; approval of agenda and previous minutes', 'Business: reports, old business, new business, motions (mover, seconder, result)', 'Adjournment time; signatures of secretary and presiding officer']],
        'tsn-layout': ['Transcript (TSN) layout', ['Caption: court, branch, case title and number', 'Date and nature of hearing; appearances of counsel', 'Speaker IDs in capitals: COURT:, ATTY. SANTOS:', 'Q: and A: during witness examination', 'Parentheticals for non-verbal events', 'Certification by the stenographer']],
        'proof-marks': ["Common proofreader's marks", ['^ (caret) – insert', 'Line through word with loop – delete', 'Three short lines under a letter – capitalize', 'Slash through capital letter – lowercase', 'Curved swap line – transpose', '¶ – start a new paragraph', '# – insert space', 'stet – let it stand']],
      }[id] as [string, string[]]
      return (
        <figure className={`${box} border-l-4 border-brand-400`}>
          <p className="font-display font-semibold text-brand-900">{data[0]}</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{data[1].map((d) => <li key={d}>{d}</li>)}</ul>
        </figure>
      )
    }
  }
}
