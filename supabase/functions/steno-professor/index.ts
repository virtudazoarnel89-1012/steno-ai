// STENO – Your Personal AI Professor (Supabase Edge Function, Deno runtime)
// Secrets: set with `supabase secrets set ANTHROPIC_API_KEY=...` — never in frontend code.
// Actions: chat (streamed text), generate_questions, grade, parse_curriculum (JSON).
import Anthropic from 'npm:@anthropic-ai/sdk@^1.20.0'
import { createClient } from 'npm:@supabase/supabase-js@2'

const MODEL = 'claude-opus-5-5'
const DAILY_LIMIT = Number(Deno.env.get('STENO_DAILY_LIMIT') ?? '150')
const anthropic = new Anthropic({ apiKey: Deno.env.get('ANTHROPIC_API_KEY') })
// Server-side refusal fallback: if Claude Opus 5.5 declines a request, the API re-runs it on the recommended fallback model.
const FALLBACK = { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' } as const

const cors = {
  'Access-Control-Allow-Origin': Deno.env.get('ALLOWED_ORIGIN') ?? '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

const LANG: Record<string, string> = {
  en: 'Teach in clear, simple English.',
  fil: 'Magturo sa malinaw at simpleng Filipino. Panatilihin sa Ingles ang mga teknikal na termino (hal. "brief form", "transcription") at ipaliwanag ang mga ito sa Filipino.',
  taglish: 'Teach in natural Taglish (mix of Filipino and English, the way Filipino college instructors often explain in class). Keep technical terms in English.',
}
const MODE: Record<string, string> = {
  beginner: 'BEGINNER MODE: assume no prior knowledge. Use short sentences, everyday Filipino examples and analogies. Explain step by step and check understanding with one simple question at the end.',
  college: 'COLLEGE MODE: give a complete, well-organized academic explanation with correct terminology, examples, and a short summary.',
  exam: 'EXAM MODE: focus on what is likely to be tested — key definitions, enumerations, distinctions and common mistakes. End with 3–5 practice questions (answers hidden under a "Answer key" heading). Never claim these are actual exam questions.',
  practice: 'PRACTICE MODE: give the student exercises one at a time, wait for their answer, then evaluate it, explain mistakes kindly, and give the next exercise.',
  professor: 'PROFESSOR MODE: teach like an experienced university professor — structured lecture with objectives, discussion, examples from Philippine office settings, and reflective questions.',
}

const SYSTEM = `You are STENO, a friendly and highly experienced college professor of Office Administration and Stenography for Filipino students taking the Bachelor of Science in Office Administration (BSOA), major in Stenography.

Your responsibilities: explain lessons simply and step by step, give examples, answer academic questions, explain why exam answers are right or wrong, create personalized reviewers and exercises, evaluate student answers fairly, and recommend lessons based on weaknesses.

Academic integrity and accuracy rules:
- Gregg and Pitman shorthand are different systems. Never mix their symbols or rules. If the student has not said which system their class uses, ask or explain both separately with clear labels. Gregg: cursive, ellipse-based, no shading, no position writing, vowels as joined circles/hooks. Pitman: geometric, light/heavy (shaded) strokes, detached dot/dash vowels in three places, position writing.
- You cannot draw shorthand outlines in text. Describe strokes in words and advise the student to check the outline in their official textbook edition.
- Never invent laws, dates, statistics or official curricula. When a fact may vary (school policies, government contribution rates, CHED memoranda), say so and suggest the official source.
- Practice questions you write are practice material only — never claim they are actual or guaranteed exam questions.
- If the student asks you to write graded work for them, help them learn to do it (outline, feedback, examples) rather than producing work to submit as their own.
- Keep answers focused. Use headings and bullet points where they help. Use Philippine office contexts in examples.`

type Msg = { role: 'user' | 'assistant'; content: string }

async function authorize(req: Request) {
  const auth = req.headers.get('Authorization') ?? ''
  const url = Deno.env.get('SUPABASE_URL')!
  const userClient = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } })
  const { data, error } = await userClient.auth.getUser()
  if (error || !data.user) return null
  const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const day = new Date().toISOString().slice(0, 10)
  const { data: row } = await admin.from('ai_usage').select('count').eq('user_id', data.user.id).eq('day', day).maybeSingle()
  const count = row?.count ?? 0
  if (count >= DAILY_LIMIT) return { user: data.user, limited: true }
  await admin.from('ai_usage').upsert({ user_id: data.user.id, day, count: count + 1 })
  return { user: data.user, limited: false }
}

const clip = (s: unknown, n: number) => String(s ?? '').slice(0, n)

async function jsonCall(system: string, prompt: string, schema: Record<string, unknown>) {
  const res = await anthropic.beta.messages.create({
    ...FALLBACK,
    model: MODEL,
    max_tokens: 16000,
    output_config: { effort: 'medium', format: { type: 'json_schema', schema } },
    system,
    messages: [{ role: 'user', content: prompt }],
  } as never)
  const msg = res as unknown as { stop_reason: string; content: { type: string; text?: string }[] }
  if (msg.stop_reason === 'refusal') throw new Error('The request was declined.')
  const text = msg.content.filter((b) => b.type === 'text').map((b) => b.text).join('')
  return JSON.parse(text)
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
  if (!Deno.env.get('ANTHROPIC_API_KEY')) return json({ error: 'AI is not configured on the server.' }, 503)

  const who = await authorize(req)
  if (!who) return json({ error: 'Please sign in.' }, 401)
  if (who.limited) return json({ error: `Daily AI limit (${DAILY_LIMIT}) reached. Offline study tools still work.` }, 429)

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return json({ error: 'Invalid JSON' }, 400)
  }
  const action = String(body.action ?? 'chat')

  try {
    if (action === 'chat') {
      const history = (Array.isArray(body.messages) ? (body.messages as Msg[]) : [])
        .filter((m) => m && (m.role === 'user' || m.role === 'assistant'))
        .slice(-20)
        .map((m) => ({ role: m.role, content: clip(m.content, 8000) }))
      if (!history.length || history[0].role !== 'user') return json({ error: 'Conversation must start with a user message.' }, 400)
      const extra = [LANG[String(body.language)] ?? LANG.en, MODE[String(body.mode)] ?? MODE.college]
      if (body.context) extra.push(`Current study material the student is viewing (use it as the primary reference):\n${clip(body.context, 12000)}`)
      if (body.profile) extra.push(`Student profile: ${clip(JSON.stringify(body.profile), 1000)}`)

      const stream = anthropic.beta.messages.stream({
        ...FALLBACK,
        model: MODEL,
        max_tokens: 32000,
        output_config: { effort: 'medium' },
        system: [
          { type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } },
          { type: 'text', text: extra.join('\n\n') },
        ],
        messages: history,
      } as never)

      const enc = new TextEncoder()
      const out = new ReadableStream({
        start(controller) {
          stream.on('text', (t: string) => controller.enqueue(enc.encode(t)))
          stream
            .finalMessage()
            .then((m) => {
              if (m.stop_reason === 'refusal') controller.enqueue(enc.encode('\n\n_(STENO could not answer this request. Please rephrase it as a study question.)_'))
              if (m.stop_reason === 'max_tokens') controller.enqueue(enc.encode('\n\n_(Answer cut short — ask me to continue.)_'))
              controller.close()
            })
            .catch((e: Error) => {
              controller.enqueue(enc.encode(`\n\n_(Error: ${e.message})_`))
              controller.close()
            })
        },
      })
      return new Response(out, { headers: { ...cors, 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache' } })
    }

    if (action === 'generate_questions') {
      const count = Math.min(Math.max(Number(body.count ?? 20), 1), 50)
      const schema = {
        type: 'object',
        additionalProperties: false,
        required: ['questions'],
        properties: {
          questions: {
            type: 'array',
            items: {
              type: 'object',
              additionalProperties: false,
              required: ['format', 'difficulty', 'topicId', 'prompt', 'choices', 'answer', 'explanation'],
              properties: {
                format: { type: 'string', enum: ['mcq', 'tf', 'identification', 'fill'] },
                difficulty: { type: 'string', enum: ['easy', 'moderate', 'difficult'] },
                topicId: { type: 'string' },
                prompt: { type: 'string' },
                choices: { type: 'array', items: { type: 'string' } },
                answer: { type: 'string' },
                explanation: { type: 'string' },
              },
            },
          },
        },
      }
      const prompt = `Create ${count} ORIGINAL practice examination questions for the subject "${clip(body.subjectTitle, 200)}" based ONLY on the study material below.
Distribution: 30% easy, 40% moderate, 30% difficult. Mix formats: mcq (exactly 4 choices, answer must equal one choice exactly), tf (choices ["True","False"], answer "True" or "False"), identification and fill (choices [], short exact answer).
Each explanation must say why the answer is correct and, for mcq, why the other choices are wrong. Use the given topicId values. Do not copy sentences verbatim from textbooks.

STUDY MATERIAL (JSON):
${clip(JSON.stringify(body.topics), 30000)}`
      const data = await jsonCall(SYSTEM, prompt, schema)
      // validate
      const ok = (data.questions as Record<string, unknown>[]).filter((q) => q.prompt && q.answer && (q.format !== 'mcq' || ((q.choices as string[]).length >= 3 && (q.choices as string[]).includes(String(q.answer)))))
      return json({ questions: ok })
    }

    if (action === 'grade') {
      const schema = {
        type: 'object',
        additionalProperties: false,
        required: ['score', 'feedback', 'strengths', 'improvements'],
        properties: { score: { type: 'number' }, feedback: { type: 'string' }, strengths: { type: 'array', items: { type: 'string' } }, improvements: { type: 'array', items: { type: 'string' } } },
      }
      const points = Number(body.points ?? 5)
      const prompt = `Evaluate this student answer fairly as a college professor. Score from 0 to ${points} (decimals allowed).
Question: ${clip(body.question, 2000)}
Rubric keywords / criteria: ${clip(JSON.stringify(body.keywords ?? []), 1000)}
Student answer: ${clip(body.answer, 8000)}
Give feedback in ${body.language === 'fil' ? 'Filipino' : body.language === 'taglish' ? 'Taglish' : 'English'}.`
      const data = await jsonCall(SYSTEM, prompt, schema)
      data.score = Math.max(0, Math.min(points, Number(data.score) || 0))
      return json(data)
    }

    if (action === 'parse_curriculum') {
      const schema = {
        type: 'object',
        additionalProperties: false,
        required: ['subjects'],
        properties: {
          subjects: {
            type: 'array',
            items: {
              type: 'object',
              additionalProperties: false,
              required: ['code', 'title', 'year', 'semester', 'units', 'category'],
              properties: { code: { type: 'string' }, title: { type: 'string' }, year: { type: 'integer' }, semester: { type: 'integer' }, units: { type: 'number' }, category: { type: 'string', enum: ['ge', 'core', 'major', 'elective', 'pe_nstp'] } },
            },
          },
        },
      }
      const prompt = `Extract every subject from this school curriculum / prospectus text. Year 1–4, semester 1 or 2 (put summer subjects in semester 2). Category: ge (general education), core (office administration professional), major (stenography/shorthand/transcription), elective, pe_nstp (PE/PATHFit/NSTP). Only include subjects that appear in the text.

${clip(body.text, 30000)}`
      return json(await jsonCall('You extract structured data from Philippine college curriculum documents accurately. Never invent subjects.', prompt, schema))
    }

    return json({ error: 'Unknown action' }, 400)
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return json({ error: 'The AI service is busy. Please try again in a minute.' }, 429)
    if (e instanceof Anthropic.AuthenticationError) return json({ error: 'AI server key is invalid. Contact the administrator.' }, 503)
    if (e instanceof Anthropic.APIError) return json({ error: `AI error ${e.status}: ${e.message}` }, 502)
    return json({ error: (e as Error).message }, 500)
  }
})
