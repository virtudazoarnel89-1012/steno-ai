// STENO — the STENO AI mascot: a friendly robot professor with a graduation cap, glowing visor face,
// headphone ears, antenna, a book in one hand and a waving hand. Fully vector + CSS animated,
// so it can react live (happy, talking, thinking, celebrate, oops, wink, surprised, sleepy, wave).
import { useEffect, useId, useState, type CSSProperties } from 'react'

export type Reaction = 'idle' | 'wave' | 'happy' | 'talking' | 'thinking' | 'celebrate' | 'oops' | 'wink' | 'surprised' | 'sleepy'

const CYAN = '#5fd4ff'
const NAVY = '#14234d'
const NAVY2 = '#1d3a7a'
const BLUE = '#3b8cff'

/** Visor face (eyes + mouth) for a reaction. Coordinates are in the mascot's 220×260 space. */
function Face({ r, glow }: { r: Reaction; glow: string }) {
  const s = { stroke: CYAN, strokeWidth: 5, strokeLinecap: 'round' as const, fill: 'none' }
  const eyesOpen = (
    <g className="steno-blink">
      <rect x="77" y="90" width="12" height="18" rx="6" fill={CYAN} />
      <rect x="121" y="90" width="12" height="18" rx="6" fill={CYAN} />
    </g>
  )
  const smile = <path d="M95 117 Q105 125 115 117" {...s} strokeWidth={4} />
  let face
  switch (r) {
    case 'happy':
    case 'wave':
      face = (
        <>
          <path d="M75 104 Q83 91 91 104" {...s} />
          <path d="M119 104 Q127 91 135 104" {...s} />
          {smile}
        </>
      )
      break
    case 'celebrate':
      face = (
        <>
          <path d="M76 93 L89 100 L76 107" {...s} strokeWidth={4.5} strokeLinejoin="round" />
          <path d="M134 93 L121 100 L134 107" {...s} strokeWidth={4.5} strokeLinejoin="round" />
          <path d="M94 113 Q105 129 116 113 Z" fill={CYAN} />
        </>
      )
      break
    case 'talking':
      face = (
        <>
          {eyesOpen}
          <ellipse className="steno-talk" cx="105" cy="119" rx="7" ry="4" fill={CYAN} />
        </>
      )
      break
    case 'thinking':
      face = (
        <>
          <rect x="83" y="88" width="11" height="15" rx="5.5" fill={CYAN} />
          <rect x="125" y="88" width="11" height="15" rx="5.5" fill={CYAN} />
          <path d="M98 119 L113 117" {...s} strokeWidth={4} />
        </>
      )
      break
    case 'oops':
      face = (
        <>
          <path d="M75 92 L89 88" {...s} strokeWidth={3.5} />
          <path d="M135 92 L121 88" {...s} strokeWidth={3.5} />
          <circle cx="83" cy="102" r="5.5" fill={CYAN} />
          <circle cx="127" cy="102" r="5.5" fill={CYAN} />
          <path d="M96 120 Q100 116 105 120 Q110 124 114 120" {...s} strokeWidth={3.5} />
        </>
      )
      break
    case 'wink':
      face = (
        <>
          <path d="M75 104 Q83 91 91 104" {...s} />
          <rect x="121" y="90" width="12" height="18" rx="6" fill={CYAN} />
          <path d="M94 116 Q105 127 116 116" {...s} strokeWidth={4} />
        </>
      )
      break
    case 'surprised':
      face = (
        <>
          <circle cx="83" cy="99" r="7.5" {...s} strokeWidth={4} />
          <circle cx="127" cy="99" r="7.5" {...s} strokeWidth={4} />
          <circle cx="105" cy="120" r="4.5" {...s} strokeWidth={3.5} />
        </>
      )
      break
    case 'sleepy':
      face = (
        <>
          <path d="M76 101 L90 101" {...s} />
          <path d="M120 101 L134 101" {...s} />
          <path d="M100 119 Q105 122 110 119" {...s} strokeWidth={3.5} />
        </>
      )
      break
    default:
      face = (
        <>
          {eyesOpen}
          {smile}
        </>
      )
  }
  return <g filter={`url(#${glow})`}>{face}</g>
}

/** Head with cap, ears, antenna and visor. Shared by the mascot and every icon. */
export function StenoHead({ reaction = 'happy', ids }: { reaction?: Reaction; ids: { head: string; visor: string; glow: string; orb: string } }) {
  return (
    <g>
      {/* antenna */}
      <path d="M142 60 L152 30" stroke={NAVY} strokeWidth="3.5" strokeLinecap="round" />
      <circle className="steno-orb" cx="153" cy="27" r="7" fill={CYAN} filter={`url(#${ids.orb})`} />
      <circle cx="151" cy="25" r="2.2" fill="#fff" opacity=".9" />
      {/* ears / headphones */}
      <circle cx="46" cy="104" r="16" fill={NAVY} />
      <circle cx="46" cy="104" r="9" fill="none" stroke={CYAN} strokeWidth="3" />
      <circle cx="164" cy="104" r="16" fill={NAVY} />
      <circle cx="164" cy="104" r="9" fill="none" stroke={CYAN} strokeWidth="3" />
      {/* head shell */}
      <rect x="47" y="56" width="116" height="96" rx="44" fill={`url(#${ids.head})`} stroke="#cfdcf3" strokeWidth="1.5" />
      <path d="M70 66 Q105 56 140 66" stroke="#bfe6ff" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".8" />
      {/* visor */}
      <rect x="58" y="70" width="94" height="66" rx="28" fill={`url(#${ids.visor})`} />
      <ellipse cx="136" cy="78" rx="9" ry="4" fill="#8fb0ff" opacity=".45" transform="rotate(-12 136 78)" />
      <Face r={reaction} glow={ids.glow} />
      {/* graduation cap */}
      <path d="M68 58 Q105 40 146 56 L146 64 Q105 52 68 66 Z" fill={NAVY} />
      <path d="M44 46 L108 18 L176 40 L112 70 Z" fill={NAVY2} />
      <path d="M44 46 L112 70 L176 40 L176 43 L112 74 L44 49 Z" fill={NAVY} />
      <circle cx="110" cy="44" r="3.2" fill="#f5b82e" />
      <g className="steno-tassel">
        <path d="M110 44 Q80 44 60 50" stroke="#f5b82e" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M60 50 L60 66" stroke="#f5b82e" strokeWidth="2.5" />
        <path d="M55 66 L65 66 L67 84 Q60 88 53 84 Z" fill="#f5b82e" />
        <path d="M58 70 L58 84 M62 70 L62 84" stroke="#d99a12" strokeWidth="1" />
      </g>
    </g>
  )
}

function useIds() {
  const b = useId().replace(/[^a-zA-Z0-9]/g, '')
  return { head: `h${b}`, visor: `v${b}`, glow: `g${b}`, orb: `o${b}`, body: `b${b}` }
}

export function Defs({ ids }: { ids: ReturnType<typeof useIds> }) {
  return (
    <defs>
      <linearGradient id={ids.head} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="1" stopColor="#e3ecfb" />
      </linearGradient>
      <linearGradient id={ids.body} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="1" stopColor="#dfe9fa" />
      </linearGradient>
      <linearGradient id={ids.visor} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1b2c5e" />
        <stop offset="1" stopColor="#0a1430" />
      </linearGradient>
      <filter id={ids.glow} x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="1.6" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id={ids.orb} x="-100%" y="-100%" width="300%" height="300%">
        <feGaussianBlur stdDeviation="3" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  )
}

const ARM_ANGLE: Record<Reaction, number> = { idle: 155, wave: 48, happy: 52, talking: 65, thinking: 2, celebrate: 28, oops: 130, wink: 52, surprised: 30, sleepy: 165 }

export const REACTION_LINES: Record<Reaction, string[]> = {
  idle: ['Ready when you are!'],
  wave: ['Hi! I\'m STENO, your AI professor. 👋', 'Kumusta! Ready to study?', 'Hello, future stenographer!'],
  happy: ['You\'re doing great!', 'Galing! Keep it up!', 'Learning looks good on you!'],
  talking: ['Let me explain…'],
  thinking: ['Hmm, let me think…', 'Thinking…'],
  celebrate: ['Correct! 🎉', 'Ang galing mo!', 'Perfect! You nailed it!', 'Wow, new record!'],
  oops: ['Oops! Almost — let\'s review it.', 'Okay lang! Mistakes help us learn.', 'Let\'s try that again together.'],
  wink: ['Psst… daily practice is the secret. 😉', 'Brief forms first, speed later!'],
  surprised: ['Whoa, that was fast!', 'Ooh, interesting question!'],
  sleepy: ['Zzz… tap me to study!', 'Time for a quick review?'],
}

export interface MascotProps {
  reaction?: Reaction
  size?: number
  say?: string | null
  /** Tap STENO for a random cute reaction. */
  interactive?: boolean
  className?: string
  showBook?: boolean
  style?: CSSProperties
  bubbleSide?: 'right' | 'top'
}

const TAP: Reaction[] = ['happy', 'celebrate', 'wink', 'surprised', 'wave']

export function Mascot({ reaction = 'wave', size = 180, say, interactive = true, className = '', showBook = true, style, bubbleSide = 'right' }: MascotProps) {
  const ids = useIds()
  const [tapped, setTapped] = useState<{ r: Reaction; line: string } | null>(null)
  useEffect(() => {
    if (!tapped) return
    const t = setTimeout(() => setTapped(null), 2400)
    return () => clearTimeout(t)
  }, [tapped])
  const r = tapped?.r ?? reaction
  const line = tapped?.line ?? say
  const onTap = () => {
    if (!interactive) return
    const next = TAP[Math.floor(Math.random() * TAP.length)]
    const lines = REACTION_LINES[next]
    setTapped({ r: next, line: lines[Math.floor(Math.random() * lines.length)] })
  }
  const arm = ARM_ANGLE[r]
  return (
    <div className={`steno-mascot relative inline-flex select-none ${className}`} style={{ width: size, ...style }} data-reaction={r}>
      <svg
        viewBox="0 0 220 260"
        width={size}
        height={(size * 260) / 220}
        role="img"
        aria-label={`STENO the AI professor, ${r}`}
        onClick={onTap}
        className={`${interactive ? 'cursor-pointer' : ''} overflow-visible steno-r-${r}`}
      >
        <Defs ids={ids} />
        <ellipse className="steno-shadow" cx="108" cy="252" rx="52" ry="6" fill="#1d3a7a" opacity=".15" />
        <g className="steno-body">
          {/* legs + shoes */}
          <rect x="82" y="210" width="20" height="28" rx="9" fill={`url(#${ids.body})`} stroke="#cfdcf3" />
          <rect x="114" y="210" width="20" height="28" rx="9" fill={`url(#${ids.body})`} stroke="#cfdcf3" />
          <rect x="74" y="232" width="32" height="14" rx="7" fill={NAVY} />
          <rect x="110" y="232" width="32" height="14" rx="7" fill={NAVY} />
          <rect x="80" y="238" width="14" height="4" rx="2" fill={CYAN} />
          <rect x="122" y="238" width="14" height="4" rx="2" fill={CYAN} />
          {/* neck + torso */}
          <rect x="93" y="146" width="26" height="12" rx="4" fill={NAVY} />
          <rect x="99" y="150" width="14" height="3" rx="1.5" fill={CYAN} opacity=".8" />
          <rect x="68" y="154" width="78" height="62" rx="26" fill={`url(#${ids.body})`} stroke="#cfdcf3" />
          <circle cx="107" cy="184" r="16" fill={NAVY} />
          <path d="M96 182 L107 176 L118 182 L107 188 Z" fill="#eaf3ff" />
          <path d="M100 185 L100 190 Q107 194 114 190 L114 185 L107 189 Z" fill="#eaf3ff" />
          <path d="M116 182 L116 189" stroke="#eaf3ff" strokeWidth="1.3" />
          {/* left arm with book */}
          <g className="steno-book-arm">
            <ellipse cx="66" cy="176" rx="12" ry="19" fill={`url(#${ids.body})`} stroke="#cfdcf3" />
            {showBook && (
              <g transform="rotate(-10 60 186)">
                <rect x="44" y="166" width="30" height="40" rx="3" fill={NAVY2} />
                <rect x="70" y="168" width="6" height="36" rx="1.5" fill="#f3ead2" />
                <rect x="48" y="172" width="20" height="3" rx="1.5" fill="#6aa4ff" opacity=".7" />
              </g>
            )}
            <circle cx="64" cy="197" r="8.5" fill="#fff" stroke="#cfdcf3" />
            <rect x="57" y="186" width="15" height="4" rx="2" fill={NAVY} />
          </g>
          {/* head */}
          <g className="steno-head">
            <StenoHead reaction={r} ids={ids} />
          </g>
          {/* right arm (animated) — drawn after the head so the waving hand stays in front */}
          <g transform="translate(144 166)">
            <g className="steno-arm" style={{ ['--arm' as string]: `${arm}deg` }}>
              <rect x="-9" y="-52" width="18" height="56" rx="9" fill={`url(#${ids.body})`} stroke="#cfdcf3" />
              <rect x="-9.5" y="-47" width="19" height="5" rx="2.5" fill={NAVY} />
              <rect x="-3" y="-34" width="6" height="14" rx="3" fill={CYAN} opacity=".7" />
              <circle cx="0" cy="-60" r="12.5" fill="#fff" stroke="#cfdcf3" />
              <path d="M-8 -68 L-8 -75 M-2.5 -71 L-2.5 -79 M3 -71 L3 -78 M8.5 -66 L8.5 -72" stroke={NAVY} strokeWidth="3.2" strokeLinecap="round" />
            </g>
          </g>
        </g>
        {/* reaction extras */}
        {r === 'thinking' && (
          <g>
            <circle cx="176" cy="58" r="4" fill="#cfe0fb" />
            <circle cx="186" cy="44" r="6" fill="#cfe0fb" />
            <rect x="178" y="6" width="40" height="28" rx="14" fill="#fff" stroke="#cfe0fb" />
            <circle className="steno-dot d1" cx="189" cy="20" r="3.5" fill={BLUE} />
            <circle className="steno-dot d2" cx="198" cy="20" r="3.5" fill={BLUE} />
            <circle className="steno-dot d3" cx="207" cy="20" r="3.5" fill={BLUE} />
          </g>
        )}
        {r === 'oops' && <path className="steno-sweat" d="M168 72 Q174 82 168 88 Q162 82 168 72 Z" fill="#8fd0ff" />}
        {r === 'sleepy' && (
          <g fill={NAVY2} fontFamily="system-ui" fontWeight="700">
            <text className="steno-z z1" x="168" y="40" fontSize="16">z</text>
            <text className="steno-z z2" x="182" y="24" fontSize="12">z</text>
          </g>
        )}
        {r === 'celebrate' && (
          <g className="steno-confetti">
            {[['#f5b82e', 20, 40], ['#3b8cff', 196, 70], ['#ff6b9a', 30, 120], ['#5fd4ff', 190, 140], ['#22c55e', 10, 80], ['#f5b82e', 205, 100]].map(([c, x, y], i) => (
              <rect key={i} className={`c${i}`} x={x as number} y={y as number} width="7" height="11" rx="2" fill={c as string} />
            ))}
          </g>
        )}
      </svg>
      {line && (
        <div
          role="status"
          className={`steno-bubble absolute z-10 rounded-2xl bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-lg ring-1 ring-blue-100 ${bubbleSide === 'right' ? 'left-[78%] top-[2%] w-max max-w-[220px]' : 'bottom-[100%] left-1/2 -translate-x-1/2 w-max max-w-[240px]'}`}
        >
          {line}
        </div>
      )}
    </div>
  )
}

/** Head-only mark used for icons (app icon, avatar, chatbot profile, notification). */
export function StenoMark({ size = 40, reaction = 'happy', variant = 'avatar', className = '' }: { size?: number; reaction?: Reaction; variant?: 'avatar' | 'app' | 'plain'; className?: string }) {
  const ids = useIds()
  return (
    <svg viewBox="30 8 152 152" width={size} height={size} className={className} role="img" aria-label="STENO">
      <Defs ids={ids} />
      {variant === 'app' && (
        <>
          <defs>
            <linearGradient id={`${ids.head}bg`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#4f9bff" />
              <stop offset="1" stopColor="#1e5bd6" />
            </linearGradient>
          </defs>
          <rect x="30" y="8" width="152" height="152" rx="36" fill={`url(#${ids.head}bg)`} />
        </>
      )}
      {variant === 'avatar' && <circle cx="106" cy="84" r="76" fill="#e6f0ff" />}
      <g transform={variant === 'plain' ? undefined : 'translate(106 92) scale(.86) translate(-106 -92)'}>
        <StenoHead reaction={reaction} ids={ids} />
      </g>
    </svg>
  )
}

/** Loading animation concept: STENO's head bobbing while three dots pulse. */
export function StenoLoader({ label = 'STENO is thinking…', size = 64 }: { label?: string; size?: number }) {
  return (
    <div className="flex flex-col items-center gap-2 py-6" role="status" aria-live="polite">
      <div className="steno-loader-head">
        <StenoMark size={size} reaction="thinking" variant="avatar" />
      </div>
      <div className="flex gap-1.5">
        <span className="steno-dot d1 inline-block h-2 w-2 rounded-full bg-brand-500" />
        <span className="steno-dot d2 inline-block h-2 w-2 rounded-full bg-brand-500" />
        <span className="steno-dot d3 inline-block h-2 w-2 rounded-full bg-brand-500" />
      </div>
      <span className="text-sm text-slate-500">{label}</span>
    </div>
  )
}

/** Small monochrome notification icon (works at 16–24px and in a single color). */
export function NotificationIcon({ size = 20, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" aria-hidden="true">
      <path d="M3 7.2 12 3l9 4.2-9 4.2z" fill={color} />
      <rect x="4.5" y="9.5" width="15" height="11" rx="5" stroke={color} strokeWidth="1.8" />
      <rect x="7" y="12" width="10" height="6" rx="3" fill={color} />
      <path d="M17.5 3.8V8" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}
