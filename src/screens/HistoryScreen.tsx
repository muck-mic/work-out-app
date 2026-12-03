import { useState } from 'react'
import { WORKOUTS } from '../data/exercises'
import { ChevronIcon } from '../components/icons'
import { exerciseSummaries, sessionMinutes, trainingStats } from '../lib/history'
import { doneSetCount, formatKg, formatShortDay, type Session } from '../lib/session'

type Props = {
  history: Session[]
  onOpenExercise: (id: string) => void
  onOpenSession: (id: string) => void
}

const KNEE_LABEL = { gut: 'Knie gut', ziehen: 'Knie: leichtes Ziehen', schmerz: 'Knie: Schmerz' } as const

export function HistoryScreen({ history, onOpenExercise, onOpenSession }: Props) {
  const [now] = useState(() => Date.now())
  const [showAll, setShowAll] = useState(false)
  const stats = trainingStats(history, now)
  const summaries = exerciseSummaries(history)
  const sessions = showAll ? history : history.slice(0, 8)

  if (!history.length) {
    return (
      <>
        <h1>Verlauf</h1>
        <section className="card">
          <p>Hier siehst du nach dem ersten gespeicherten Training, wie sich deine Gewichte entwickeln.</p>
        </section>
      </>
    )
  }

  return (
    <>
      <h1>Verlauf</h1>

      <section className="stats">
        <div>
          <span className="stat">{stats.week}</span>
          <span className="muted small">diese Woche</span>
        </div>
        <div>
          <span className="stat">{stats.month}</span>
          <span className="muted small">diesen Monat</span>
        </div>
        <div>
          <span className="stat">{stats.streak}</span>
          <span className="muted small center">{stats.streak === 1 ? 'Woche' : 'Wochen'} mit 2+</span>
        </div>
      </section>

      <section className="stack-8">
        <h2 className="section-title">Kraftentwicklung</h2>
        <ul className="exercise-rows">
          {summaries.map((s) => (
            <li key={s.ex.id}>
              <button type="button" className="exercise-row" onClick={() => onOpenExercise(s.ex.id)}>
                <span className="row-text">
                  <span className="row-name">{s.ex.name}</span>
                  <span className="row-meta">
                    {s.reps ? `${s.current} Wdh. gesamt` : `${formatKg(s.current)} kg${s.ex.weightMode === 'dumbbell' ? ' je Hand' : ''}`}
                    {s.points.length > 1 && (
                      <>
                        {' · '}
                        {s.delta > 0 ? (
                          <span className="badge">
                            +{formatKg(s.delta)} {s.reps ? 'Wdh.' : 'kg'} seit {formatShortDay(s.since!)}
                          </span>
                        ) : s.delta < 0 ? (
                          `${formatKg(s.delta)} ${s.reps ? 'Wdh.' : 'kg'} seit ${formatShortDay(s.since!)}`
                        ) : (
                          `gleich seit ${formatShortDay(s.since!)}`
                        )}
                      </>
                    )}
                  </span>
                </span>
                <Sparkline values={s.points.map((p) => (s.reps ? p.totalReps : p.kg))} />
                <ChevronIcon />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="stack-8">
        <h2 className="section-title">Trainings ({history.length})</h2>
        <ul className="exercise-rows">
          {sessions.map((s) => {
            const min = sessionMinutes(s)
            return (
              <li key={s.id}>
                <button type="button" className="exercise-row" onClick={() => onOpenSession(s.id)}>
                  <span className="num">{s.workout}</span>
                  <span className="row-text">
                    <span className="row-name">
                      {formatShortDay(s.startedAt)} · {WORKOUTS[s.workout].name}
                    </span>
                    <span className="row-meta">
                      {doneSetCount(s)} Sätze{min ? ` · ${min} Min.` : ''}
                      {s.knee ? ` · ${KNEE_LABEL[s.knee]}` : ''}
                      {s.note ? ' · Notiz' : ''}
                    </span>
                  </span>
                  <ChevronIcon />
                </button>
              </li>
            )
          })}
        </ul>
        {history.length > 8 && !showAll && (
          <button type="button" className="btn text" onClick={() => setShowAll(true)}>
            Alle {history.length} Trainings zeigen
          </button>
        )}
      </section>
    </>
  )
}

// Kleiner Trend ohne Achsen, nur zur Orientierung in der Liste
function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return null
  const min = Math.min(...values)
  const max = Math.max(...values)
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * 56 + 2},${22 - ((v - min) / (max - min || 1)) * 18}`).join(' ')
  return (
    <svg width="60" height="26" viewBox="0 0 60 26" aria-hidden="true" style={{ flexShrink: 0 }}>
      <polyline points={pts} fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}
