import { useState } from 'react'
import { Mascot } from '../components/brand/Mascot'
import { repo } from '../lib/repo'

export default function Login() {
  const [mode, setMode] = useState<'in' | 'up' | 'reset'>('in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const [oops, setOops] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setMsg(null)
    setOops(false)
    try {
      if (mode === 'in') await repo.signIn(email.trim(), password)
      else if (mode === 'up') {
        if (password.length < 8) throw new Error('Use at least 8 characters for your password.')
        const r = await repo.signUp(email.trim(), password, name.trim())
        if (r.needsConfirmation) setMsg({ ok: true, text: 'Check your email to confirm your account, then sign in.' })
      } else {
        await repo.resetPassword(email.trim())
        setMsg({ ok: true, text: 'If that email has an account, a password reset link has been sent.' })
      }
    } catch (err) {
      setOops(true)
      setMsg({ ok: false, text: (err as Error).message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col items-center justify-center gap-6 bg-gradient-to-br from-brand-600 to-brand-900 p-10 text-white lg:flex">
        <Mascot reaction={oops ? 'oops' : 'wave'} size={260} say={oops ? 'Oops! Let’s try that again.' : 'Hi! Ako si STENO, your study buddy!'} />
        <div className="text-center">
          <h1 className="text-4xl font-bold">STENO AI</h1>
          <p className="mt-2 text-lg text-brand-100">Learn Smarter. Write Faster. Achieve More.</p>
          <p className="mx-auto mt-4 max-w-md text-sm text-brand-200">Your personal college study companion for BS Office Administration students majoring in Stenography.</p>
        </div>
      </div>
      <div className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="card w-full max-w-md space-y-4 !p-8">
          <div className="flex items-center gap-3 lg:hidden">
            <Mascot reaction="wave" size={90} interactive={false} showBook={false} />
            <div>
              <h1 className="text-2xl font-bold text-brand-900">STENO AI</h1>
              <p className="text-xs text-slate-500">Learn Smarter. Write Faster. Achieve More.</p>
            </div>
          </div>
          <h2 className="text-xl font-bold text-brand-900">{mode === 'in' ? 'Welcome back!' : mode === 'up' ? 'Create your account' : 'Reset password'}</h2>
          {repo.mode === 'demo' && <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-900 ring-1 ring-amber-200"><b>Demo mode:</b> no server is connected. Any email works, data stays in this browser, and the first account can open the Admin dashboard.</p>}
          {mode === 'up' && (
            <div>
              <label className="label" htmlFor="name">Full name</label>
              <input id="name" className="input" required value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
            </div>
          )}
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" className="input" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </div>
          {mode !== 'reset' && (
            <div>
              <label className="label" htmlFor="pw">Password</label>
              <input id="pw" type="password" className="input" required={repo.mode === 'supabase'} minLength={mode === 'up' ? 8 : undefined} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'up' ? 'new-password' : 'current-password'} />
            </div>
          )}
          {msg && <p className={`text-sm ${msg.ok ? 'text-emerald-700' : 'text-rose-700'}`} role="alert">{msg.text}</p>}
          <button className="btn-primary w-full" disabled={busy}>{busy ? 'Please wait…' : mode === 'in' ? 'Sign in' : mode === 'up' ? 'Create account' : 'Send reset link'}</button>
          <div className="flex justify-between text-sm">
            {mode !== 'in' ? <button type="button" className="font-semibold text-brand-700" onClick={() => setMode('in')}>Back to sign in</button> : <button type="button" className="font-semibold text-brand-700" onClick={() => setMode('up')}>Create an account</button>}
            {mode === 'in' && repo.mode === 'supabase' && <button type="button" className="text-slate-500" onClick={() => setMode('reset')}>Forgot password?</button>}
          </div>
        </form>
      </div>
    </div>
  )
}
