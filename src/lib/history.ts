import { EXERCISES, exerciseById, type Exercise } from '../data/exercises'
import { startOfDay, type Session } from './session'

export type ExercisePoint = {
  sessionId: string
  date: number
  kg: number // höchstes Arbeitsgewicht dieses Trainings
  reps: number[] // Wiederholungen der erledigten Sätze
  totalReps: number
}

// Verlauf einer Übung, älteste zuerst
export function exerciseHistory(history: Session[], exerciseId: string): ExercisePoint[] {
  const points: ExercisePoint[] = []
  for (const s of history) {
    const log = s.exercises.find((e) => e.exerciseId === exerciseId)
    const done = log?.sets.filter((x) => x.done) ?? []
    if (!done.length) continue
    points.push({
      sessionId: s.id,
      date: s.startedAt,
      kg: Math.max(...done.map((x) => x.kg ?? 0)),
      reps: done.map((x) => x.reps),
      totalReps: done.reduce((n, x) => n + x.reps, 0),
    })
  }
  return points.sort((a, b) => a.date - b.date)
}

// Bei Körpergewicht ohne Zusatzgewicht zählen die Wiederholungen
export const measuresReps = (ex: Exercise, points: ExercisePoint[]) =>
  ex.weightMode === 'bodyweight' && points.every((p) => p.kg === 0)

export function exerciseSummaries(history: Session[]) {
  return EXERCISES.map((ex) => {
    const points = exerciseHistory(history, ex.id)
    const reps = measuresReps(ex, points)
    const value = (p: ExercisePoint) => (reps ? p.totalReps : p.kg)
    return {
      ex,
      points,
      reps,
      current: points.length ? value(points[points.length - 1]) : null,
      delta: points.length > 1 ? value(points[points.length - 1]) - value(points[0]) : 0,
      since: points[0]?.date ?? null,
    }
  }).filter((s) => s.points.length > 0)
}

const mondayOf = (t: number) => {
  const d = new Date(startOfDay(t))
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return d.getTime()
}

export function trainingStats(history: Session[], now = Date.now()) {
  const thisWeek = mondayOf(now)
  const month = new Date(now)
  const monthStart = new Date(month.getFullYear(), month.getMonth(), 1).getTime()
  const perWeek = new Map<number, number>()
  for (const s of history) perWeek.set(mondayOf(s.startedAt), (perWeek.get(mondayOf(s.startedAt)) ?? 0) + 1)

  // Wochen in Folge mit mindestens 2 Trainings; die laufende Woche zählt nur, wenn sie schon 2 hat
  let streak = 0
  let week = (perWeek.get(thisWeek) ?? 0) >= 2 ? thisWeek : prevWeek(thisWeek)
  while ((perWeek.get(week) ?? 0) >= 2) {
    streak++
    week = prevWeek(week)
  }

  return {
    week: perWeek.get(thisWeek) ?? 0,
    month: history.filter((s) => s.startedAt >= monthStart).length,
    streak,
    total: history.length,
  }
}

function prevWeek(monday: number) {
  const d = new Date(monday)
  d.setDate(d.getDate() - 7)
  return d.getTime()
}

export const sessionMinutes = (s: Session) =>
  s.finishedAt ? Math.max(1, Math.round((s.finishedAt - s.startedAt) / 60_000)) : null

export const exerciseName = (id: string) => exerciseById(id).name
