// Global application state: signed-in profile, merged curriculum catalog, enrollment, progress and records.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { repo } from '../lib/repo'
import { indexForOffline } from '../lib/ai'
import { PROVISIONAL_SUBJECTS, getBank } from '../content/curriculum'
import type { ExamAttempt, Material, Profile, Question, StenoSession, Subject } from '../lib/types'

interface Store {
  profile: Profile | null
  loading: boolean
  catalog: Subject[]
  personal: Subject[]
  globalOverrides: Subject[]
  enrollment: string[]
  enrolled: Subject[]
  progress: Set<string>
  attempts: ExamAttempt[]
  steno: StenoSession[]
  adminQuestions: Question[]
  materials: Material[]
  bankFor(s: Subject): Question[]
  refresh(): Promise<void>
  setProfile(p: Profile | null): void
  toggleProgress(key: string, done?: boolean): Promise<void>
  setEnrollment(ids: string[]): Promise<void>
  recordAttempt(a: ExamAttempt): Promise<void>
  recordSteno(s: StenoSession): Promise<void>
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [globalOverrides, setGlobal] = useState<Subject[]>([])
  const [personal, setPersonal] = useState<Subject[]>([])
  const [enrollmentRaw, setEnrollmentRaw] = useState<string[] | null>(null)
  const [progress, setProgressState] = useState<Set<string>>(new Set())
  const [attempts, setAttempts] = useState<ExamAttempt[]>([])
  const [steno, setSteno] = useState<StenoSession[]>([])
  const [adminQuestions, setAdminQuestions] = useState<Question[]>([])
  const [materials, setMaterials] = useState<Material[]>([])

  const refresh = useCallback(async () => {
    const p = await repo.currentProfile().catch(() => null)
    setProfile(p)
    if (!p) {
      setLoading(false)
      return
    }
    const [subs, enr, prog, att, st, qs, mats] = await Promise.all([
      repo.listSubjects().catch(() => ({ global: [], personal: [] })),
      repo.getEnrollment().catch(() => null),
      repo.getProgress().catch(() => []),
      repo.listAttempts().catch(() => []),
      repo.listSteno().catch(() => []),
      repo.listQuestions().catch(() => []),
      repo.listMaterials().catch(() => []),
    ])
    setGlobal(subs.global)
    setPersonal(subs.personal)
    setEnrollmentRaw(enr)
    setProgressState(new Set(prog))
    setAttempts(att)
    setSteno(st)
    setAdminQuestions(qs)
    setMaterials(mats)
    setLoading(false)
  }, [])

  useEffect(() => {
    refresh()
    return repo.onAuthChange(() => refresh())
  }, [refresh])

  const catalog = useMemo(() => {
    // Admin-published subjects override built-in ones with the same id; student uploads are added.
    const byId = new Map<string, Subject>()
    PROVISIONAL_SUBJECTS.forEach((s) => byId.set(s.id, s))
    globalOverrides.forEach((s) => byId.set(s.id, s))
    personal.forEach((s) => byId.set(s.id, s))
    return [...byId.values()].sort((a, b) => a.year - b.year || a.semester - b.semester || a.code.localeCompare(b.code))
  }, [globalOverrides, personal])

  useEffect(() => {
    indexForOffline(catalog)
  }, [catalog])

  const enrollment = useMemo(() => {
    if (enrollmentRaw) return enrollmentRaw.filter((id) => catalog.some((s) => s.id === id))
    if (!profile) return []
    return catalog.filter((s) => s.year === profile.yearLevel && s.semester === profile.semester && !s.customOwner).map((s) => s.id)
  }, [enrollmentRaw, catalog, profile])
  const enrolled = useMemo(() => catalog.filter((s) => enrollment.includes(s.id)), [catalog, enrollment])

  const bankFor = useCallback(
    (s: Subject) => getBank(s, catalog, adminQuestions),
    [catalog, adminQuestions],
  )

  const value: Store = {
    profile,
    loading,
    catalog,
    personal,
    globalOverrides,
    enrollment,
    enrolled,
    progress,
    attempts,
    steno,
    adminQuestions,
    materials,
    bankFor,
    refresh,
    setProfile,
    async toggleProgress(key, done) {
      const next = done ?? !progress.has(key)
      setProgressState((p) => {
        const n = new Set(p)
        if (next) n.add(key)
        else n.delete(key)
        return n
      })
      await repo.setProgress(key, next)
    },
    async setEnrollment(ids) {
      setEnrollmentRaw(ids)
      await repo.setEnrollment(ids)
    },
    async recordAttempt(a) {
      setAttempts((x) => [a, ...x])
      await repo.addAttempt(a)
    },
    async recordSteno(s) {
      setSteno((x) => [s, ...x])
      await repo.addSteno(s)
    },
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore outside provider')
  return s
}
