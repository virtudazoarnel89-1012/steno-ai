// Data access layer. Two interchangeable backends:
//  • SupabaseRepo — real accounts, PostgreSQL with row-level security, Storage.
//  • LocalRepo    — DEMO MODE, everything saved in this browser (no server needed).
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { ExamAttempt, Material, PlannerSubject, Profile, Question, Role, StenoSession, StudyTask, Subject } from './types'

export interface ChatMsg {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: string
}

export interface Repo {
  mode: 'demo' | 'supabase'
  supabase?: SupabaseClient
  currentProfile(): Promise<Profile | null>
  signIn(email: string, password: string): Promise<void>
  signUp(email: string, password: string, fullName: string): Promise<{ needsConfirmation: boolean }>
  signOut(): Promise<void>
  resetPassword(email: string): Promise<void>
  onAuthChange(cb: () => void): () => void
  updateProfile(patch: Partial<Profile>): Promise<Profile>

  listSubjects(): Promise<{ global: Subject[]; personal: Subject[] }>
  saveSubject(s: Subject, scope: 'global' | 'personal'): Promise<void>
  deleteSubject(id: string, scope: 'global' | 'personal'): Promise<void>
  uploadCurriculumFile(file: File): Promise<string>

  listQuestions(): Promise<Question[]>
  saveQuestions(qs: Question[]): Promise<void>
  deleteQuestion(id: string): Promise<void>

  listMaterials(): Promise<Material[]>
  saveMaterial(m: Material, file?: File): Promise<void>
  deleteMaterial(m: Material): Promise<void>
  materialUrl(m: Material): Promise<string | null>

  getEnrollment(): Promise<string[] | null>
  setEnrollment(ids: string[]): Promise<void>
  getProgress(): Promise<string[]>
  setProgress(key: string, done: boolean): Promise<void>

  addAttempt(a: ExamAttempt): Promise<void>
  listAttempts(): Promise<ExamAttempt[]>
  addSteno(s: StenoSession): Promise<void>
  listSteno(): Promise<StenoSession[]>

  listPlannerSubjects(): Promise<PlannerSubject[]>
  savePlannerSubject(s: PlannerSubject): Promise<void>
  deletePlannerSubject(id: string): Promise<void>
  listTasks(): Promise<StudyTask[]>
  saveTasks(tasks: StudyTask[]): Promise<void>
  deleteTasks(ids: string[]): Promise<void>

  listChat(): Promise<ChatMsg[]>
  addChat(m: ChatMsg): Promise<void>
  clearChat(): Promise<void>

  // administration
  listProfiles(): Promise<Profile[]>
  setRole(userId: string, role: Role): Promise<void>
  listAllAttempts(): Promise<ExamAttempt[]>
  listAllSteno(): Promise<StenoSession[]>
}

export const uid = () => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`)
const now = () => new Date().toISOString()

// ───────────────────────────── Demo (localStorage) ─────────────────────────────
const LS = 'steno-ai:v1:'
function read<T>(k: string, fallback: T): T {
  try {
    const v = localStorage.getItem(LS + k)
    return v ? (JSON.parse(v) as T) : fallback
  } catch {
    return fallback
  }
}
function write(k: string, v: unknown) {
  localStorage.setItem(LS + k, JSON.stringify(v))
}

const listeners = new Set<() => void>()

export class LocalRepo implements Repo {
  mode = 'demo' as const
  async currentProfile() {
    return read('signedIn', false) ? read<Profile | null>('profile', null) : null
  }
  async signIn(email: string, _password: string) {
    const existing = read<Profile | null>('profile', null)
    if (!existing || existing.email !== email) {
      write('profile', this.blank(email, email.split('@')[0]))
    }
    write('signedIn', true)
    listeners.forEach((l) => l())
  }
  async signUp(email: string, _password: string, fullName: string) {
    write('profile', this.blank(email, fullName))
    write('signedIn', true)
    listeners.forEach((l) => l())
    return { needsConfirmation: false }
  }
  private blank(email: string, fullName: string): Profile {
    // The first demo account on a device is an administrator so every feature can be tried locally.
    return { id: 'demo-user', email, fullName, school: '', yearLevel: 1, semester: 1, language: 'en', mode: 'college', role: 'admin', dailyGoalMinutes: 60, createdAt: now() }
  }
  async signOut() {
    write('signedIn', false)
    listeners.forEach((l) => l())
  }
  async resetPassword() {}
  onAuthChange(cb: () => void) {
    listeners.add(cb)
    return () => listeners.delete(cb)
  }
  isSignedIn() {
    return read('signedIn', false)
  }
  async updateProfile(patch: Partial<Profile>) {
    const p = { ...(read<Profile>('profile', this.blank('student@example.com', 'Student'))), ...patch }
    write('profile', p)
    return p
  }
  async listSubjects() {
    return { global: read<Subject[]>('subjects.global', []), personal: read<Subject[]>('subjects.personal', []) }
  }
  async saveSubject(s: Subject, scope: 'global' | 'personal') {
    const k = `subjects.${scope}`
    write(k, [...read<Subject[]>(k, []).filter((x) => x.id !== s.id), s])
  }
  async deleteSubject(id: string, scope: 'global' | 'personal') {
    const k = `subjects.${scope}`
    write(k, read<Subject[]>(k, []).filter((x) => x.id !== id))
  }
  async uploadCurriculumFile(file: File) {
    const uploads = read<{ name: string; at: string }[]>('curriculumUploads', [])
    write('curriculumUploads', [...uploads, { name: file.name, at: now() }])
    return file.name
  }
  async listQuestions() {
    return read<Question[]>('questions', [])
  }
  async saveQuestions(qs: Question[]) {
    const ids = new Set(qs.map((q) => q.id))
    write('questions', [...read<Question[]>('questions', []).filter((q) => !ids.has(q.id)), ...qs])
  }
  async deleteQuestion(id: string) {
    write('questions', read<Question[]>('questions', []).filter((q) => q.id !== id))
  }
  async listMaterials() {
    return read<Material[]>('materials', [])
  }
  async saveMaterial(m: Material, file?: File) {
    let mm = m
    if (file) {
      if (file.size > 3_000_000) throw new Error('Demo mode stores files in the browser and accepts PDFs up to 3 MB. Connect Supabase for larger files.')
      const dataUrl = await new Promise<string>((res, rej) => {
        const r = new FileReader()
        r.onload = () => res(String(r.result))
        r.onerror = () => rej(r.error)
        r.readAsDataURL(file)
      })
      mm = { ...m, url: dataUrl, storagePath: file.name }
    }
    write('materials', [...read<Material[]>('materials', []).filter((x) => x.id !== m.id), mm])
  }
  async deleteMaterial(m: Material) {
    write('materials', read<Material[]>('materials', []).filter((x) => x.id !== m.id))
  }
  async materialUrl(m: Material) {
    return m.url ?? null
  }
  async getEnrollment() {
    return read<string[] | null>('enrollment', null)
  }
  async setEnrollment(ids: string[]) {
    write('enrollment', ids)
  }
  async getProgress() {
    return read<string[]>('progress', [])
  }
  async setProgress(key: string, done: boolean) {
    const s = new Set(read<string[]>('progress', []))
    if (done) s.add(key)
    else s.delete(key)
    write('progress', [...s])
  }
  async addAttempt(a: ExamAttempt) {
    write('attempts', [a, ...read<ExamAttempt[]>('attempts', [])].slice(0, 500))
  }
  async listAttempts() {
    return read<ExamAttempt[]>('attempts', [])
  }
  async addSteno(s: StenoSession) {
    write('steno', [s, ...read<StenoSession[]>('steno', [])].slice(0, 1000))
  }
  async listSteno() {
    return read<StenoSession[]>('steno', [])
  }
  async listPlannerSubjects() {
    return read<PlannerSubject[]>('plannerSubjects', [])
  }
  async savePlannerSubject(s: PlannerSubject) {
    write('plannerSubjects', [...read<PlannerSubject[]>('plannerSubjects', []).filter((x) => x.id !== s.id), s])
  }
  async deletePlannerSubject(id: string) {
    write('plannerSubjects', read<PlannerSubject[]>('plannerSubjects', []).filter((x) => x.id !== id))
  }
  async listTasks() {
    return read<StudyTask[]>('tasks', [])
  }
  async saveTasks(tasks: StudyTask[]) {
    const ids = new Set(tasks.map((t) => t.id))
    write('tasks', [...read<StudyTask[]>('tasks', []).filter((t) => !ids.has(t.id)), ...tasks])
  }
  async deleteTasks(ids: string[]) {
    const s = new Set(ids)
    write('tasks', read<StudyTask[]>('tasks', []).filter((t) => !s.has(t.id)))
  }
  async listChat() {
    return read<ChatMsg[]>('chat', [])
  }
  async addChat(m: ChatMsg) {
    write('chat', [...read<ChatMsg[]>('chat', []), m].slice(-200))
  }
  async clearChat() {
    write('chat', [])
  }
  async listProfiles() {
    const p = await this.currentProfile()
    return p ? [p] : []
  }
  async setRole(_id: string, role: Role) {
    await this.updateProfile({ role })
  }
  async listAllAttempts() {
    return this.listAttempts()
  }
  async listAllSteno() {
    return this.listSteno()
  }
}

// ───────────────────────────── Supabase ─────────────────────────────
type Row = Record<string, unknown>
const toProfile = (r: Row): Profile => ({
  id: String(r.id),
  email: String(r.email ?? ''),
  fullName: String(r.full_name ?? ''),
  school: String(r.school ?? ''),
  yearLevel: Number(r.year_level ?? 1) as Profile['yearLevel'],
  semester: Number(r.semester ?? 1) as Profile['semester'],
  language: (r.language as Profile['language']) ?? 'en',
  mode: (r.mode as Profile['mode']) ?? 'college',
  role: (r.role as Role) ?? 'student',
  dailyGoalMinutes: Number(r.daily_goal_minutes ?? 60),
  createdAt: String(r.created_at ?? now()),
})
const toAttempt = (r: Row): ExamAttempt => ({ id: String(r.id), userId: String(r.user_id), subjectId: String(r.subject_id), subjectTitle: String(r.subject_title), kind: r.kind as ExamAttempt['kind'], score: Number(r.score), total: Number(r.total), percent: Number(r.percent), weakTopics: (r.weak_topics as ExamAttempt['weakTopics']) ?? [], createdAt: String(r.created_at), details: r.details })
const toSteno = (r: Row): StenoSession => ({ id: String(r.id), userId: String(r.user_id), kind: r.kind as StenoSession['kind'], level: r.level as StenoSession['level'], wpm: Number(r.wpm), accuracy: Number(r.accuracy), createdAt: String(r.created_at), details: r.details })

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message)
  return res.data
}

export class SupabaseRepo implements Repo {
  mode = 'supabase' as const
  supabase: SupabaseClient
  constructor(url: string, key: string) {
    this.supabase = createClient(url, key)
  }
  private async userId() {
    const { data } = await this.supabase.auth.getSession()
    const id = data.session?.user.id
    if (!id) throw new Error('Not signed in')
    return id
  }
  async currentProfile() {
    const { data } = await this.supabase.auth.getSession()
    if (!data.session) return null
    const r = await this.supabase.from('profiles').select('*').eq('id', data.session.user.id).maybeSingle()
    if (r.data) return toProfile(r.data)
    return toProfile({ id: data.session.user.id, email: data.session.user.email })
  }
  async signIn(email: string, password: string) {
    const { error } = await this.supabase.auth.signInWithPassword({ email, password })
    if (error) throw new Error(error.message)
  }
  async signUp(email: string, password: string, fullName: string) {
    const { data, error } = await this.supabase.auth.signUp({ email, password, options: { data: { full_name: fullName }, emailRedirectTo: window.location.origin + import.meta.env.BASE_URL } })
    if (error) throw new Error(error.message)
    return { needsConfirmation: !data.session }
  }
  async signOut() {
    await this.supabase.auth.signOut()
  }
  async resetPassword(email: string) {
    const { error } = await this.supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}${import.meta.env.BASE_URL}settings` })
    if (error) throw new Error(error.message)
  }
  onAuthChange(cb: () => void) {
    const { data } = this.supabase.auth.onAuthStateChange(() => cb())
    return () => data.subscription.unsubscribe()
  }
  async updateProfile(patch: Partial<Profile>) {
    const id = await this.userId()
    const row: Row = {}
    if (patch.fullName !== undefined) row.full_name = patch.fullName
    if (patch.school !== undefined) row.school = patch.school
    if (patch.yearLevel !== undefined) row.year_level = patch.yearLevel
    if (patch.semester !== undefined) row.semester = patch.semester
    if (patch.language !== undefined) row.language = patch.language
    if (patch.mode !== undefined) row.mode = patch.mode
    if (patch.dailyGoalMinutes !== undefined) row.daily_goal_minutes = patch.dailyGoalMinutes
    return toProfile(check(await this.supabase.from('profiles').update(row).eq('id', id).select('*').single()) as Row)
  }
  async listSubjects() {
    const id = await this.userId()
    const rows = check(await this.supabase.from('subjects').select('id, owner, data, is_published')) as Row[]
    return {
      global: rows.filter((r) => !r.owner && r.is_published !== false).map((r) => r.data as Subject),
      personal: rows.filter((r) => r.owner === id).map((r) => r.data as Subject),
    }
  }
  async saveSubject(s: Subject, scope: 'global' | 'personal') {
    const owner = scope === 'personal' ? await this.userId() : null
    let del = this.supabase.from('subjects').delete().eq('id', s.id)
    del = owner ? del.eq('owner', owner) : del.is('owner', null)
    check(await del)
    check(await this.supabase.from('subjects').insert({ id: s.id, owner, data: s, is_published: true, updated_at: now() }))
  }
  async deleteSubject(id: string, scope: 'global' | 'personal') {
    let q = this.supabase.from('subjects').delete().eq('id', id)
    q = scope === 'personal' ? q.eq('owner', await this.userId()) : q.is('owner', null)
    check(await q)
  }
  async uploadCurriculumFile(file: File) {
    const id = await this.userId()
    const path = `${id}/${Date.now()}-${file.name.replace(/[^\w.-]+/g, '_')}`
    check(await this.supabase.storage.from('curricula').upload(path, file))
    check(await this.supabase.from('curriculum_uploads').insert({ user_id: id, file_path: path }))
    return path
  }
  async listQuestions() {
    return (check(await this.supabase.from('questions').select('data')) as Row[]).map((r) => r.data as Question)
  }
  async saveQuestions(qs: Question[]) {
    const id = await this.userId()
    check(await this.supabase.from('questions').upsert(qs.map((q) => ({ id: q.id, subject_id: q.subjectId, data: q, created_by: id }))))
  }
  async deleteQuestion(id: string) {
    check(await this.supabase.from('questions').delete().eq('id', id))
  }
  async listMaterials() {
    return (check(await this.supabase.from('materials').select('*').order('created_at', { ascending: false })) as Row[]).map((r) => ({ id: String(r.id), subjectId: (r.subject_id as string) ?? null, title: String(r.title), kind: r.kind as Material['kind'], url: (r.url as string) ?? undefined, storagePath: (r.storage_path as string) ?? undefined, body: (r.body as string) ?? undefined, createdAt: String(r.created_at) }))
  }
  async saveMaterial(m: Material, file?: File) {
    let storagePath = m.storagePath
    if (file) {
      storagePath = `${m.subjectId ?? 'general'}/${Date.now()}-${file.name.replace(/[^\w.-]+/g, '_')}`
      check(await this.supabase.storage.from('library').upload(storagePath, file, { contentType: file.type || 'application/pdf' }))
    }
    check(await this.supabase.from('materials').upsert({ id: m.id, subject_id: m.subjectId, title: m.title, kind: m.kind, url: m.url ?? null, storage_path: storagePath ?? null, body: m.body ?? null, created_by: await this.userId() }))
  }
  async deleteMaterial(m: Material) {
    if (m.storagePath) await this.supabase.storage.from('library').remove([m.storagePath])
    check(await this.supabase.from('materials').delete().eq('id', m.id))
  }
  async materialUrl(m: Material) {
    if (m.storagePath) {
      const { data } = await this.supabase.storage.from('library').createSignedUrl(m.storagePath, 3600)
      return data?.signedUrl ?? null
    }
    return m.url ?? null
  }
  async getEnrollment() {
    const r = await this.supabase.from('enrollments').select('subject_ids').eq('user_id', await this.userId()).maybeSingle()
    return (r.data?.subject_ids as string[] | undefined) ?? null
  }
  async setEnrollment(ids: string[]) {
    check(await this.supabase.from('enrollments').upsert({ user_id: await this.userId(), subject_ids: ids, updated_at: now() }))
  }
  async getProgress() {
    return (check(await this.supabase.from('lesson_progress').select('lesson_key')) as Row[]).map((r) => String(r.lesson_key))
  }
  async setProgress(key: string, done: boolean) {
    const user_id = await this.userId()
    if (done) check(await this.supabase.from('lesson_progress').upsert({ user_id, lesson_key: key }))
    else check(await this.supabase.from('lesson_progress').delete().eq('user_id', user_id).eq('lesson_key', key))
  }
  async addAttempt(a: ExamAttempt) {
    check(await this.supabase.from('exam_attempts').insert({ id: a.id, user_id: await this.userId(), subject_id: a.subjectId, subject_title: a.subjectTitle, kind: a.kind, score: a.score, total: a.total, percent: a.percent, weak_topics: a.weakTopics, details: a.details ?? null }))
  }
  async listAttempts() {
    return (check(await this.supabase.from('exam_attempts').select('*').eq('user_id', await this.userId()).order('created_at', { ascending: false }).limit(500)) as Row[]).map(toAttempt)
  }
  async addSteno(s: StenoSession) {
    check(await this.supabase.from('steno_sessions').insert({ id: s.id, user_id: await this.userId(), kind: s.kind, level: s.level, wpm: s.wpm, accuracy: s.accuracy, details: s.details ?? null }))
  }
  async listSteno() {
    return (check(await this.supabase.from('steno_sessions').select('*').eq('user_id', await this.userId()).order('created_at', { ascending: false }).limit(1000)) as Row[]).map(toSteno)
  }
  async listPlannerSubjects() {
    return (check(await this.supabase.from('planner_subjects').select('*').eq('user_id', await this.userId())) as Row[]).map((r) => ({ id: String(r.id), userId: String(r.user_id), name: String(r.name), subjectId: (r.subject_id as string) ?? undefined, difficulty: Number(r.difficulty), examDate: (r.exam_date as string) ?? undefined, examLabel: (r.exam_label as string) ?? undefined }))
  }
  async savePlannerSubject(s: PlannerSubject) {
    check(await this.supabase.from('planner_subjects').upsert({ id: s.id, user_id: await this.userId(), name: s.name, subject_id: s.subjectId ?? null, difficulty: s.difficulty, exam_date: s.examDate || null, exam_label: s.examLabel ?? null }))
  }
  async deletePlannerSubject(id: string) {
    check(await this.supabase.from('planner_subjects').delete().eq('id', id))
  }
  async listTasks() {
    return (check(await this.supabase.from('study_tasks').select('*').eq('user_id', await this.userId()).order('date')) as Row[]).map((r) => ({ id: String(r.id), userId: String(r.user_id), date: String(r.date), subjectName: String(r.subject_name), subjectId: (r.subject_id as string) ?? undefined, title: String(r.title), minutes: Number(r.minutes), done: Boolean(r.done), source: r.source as StudyTask['source'] }))
  }
  async saveTasks(tasks: StudyTask[]) {
    if (!tasks.length) return
    const user_id = await this.userId()
    check(await this.supabase.from('study_tasks').upsert(tasks.map((t) => ({ id: t.id, user_id, date: t.date, subject_name: t.subjectName, subject_id: t.subjectId ?? null, title: t.title, minutes: t.minutes, done: t.done, source: t.source }))))
  }
  async deleteTasks(ids: string[]) {
    if (ids.length) check(await this.supabase.from('study_tasks').delete().in('id', ids))
  }
  async listChat() {
    return (check(await this.supabase.from('chat_messages').select('*').eq('user_id', await this.userId()).order('created_at').limit(200)) as Row[]).map((r) => ({ id: String(r.id), role: r.role as ChatMsg['role'], content: String(r.content), createdAt: String(r.created_at) }))
  }
  async addChat(m: ChatMsg) {
    check(await this.supabase.from('chat_messages').insert({ id: m.id, user_id: await this.userId(), role: m.role, content: m.content }))
  }
  async clearChat() {
    check(await this.supabase.from('chat_messages').delete().eq('user_id', await this.userId()))
  }
  async listProfiles() {
    return (check(await this.supabase.from('profiles').select('*').order('created_at', { ascending: false })) as Row[]).map(toProfile)
  }
  async setRole(userId: string, role: Role) {
    check(await this.supabase.from('profiles').update({ role }).eq('id', userId))
  }
  async listAllAttempts() {
    return (check(await this.supabase.from('exam_attempts').select('*').order('created_at', { ascending: false }).limit(2000)) as Row[]).map(toAttempt)
  }
  async listAllSteno() {
    return (check(await this.supabase.from('steno_sessions').select('*').order('created_at', { ascending: false }).limit(2000)) as Row[]).map(toSteno)
  }
}

const URL_ = import.meta.env.VITE_SUPABASE_URL as string | undefined
const KEY_ = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
export const repo: Repo = URL_ && KEY_ ? new SupabaseRepo(URL_, KEY_) : new LocalRepo()
