import { exerciseById, exercisesFor, type Exercise, type WorkoutId } from '../data/exercises'

export type SetLog = { kg: number | null; reps: number; done: boolean }

export type ExerciseLog = {
  exerciseId: string
  warmupDone: boolean
  warmupSkipped?: boolean
  sets: SetLog[]
  // Übung bewusst ausgelassen (Gerät besetzt) oder wegen des Knies beendet
  skipped?: 'skip' | 'knee'
}

export type Knee = 'gut' | 'ziehen' | 'schmerz'

export type Session = {
  id: string
  workout: WorkoutId
  startedAt: number
  finishedAt?: number
  exercises: ExerciseLog[]
  knee?: Knee
  note?: string
}

// Laufendes Training: im localStorage, damit es einen Neustart der App übersteht.
const ACTIVE_KEY = 'workout.active'
const REST_KEY = 'workout.restUntil'

export function loadActive(): Session | null {
  try {
    const raw = localStorage.getItem(ACTIVE_KEY)
    return raw ? (JSON.parse(raw) as Session) : null
  } catch {
    return null
  }
}

export function storeActive(session: Session | null) {
  if (session) localStorage.setItem(ACTIVE_KEY, JSON.stringify(session))
  else {
    localStorage.removeItem(ACTIVE_KEY)
    localStorage.removeItem(REST_KEY)
  }
}

export function loadRestUntil(): number | null {
  const v = Number(localStorage.getItem(REST_KEY))
  return v > 0 ? v : null
}

export function storeRestUntil(until: number | null) {
  if (until) localStorage.setItem(REST_KEY, String(until))
  else localStorage.removeItem(REST_KEY)
}

// Letzter erledigter Satz dieser Übung aus früheren Trainings
export function lastPerformance(history: Session[], exerciseId: string) {
  for (const s of history) {
    const log = s.exercises.find((e) => e.exerciseId === exerciseId)
    const done = log?.sets.filter((x) => x.done) ?? []
    if (done.length) return { date: s.startedAt, sets: done }
  }
  return null
}

export function createSession(workout: WorkoutId, history: Session[]): Session {
  return {
    id: crypto.randomUUID(),
    workout,
    startedAt: Date.now(),
    exercises: exercisesFor(workout).map((ex) => {
      const last = lastPerformance(history, ex.id)
      const kg = last ? last.sets[last.sets.length - 1].kg : ex.weightMode === 'bodyweight' ? 0 : null
      return {
        exerciseId: ex.id,
        warmupDone: false,
        sets: Array.from({ length: ex.sets }, () => ({ kg, reps: ex.reps, done: false })),
      }
    }),
  }
}

export const nextWorkout = (history: Session[]): WorkoutId => (history[0]?.workout === 'A' ? 'B' : 'A')

export const isExerciseDone = (log: ExerciseLog) => !!log.skipped || log.sets.every((s) => s.done)

const KNEE_ORDER: Knee[] = ['gut', 'ziehen', 'schmerz']
// Knie-Meldung während des Trainings: nur verschärfen, nie abschwächen
export const kneeAtLeast = (current: Knee | undefined, k: Knee): Knee =>
  current && KNEE_ORDER.indexOf(current) > KNEE_ORDER.indexOf(k) ? current : k
export const doneSetCount = (s: Session) => s.exercises.reduce((n, e) => n + e.sets.filter((x) => x.done).length, 0)
export const totalSetCount = (s: Session) => s.exercises.reduce((n, e) => n + e.sets.length, 0)

// Index der Übung, die als Nächstes dran ist (oder -1, wenn alles erledigt ist)
export const currentExerciseIndex = (s: Session) => s.exercises.findIndex((e) => !isExerciseDone(e))

export const weightStep = (ex: Exercise) => (ex.weightMode === 'dumbbell' ? 1 : 2.5)

// Erlaubte Werte, damit Tippfehler (0 Wdh., 800 kg) nicht im Verlauf landen
export const kgLimits = (ex: Exercise) =>
  ex.weightMode === 'dumbbell' ? { min: 1, max: 60 } : ex.weightMode === 'bodyweight' ? { min: 0, max: 100 } : { min: 2.5, max: 400 }
export const REPS_LIMITS = { min: 1, max: 50 }
export const kgAtLeast = (ex: Exercise, kg: number) => {
  const { min, max } = kgLimits(ex)
  return Math.min(max, Math.max(min, kg))
}

export function formatKg(kg: number | null) {
  if (kg === null) return '–'
  return kg.toLocaleString('de-DE', { maximumFractionDigits: 2 })
}

// „30 kg“, „2 × 6 kg“ oder „Körpergewicht“
export function formatWeight(exerciseId: string, kg: number | null) {
  const ex = exerciseById(exerciseId)
  if (kg === null) return 'Gewicht offen'
  if (ex.weightMode === 'bodyweight') return kg ? `Körpergewicht + ${formatKg(kg)} kg` : 'Körpergewicht'
  if (ex.weightMode === 'dumbbell') return `2 × ${formatKg(kg)} kg`
  return `${formatKg(kg)} kg`
}

// Aufwärmsatz mit halbem Gewicht, auf die Gewichtsstufe gerundet
export function warmupKg(ex: Exercise, kg: number | null) {
  if (kg === null || kg <= 0) return null
  const step = weightStep(ex)
  return Math.max(step, Math.round(kg / 2 / step) * step)
}

const dayFormat = new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'numeric' })
const shortDay = new Intl.DateTimeFormat('de-DE', { weekday: 'short', day: 'numeric', month: 'numeric' })
export const formatDay = (t: number) => dayFormat.format(t)
export const formatShortDay = (t: number) => shortDay.format(t)

export function startOfDay(t: number) {
  const d = new Date(t)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

export const daysBetween = (a: number, b: number) => Math.round((startOfDay(b) - startOfDay(a)) / 86_400_000)

// ---- Steigerung ----
// Regel aus dem Katalog: Gelingen alle Sätze sauber mit der oberen Wiederholungszahl,
// beim nächsten Training das Gewicht um die kleinste Stufe erhöhen.

export const earnedIncrease = (log: ExerciseLog, ex: Exercise) =>
  log.sets.length > 0 && log.sets.every((s) => s.done && s.reps >= ex.reps)

export type Progression =
  | { kind: 'increase'; from: number; to: number; date: number }
  | { kind: 'bodyweight'; text: string; date: number }
  | { kind: 'knee'; date: number }

export function progressionFor(history: Session[], ex: Exercise): Progression | null {
  const last = history.find((s) => s.exercises.some((e) => e.exerciseId === ex.id && e.sets.some((x) => x.done)))
  const log = last?.exercises.find((e) => e.exerciseId === ex.id)
  if (!last || !log || !earnedIncrease(log, ex)) return null
  // Nach Knie-Schmerz nicht steigern
  if (last.knee === 'schmerz') return { kind: 'knee', date: last.startedAt }
  const kg = log.sets[log.sets.length - 1].kg ?? 0
  if (ex.weightMode === 'bodyweight' && kg === 0) {
    const text = ex.hints.find((h) => h.label === 'Steigern')?.text
    return text ? { kind: 'bodyweight', text, date: last.startedAt } : null
  }
  return { kind: 'increase', from: kg, to: kg + weightStep(ex), date: last.startedAt }
}
