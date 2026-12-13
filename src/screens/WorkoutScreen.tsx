import { useState } from 'react'
import { WORKOUTS, exerciseById } from '../data/exercises'
import { BackIcon, CheckIcon, ChevronIcon, TrendIcon } from '../components/icons'
import {
  currentExerciseIndex,
  doneSetCount,
  formatWeight,
  isExerciseDone,
  progressionFor,
  formatKg,
  totalSetCount,
  type Session,
} from '../lib/session'

type Props = {
  session: Session
  history: Session[]
  onBack: () => void
  onOpen: (idx: number) => void
  onFinish: () => void
}

export function WorkoutScreen({ session, history, onBack, onOpen, onFinish }: Props) {
  const [now] = useState(() => Date.now())
  const current = currentExerciseIndex(session)
  const doneExercises = session.exercises.filter(isExerciseDone).length
  const doneSets = doneSetCount(session)
  const totalSets = totalSetCount(session)
  const minutes = Math.max(0, Math.round((now - session.startedAt) / 60_000))

  return (
    <>
      <button type="button" className="back" onClick={onBack}>
        <BackIcon />
        Start
      </button>
      <header className="stack-4">
        <h1>{WORKOUTS[session.workout].name}</h1>
        <p className="muted">
          {WORKOUTS[session.workout].subtitle} · läuft seit {minutes} Min.
        </p>
      </header>

      <div className="stack-8">
        <div className="progress-labels">
          <span>
            {doneExercises} von {session.exercises.length} Übungen
          </span>
          <span>
            {doneSets} von {totalSets} Sätzen
          </span>
        </div>
        <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={totalSets} aria-valuenow={doneSets} aria-label="Fortschritt">
          <div style={{ width: `${(doneSets / totalSets) * 100}%` }} />
        </div>
      </div>

      <ol className="exercise-rows">
        {session.exercises.map((log, i) => {
          const ex = exerciseById(log.exerciseId)
          const done = isExerciseDone(log)
          const isNow = i === current
          const setsDone = log.sets.filter((s) => s.done).length
          const kg = (log.sets.find((s) => !s.done) ?? log.sets[log.sets.length - 1]).kg
          const meta = log.skipped
            ? log.skipped === 'knee'
              ? 'Wegen des Knies beendet'
              : 'Ausgelassen'
            : isNow && setsDone > 0
            ? `Jetzt · Satz ${setsDone + 1} von ${log.sets.length} · ${formatWeight(ex.id, kg)}`
            : `${ex.sets} × ${ex.reps} · ${formatWeight(ex.id, kg)}`
          const prog = setsDone === 0 ? progressionFor(history, ex) : null
          const canIncrease = prog?.kind === 'increase' && (kg ?? 0) < prog.to
          return (
            <li key={log.exerciseId}>
              <button type="button" className={`exercise-row${isNow ? ' now' : ''}${done ? ' done' : ''}`} onClick={() => onOpen(i)}>
                {log.skipped ? (
                  <span className="num done" aria-label="ausgelassen">
                    –
                  </span>
                ) : done ? (
                  <span className="num done" aria-label="erledigt">
                    <CheckIcon />
                  </span>
                ) : (
                  <span className="num">{i + 1}</span>
                )}
                <span className="row-text">
                  <span className="row-name">{ex.name}</span>
                  <span className="row-meta">
                    {meta}
                    {canIncrease && prog?.kind === 'increase' && (
                      <>
                        {' · '}
                        <span className="badge">
                          <TrendIcon size={13} /> {formatKg(prog.to)} kg
                        </span>
                      </>
                    )}
                  </span>
                </span>
                <ChevronIcon />
              </button>
            </li>
          )
        })}
      </ol>

      <div className="spacer" />
      <button type="button" className={`btn ${current === -1 ? 'primary' : 'secondary'}`} onClick={onFinish}>
        Training beenden
      </button>
    </>
  )
}
