import { useState } from 'react'
import { WORKOUTS, exercisesFor, type WorkoutId } from '../data/exercises'
import { ArchiveIcon, CalendarIcon, ChevronIcon, InfoIcon } from '../components/icons'
import {
  currentExerciseIndex,
  daysBetween,
  formatDay,
  nextWorkout,
  startOfDay,
  type Session,
} from '../lib/session'

const dateFormat = new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })
const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']

type Props = {
  history: Session[]
  active: Session | null
  onStart: (w: WorkoutId) => void
  onResume: () => void
  backupDue: boolean
  onOpenData: () => void
}

export function Home({ history, active, onStart, onResume, backupDue, onOpenData }: Props) {
  const [now] = useState(() => Date.now())
  const next = nextWorkout(history)
  const other: WorkoutId = next === 'A' ? 'B' : 'A'
  const last = history[0]
  const sinceLast = last ? daysBetween(last.startedAt, now) : null

  // Montag dieser Woche
  const today = new Date(startOfDay(now))
  const monday = today.getTime() - ((today.getDay() + 6) % 7) * 86_400_000
  const week = WEEKDAYS.map((label, i) => {
    const day = new Date(monday)
    day.setDate(day.getDate() + i)
    const t = day.getTime()
    const done = history.find((s) => startOfDay(s.startedAt) === t)
    return { label, done: done?.workout, isToday: t === today.getTime() }
  })

  return (
    <>
      <header className="stack-4">
        <p className="muted">{dateFormat.format(now)}</p>
        <h1>Training</h1>
      </header>

      {active ? (
        <section className="card hero">
          <p className="eyebrow">Training läuft</p>
          <div className="stack-6">
            <h2 className="title-lg">{WORKOUTS[active.workout].name}</h2>
            <p className="text-2">
              {WORKOUTS[active.workout].subtitle} · {progressText(active)}
            </p>
          </div>
          <button type="button" className="btn primary" onClick={onResume}>
            Training fortsetzen
          </button>
        </section>
      ) : (
        <section className="card hero">
          <p className="eyebrow">Heute dran</p>
          <div className="stack-6">
            <h2 className="title-lg">{WORKOUTS[next].name}</h2>
            <p className="text-2">
              {WORKOUTS[next].subtitle} · {exercisesFor(next).length} Übungen · ca. 45 Min.
            </p>
          </div>
          {last && (
            <p className="meta-line">
              <CalendarIcon />
              <span>
                {sinceLast === 0 ? 'Heute schon trainiert: ' : 'Zuletzt: '}
                {WORKOUTS[last.workout].name}
                {sinceLast === 0 ? '' : ` am ${formatDay(last.startedAt)}`}
              </span>
            </p>
          )}
          {sinceLast !== null && sinceLast <= 1 && (
            <p className="note">
              {sinceLast === 0 ? 'Heute ist schon erledigt.' : 'Gestern trainiert.'} Mindestens ein Pausentag dazwischen ist empfohlen.
            </p>
          )}
          <button type="button" className="btn primary" onClick={() => onStart(next)}>
            {WORKOUTS[next].name} starten
          </button>
          <button type="button" className="btn secondary" onClick={() => onStart(other)}>
            Stattdessen {WORKOUTS[other].name}
          </button>
        </section>
      )}

      <section className="stack-10">
        <h3 className="section-title">Diese Woche</h3>
        <ol className="week">
          {week.map((d) => (
            <li key={d.label}>
              <span className={d.isToday ? 'today' : undefined}>{d.label}</span>
              {d.done ? (
                <span className="dot done" aria-label={`Workout ${d.done}`}>{d.done}</span>
              ) : d.isToday && !active ? (
                <span className="dot planned" aria-label={`heute geplant: Workout ${next}`}>{next}</span>
              ) : (
                <span className="dot" />
              )}
            </li>
          ))}
        </ol>
      </section>

      {backupDue && (
        <button type="button" className="link-card" onClick={onOpenData}>
          <ArchiveIcon />
          <span className="row-text">
            <span className="row-name">Zeit für eine Sicherung</span>
            <span className="row-meta">Deine Trainings liegen nur auf diesem iPhone</span>
          </span>
          <ChevronIcon />
        </button>
      )}

      <section className="card tip">
        <InfoIcon />
        <p>
          <strong>Knie-Regel:</strong> Immer im schmerzfreien Bereich bleiben, Kniebeugung nie über 90°.
        </p>
      </section>
    </>
  )
}

function progressText(s: Session) {
  const idx = currentExerciseIndex(s)
  return idx === -1 ? 'alle Übungen erledigt' : `Übung ${idx + 1} von ${s.exercises.length}`
}
