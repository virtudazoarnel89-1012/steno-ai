import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { BookOpen, Bot, CalendarCheck, ClipboardCheck, GraduationCap, LayoutDashboard, Library, LogOut, Menu, PenLine, Settings, Shield, Sparkles, X, Keyboard } from 'lucide-react'
import { StenoMark } from '../components/brand/Mascot'
import { useStore } from './store'
import { repo } from '../lib/repo'

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/curriculum', label: 'Curriculum', icon: GraduationCap },
  { to: '/steno', label: 'Steno Center', icon: PenLine },
  { to: '/lab', label: 'Practice Lab', icon: Keyboard },
  { to: '/exams', label: 'Exams', icon: ClipboardCheck },
  { to: '/library', label: 'Library', icon: Library },
  { to: '/professor', label: 'STENO Professor', icon: Bot },
  { to: '/planner', label: 'Study Planner', icon: CalendarCheck },
]

export function Layout() {
  const { profile } = useStore()
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  useEffect(() => {
    setOpen(false)
  }, [loc.pathname])
  const items = [...NAV, ...(profile?.role === 'admin' ? [{ to: '/admin', label: 'Admin', icon: Shield }] : []), { to: '/settings', label: 'Settings', icon: Settings }, { to: '/brand', label: 'Meet STENO', icon: Sparkles }]
  const nav = (
    <nav className="flex flex-col gap-1">
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-600 hover:bg-brand-50 hover:text-brand-800'}`}>
          <Icon size={18} /> {label}
        </NavLink>
      ))}
    </nav>
  )
  const brand = (
    <div className="flex items-center gap-2.5">
      <StenoMark size={40} variant="app" />
      <div>
        <p className="font-display text-lg font-bold leading-none text-brand-900">STENO AI</p>
        <p className="text-[10px] font-medium text-slate-500">Learn Smarter. Write Faster.</p>
      </div>
    </div>
  )
  return (
    <div className="min-h-screen lg:flex">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-6 border-r border-slate-200 bg-white p-4 lg:flex">
        {brand}
        <div className="flex-1 overflow-y-auto">{nav}</div>
        <UserBox />
      </aside>
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-2.5 backdrop-blur lg:hidden">
        {brand}
        <button className="btn-ghost !px-2.5" onClick={() => setOpen(true)} aria-label="Open menu">
          <Menu size={20} />
        </button>
      </header>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal>
          <div className="absolute inset-0 bg-brand-900/40" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-72 flex-col gap-6 overflow-y-auto bg-white p-4 shadow-xl">
            <div className="flex items-center justify-between">
              {brand}
              <button className="btn-ghost !px-2" onClick={() => setOpen(false)} aria-label="Close menu"><X size={18} /></button>
            </div>
            {nav}
            <UserBox />
          </div>
        </div>
      )}
      <main className="min-w-0 flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
        {repo.mode === 'demo' && (
          <div className="mb-4 rounded-xl bg-amber-50 px-4 py-2 text-xs text-amber-900 ring-1 ring-amber-200">
            <b>Demo mode:</b> data is saved only in this browser and STENO answers from built-in notes. Connect Supabase for secure accounts and the Claude-powered professor (see README).
          </div>
        )}
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
      <BottomNav />
    </div>
  )
}

function BottomNav() {
  const items = [NAV[0], NAV[2], NAV[4], NAV[6], NAV[7]]
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium ${isActive ? 'text-brand-700' : 'text-slate-500'}`}>
          <Icon size={20} />
          {label.replace('STENO ', '').replace(' Center', '').replace('Study ', '')}
        </NavLink>
      ))}
    </nav>
  )
}

function UserBox() {
  const { profile } = useStore()
  if (!profile) return null
  return (
    <div className="rounded-xl bg-brand-50 p-3">
      <p className="truncate text-sm font-semibold text-brand-900">{profile.fullName || profile.email}</p>
      <p className="text-xs text-slate-500">
        Year {profile.yearLevel} · Sem {profile.semester} {profile.role === 'admin' && '· Admin'}
      </p>
      <button className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-brand-700 hover:underline" onClick={() => repo.signOut()}>
        <LogOut size={14} /> Sign out
      </button>
    </div>
  )
}

export function PageHeader({ title, subtitle, icon: Icon = BookOpen, actions }: { title: string; subtitle?: string; icon?: typeof BookOpen; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-600 text-white shadow-sm"><Icon size={22} /></span>
        <div>
          <h1 className="text-2xl font-bold text-brand-900">{title}</h1>
          {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
        </div>
      </div>
      {actions}
    </div>
  )
}
