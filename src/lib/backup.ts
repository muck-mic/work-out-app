import { EXERCISES, exerciseById } from '../data/exercises'
import { daysBetween, type Knee, type Session } from './session'

const today = () => new Date().toISOString().slice(0, 10)
const LAST_BACKUP_KEY = 'workout.lastBackup'

const KNEE_TEXT: Record<Knee, string> = { gut: 'gut', ziehen: 'leichtes Ziehen', schmerz: 'Schmerz' }
const WEIGHT_TEXT = { machine: 'Maschine/Kabel', dumbbell: 'je Hand', bodyweight: 'Zusatzgewicht' } as const

/** Eine Zeile pro erledigtem Satz. Semikolon und BOM, damit Excel und Numbers auf Deutsch Spalten und Umlaute richtig lesen. */
export function toCsv(sessions: Session[]) {
  const header = ['Datum', 'Uhrzeit', 'Workout', 'Übung', 'Satz', 'Gewicht (kg)', 'Gewichtsart', 'Wiederholungen', 'Ziel-Wdh.', 'Knie', 'Notiz']
  const date = new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })
  const time = new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit' })
  const rows: string[][] = []
  for (const s of [...sessions].sort((a, b) => a.startedAt - b.startedAt)) {
    for (const log of s.exercises) {
      const ex = EXERCISES.find((e) => e.id === log.exerciseId)
      if (!ex) continue
      log.sets.forEach((set, i) => {
        if (!set.done) return
        rows.push([
          date.format(s.startedAt),
          time.format(s.startedAt),
          s.workout,
          ex.name,
          String(i + 1),
          set.kg === null ? '' : set.kg.toLocaleString('de-DE'),
          WEIGHT_TEXT[ex.weightMode],
          String(set.reps),
          String(ex.reps),
          s.knee ? KNEE_TEXT[s.knee] : '',
          s.note ?? '',
        ])
      })
    }
  }
  const cell = (v: string) => (/[;"\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)
  return '﻿' + [header, ...rows].map((row) => row.map(cell).join(';')).join('\r\n')
}

export function toBackup(sessions: Session[]) {
  return JSON.stringify({ app: 'work-out-app', version: 1, exportedAt: new Date().toISOString(), sessions }, null, 2)
}

/** Prüft eine Sicherungsdatei und gibt nur gültige, abgeschlossene Trainings zurück. */
export function parseBackup(text: string): Session[] {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('Die Datei ist keine gültige Sicherung.')
  }
  const d = data as { app?: unknown; sessions?: unknown }
  if (d?.app !== 'work-out-app' || !Array.isArray(d.sessions)) throw new Error('Die Datei ist keine Sicherung der Work-Out-App.')
  const knees: unknown[] = ['gut', 'ziehen', 'schmerz']
  return (d.sessions as Session[])
    .filter(
      (s) =>
        typeof s?.id === 'string' &&
        (s.workout === 'A' || s.workout === 'B') &&
        typeof s.startedAt === 'number' &&
        Array.isArray(s.exercises),
    )
    .map((s) => ({
      id: s.id,
      workout: s.workout,
      startedAt: s.startedAt,
      finishedAt: typeof s.finishedAt === 'number' ? s.finishedAt : s.startedAt,
      knee: knees.includes(s.knee) ? s.knee : undefined,
      note: typeof s.note === 'string' && s.note ? s.note : undefined,
      exercises: s.exercises
        .filter((e) => typeof e?.exerciseId === 'string' && EXERCISES.some((x) => x.id === e.exerciseId) && Array.isArray(e.sets))
        .map((e) => ({
          exerciseId: e.exerciseId,
          warmupDone: !!e.warmupDone,
          sets: e.sets.map((x) => ({
            kg: typeof x?.kg === 'number' && Number.isFinite(x.kg) ? x.kg : null,
            reps: typeof x?.reps === 'number' && Number.isFinite(x.reps) ? x.reps : exerciseById(e.exerciseId).reps,
            done: !!x?.done,
          })),
        })),
    }))
}

/** Gibt die Datei an das Teilen-Menü des iPhones (in „Dateien“ sichern, AirDrop, Mail …); sonst Download. */
export async function shareFile(content: string, name: string, type: string) {
  const file = new File([content], name, { type })
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: name })
      return true
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return false // Menü geschlossen
    }
  }
  const url = URL.createObjectURL(file)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
  return true
}

export const csvName = () => `training-${today()}.csv`
export const backupName = () => `work-out-app-sicherung-${today()}.json`

export function loadLastBackup(): number | null {
  const v = Number(localStorage.getItem(LAST_BACKUP_KEY))
  return v > 0 ? v : null
}
export const storeLastBackup = (t: number) => localStorage.setItem(LAST_BACKUP_KEY, String(t))

// Für die Startseite: an eine Sicherung erinnern, wenn es genug Daten gibt und die letzte lange her ist
export function backupDue(history: Session[]) {
  if (history.length < 3) return false
  const last = loadLastBackup()
  return !last || daysBetween(last, Date.now()) > 30
}
