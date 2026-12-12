import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Send, Square, Trash2, WifiOff, Sparkles } from 'lucide-react'
import { useStore } from '../app/store'
import { Mascot, StenoMark, type Reaction } from '../components/brand/Mascot'
import { Markdown } from '../components/ui/Markdown'
import { aiStatus, streamChat } from '../lib/ai'
import { repo, uid, type ChatMsg } from '../lib/repo'
import type { Language, TeachingMode } from '../lib/types'

const LANGS: [Language, string][] = [['en', 'English'], ['fil', 'Filipino'], ['taglish', 'Taglish']]
const MODES: [TeachingMode, string, string][] = [
  ['beginner', 'Beginner', 'Simple, step by step'],
  ['college', 'College', 'Complete academic answers'],
  ['exam', 'Exam', 'What is likely tested'],
  ['practice', 'Practice', 'One exercise at a time'],
  ['professor', 'Professor', 'Full lecture style'],
]
const STARTERS = ['Explain the difference between Gregg and Pitman shorthand.', 'Paano gumawa ng minutes of the meeting?', 'Give me a reviewer on the records life cycle.', 'Quiz me on business letter parts.', 'How do I build my dictation speed to 80 wpm?']

export default function Professor() {
  const { profile, refresh } = useStore()
  const loc = useLocation() as { state?: { context?: string; prompt?: string } }
  const [msgs, setMsgs] = useState<ChatMsg[]>([])
  const [input, setInput] = useState('')
  const [lang, setLang] = useState<Language>(profile?.language ?? 'en')
  const [mode, setMode] = useState<TeachingMode>(profile?.mode ?? 'college')
  const [busy, setBusy] = useState(false)
  const [source, setSource] = useState<'ai' | 'offline' | null>(null)
  const [reaction, setReaction] = useState<Reaction>('wave')
  const [context, setContext] = useState<string | undefined>(loc.state?.context)
  const abort = useRef<AbortController | null>(null)
  const end = useRef<HTMLDivElement>(null)
  const sentInitial = useRef(false)

  useEffect(() => {
    repo.listChat().then((m) => {
      setMsgs(m)
      if (loc.state?.prompt && !sentInitial.current) {
        sentInitial.current = true
        send(loc.state.prompt, m)
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [msgs])
  useEffect(() => {
    if (busy) return
    const t = setTimeout(() => setReaction('sleepy'), 90000)
    return () => clearTimeout(t)
  }, [busy, msgs])

  async function send(text: string, base = msgs) {
    const q = text.trim()
    if (!q || busy) return
    const user: ChatMsg = { id: uid(), role: 'user', content: q, createdAt: new Date().toISOString() }
    const bot: ChatMsg = { id: uid(), role: 'assistant', content: '', createdAt: new Date().toISOString() }
    const history = [...base, user]
    setMsgs([...history, bot])
    setInput('')
    setBusy(true)
    setReaction('thinking')
    await repo.addChat(user)
    abort.current = new AbortController()
    let out = ''
    const src = await streamChat(
      { messages: history.slice(-20).map((m) => ({ role: m.role, content: m.content })), language: lang, mode, context, profile: { yearLevel: profile?.yearLevel, semester: profile?.semester, fullName: profile?.fullName } },
      (chunk) => {
        if (!out) setReaction('talking')
        out += chunk
        setMsgs((m) => m.map((x) => (x.id === bot.id ? { ...x, content: out } : x)))
      },
      abort.current.signal,
    )
    setSource(src)
    setBusy(false)
    setReaction(/correct|tama|galing|great job/i.test(out.slice(0, 40)) ? 'celebrate' : /not quite|mali|hindi pa/i.test(out.slice(0, 40)) ? 'oops' : 'happy')
    if (out) await repo.addChat({ ...bot, content: out })
  }

  const status = aiStatus()
  const savePrefs = async (patch: { language?: Language; mode?: TeachingMode }) => {
    await repo.updateProfile(patch)
    refresh()
  }
  return (
    <div className="flex h-[calc(100vh-9rem)] flex-col gap-3 pb-16 lg:h-[calc(100vh-5rem)] lg:pb-0">
      <div className="card flex flex-wrap items-center gap-3 !p-3">
        <StenoMark size={44} reaction={busy ? 'thinking' : 'happy'} />
        <div className="mr-auto">
          <h1 className="font-display text-lg font-bold text-brand-900">STENO – Your Personal AI Professor</h1>
          <p className="flex items-center gap-1 text-xs text-slate-500">{status.available ? <><Sparkles size={12} className="text-brand-600" /> AI professor online</> : <><WifiOff size={12} /> Offline study-notes mode</>}{source === 'offline' && status.available && ' · last answer from study notes'}</p>
        </div>
        <select className="input !w-auto !py-1.5" value={lang} onChange={(e) => { setLang(e.target.value as Language); savePrefs({ language: e.target.value as Language }) }} aria-label="Language">{LANGS.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select className="input !w-auto !py-1.5" value={mode} onChange={(e) => { setMode(e.target.value as TeachingMode); savePrefs({ mode: e.target.value as TeachingMode }) }} aria-label="Teaching mode">{MODES.map(([k, v, d]) => <option key={k} value={k}>{v} mode – {d}</option>)}</select>
        <button className="btn-ghost !px-2.5" title="Clear chat" aria-label="Clear chat" onClick={async () => { if (confirm('Clear the chat history?')) { await repo.clearChat(); setMsgs([]); setContext(undefined); setReaction('wave') } }}><Trash2 size={16} /></button>
      </div>
      {!status.available && <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900 ring-1 ring-amber-200">{status.reason}</p>}
      {context && <p className="flex items-center justify-between gap-2 rounded-xl bg-brand-50 px-3 py-2 text-xs text-brand-900 ring-1 ring-brand-100"><span className="truncate">📖 Lesson context attached: {context.split('\n')[0]}</span><button className="font-semibold" onClick={() => setContext(undefined)}>Remove</button></p>}
      <div className="card flex-1 overflow-y-auto !p-4" aria-live="polite">
        {msgs.length === 0 ? (
          <div className="flex flex-col items-center gap-4 pb-6 pt-14 text-center">
            <Mascot reaction={reaction} size={170} say="Hello! Ano ang gusto mong pag-aralan today?" bubbleSide="top" />
            <div className="flex max-w-2xl flex-wrap justify-center gap-2">{STARTERS.map((s) => <button key={s} className="chip cursor-pointer !py-1.5 hover:bg-brand-100" onClick={() => send(s)}>{s}</button>)}</div>
          </div>
        ) : (
          <div className="space-y-4">
            {msgs.map((m) => (
              <div key={m.id} className={`flex gap-2.5 ${m.role === 'user' ? 'justify-end' : ''}`}>
                {m.role === 'assistant' && <StenoMark size={34} reaction={busy && m === msgs[msgs.length - 1] ? (m.content ? 'talking' : 'thinking') : 'happy'} className="mt-1 shrink-0" />}
                <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${m.role === 'user' ? 'bg-brand-600 text-white' : 'bg-slate-50 ring-1 ring-slate-200'}`}>
                  {m.role === 'user' ? <p className="whitespace-pre-wrap">{m.content}</p> : m.content ? <Markdown text={m.content} /> : <span className="inline-flex gap-1" aria-label="STENO is thinking"><i className="steno-dot inline-block h-2 w-2 rounded-full bg-brand-400" /><i className="steno-dot inline-block h-2 w-2 rounded-full bg-brand-400 [animation-delay:.15s]" /><i className="steno-dot inline-block h-2 w-2 rounded-full bg-brand-400 [animation-delay:.3s]" /></span>}
                </div>
              </div>
            ))}
            <div ref={end} />
          </div>
        )}
      </div>
      <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); send(input) }}>
        <div className="hidden sm:block"><Mascot reaction={reaction} size={64} interactive showBook={false} /></div>
        <textarea className="input min-h-12 flex-1 resize-none" rows={2} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input) } }} placeholder={mode === 'practice' ? 'Type your answer, or "start" for a practice question…' : 'Ask STENO anything about your subjects…'} aria-label="Message" />
        {busy ? <button type="button" className="btn-danger h-12" onClick={() => abort.current?.abort()} aria-label="Stop"><Square size={16} /></button> : <button className="btn-primary h-12" disabled={!input.trim()} aria-label="Send"><Send size={16} /></button>}
      </form>
      <p className="text-center text-[10px] text-slate-400">STENO can make mistakes. Check important facts with your instructor and textbook. Practice questions are not actual exam questions.</p>
    </div>
  )
}
