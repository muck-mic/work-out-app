import { useState } from 'react'
import { WORKOUTS, exerciseById } from '../data/exercises'
import { Figure } from '../components/Figure'
import { BackIcon, CheckIcon, ChevronIcon, TrendIcon } from '../components/icons'
import {
  formatKg,
  formatShortDay,
  lastPerformance,
  progressionFor,
  warmupKg,
  weightStep,
  type ExerciseLog,
  type Session,
} from '../lib/session'

type Props = {
  session: Session
  idx: number
  history: Session[]
  onChange: (s: Session) => void
  onBack: () => void
  onGuide: () => void
  onSetDone: (updated: Session) => void
}

export function ExerciseScreen({ session, idx, history, onChange, onBack, onGuide, onSetDone }: Props) {
  const log = session.exercises[idx]
  const ex = exerciseById(log.exerciseId)
  const current = log.sets.findIndex((s) => !s.done)
  const last = lastPerformance(history, ex.id)
  const nextEx = session.exercises[idx + 1] ? exerciseById(session.exercises[idx + 1].exerciseId) : null
  const step = weightStep(ex)
  const warmup = ex.weightMode === 'bodyweight' ? null : warmupKg(ex, log.sets[0].kg)

  const apply = (fn: (l: ExerciseLog) => ExerciseLog): Session => ({
    ...session,
    exercises: session.exercises.map((l, i) => (i === idx ? fn(l) : l)),
  })
  const update = (fn: (l: ExerciseLog) => ExerciseLog) => onChange(apply(fn))

  // Gewicht gilt für diesen und alle folgenden offenen Sätze
  const setKg = (kg: number | null) =>
    update((l) => ({ ...l, sets: l.sets.map((s, i) => (i >= current && !s.done ? { ...s, kg } : s)) }))
  const setReps = (reps: number) =>
    update((l) => ({ ...l, sets: l.sets.map((s, i) => (i === current ? { ...s, reps } : s)) }))
  const toggleDone = (i: number) =>
    update((l) => ({ ...l, sets: l.sets.map((s, j) => (j === i ? { ...s, done: !s.done } : s)) }))

  const cur = current >= 0 ? log.sets[current] : null
  const prog = current === 0 ? progressionFor(history, ex) : null
  const kgUnit = ex.weightMode === 'dumbbell' ? ' kg je Hand' : ' kg'
  const isLastOpenSet = session.exercises.reduce((n, l) => n + l.sets.filter((x) => !x.done).length, 0) === 1

  return (
    <>
      <div className="topbar">
        <button type="button" className="back" onClick={onBack}>
          <BackIcon />
          {WORKOUTS[session.workout].name}
        </button>
        <span className="muted small">
          Übung {idx + 1} von {session.exercises.length}
        </span>
      </div>

      <header className="stack-6">
        <h1>{ex.name}</h1>
        <p className="text-2">
          {ex.sets} × {ex.reps} · Pause 60–90 s
        </p>
      </header>

      <button type="button" className="link-card" onClick={onGuide}>
        <Figure pose={ex.sketch.end} label="" size={44} />
        <span className="row-text">
          <span className="row-name">Anleitung ansehen</span>
          <span className="row-meta">3 Schritte · Skizze Start/Ende</span>
        </span>
        <ChevronIcon />
      </button>

      {last && (
        <p className="muted small">
          Letztes Mal ({formatShortDay(last.date)}):{' '}
          <strong className="strong">
            {ex.weightMode === 'bodyweight' && !last.sets[0].kg ? 'Körpergewicht' : `${formatKg(last.sets[0].kg)} kg`} ·{' '}
            {last.sets.map((s) => s.reps).join(' / ')}
          </strong>
        </p>
      )}

      {prog?.kind === 'increase' && cur && (cur.kg ?? 0) < prog.to && (
        <section className="card progress-hint">
          <TrendIcon />
          <div className="stack-8">
            <p>
              <strong>Zeit zum Steigern:</strong> Letztes Mal alle Sätze mit {ex.reps} Wdh. geschafft. Heute {formatKg(prog.to)}
              {kgUnit} probieren.
            </p>
            <button type="button" className="btn small-btn" onClick={() => setKg(prog.to)}>
              {formatKg(prog.to)}
              {kgUnit} übernehmen
            </button>
          </div>
        </section>
      )}
      {prog?.kind === 'bodyweight' && (
        <section className="card progress-hint">
          <TrendIcon />
          <p>
            <strong>Zeit zum Steigern:</strong> Letztes Mal alle Sätze mit {ex.reps} Wdh. geschafft. {prog.text}
          </p>
        </section>
      )}
      {prog?.kind === 'knee' && (
        <p className="note">Alle Sätze geschafft, aber letztes Mal hat das Knie geschmerzt: Gewicht heute lieber halten statt steigern.</p>
      )}

      <div className="sets">
        <div className="sets-head" aria-hidden="true">
          <span>Satz</span>
          <span>{ex.weightMode === 'dumbbell' ? 'kg je Hand' : ex.weightMode === 'bodyweight' ? 'Zusatz-kg' : 'kg'}</span>
          <span>Wdh.</span>
          <span className="center">OK</span>
        </div>

        {warmup !== null && (
          <div className={`set-row warmup${log.warmupDone ? ' done' : ''}`}>
            <span className="small">Aufwärm.</span>
            <span>{formatKg(warmup)}</span>
            <span>{ex.reps}</span>
            <CheckButton done={log.warmupDone} label="Aufwärmsatz" onClick={() => update((l) => ({ ...l, warmupDone: !l.warmupDone }))} subtle />
          </div>
        )}

        {log.sets.map((s, i) =>
          i === current && cur ? (
            <div key={i} className="set-current">
              <div className="set-current-head">
                <span className="strong">Satz {i + 1}</span>
                <span className="muted small">aktuell</span>
              </div>
              <div className="steppers">
                <Stepper
                  id="kg"
                  label={ex.weightMode === 'dumbbell' ? 'Gewicht je Hand (kg)' : ex.weightMode === 'bodyweight' ? 'Zusatzgewicht (kg)' : 'Gewicht (kg)'}
                  value={cur.kg}
                  decimal
                  onChange={setKg}
                  minus={() => setKg(Math.max(0, (cur.kg ?? 0) - step))}
                  plus={() => setKg((cur.kg ?? 0) + step)}
                  minusLabel={`${formatKg(step)} kg weniger`}
                  plusLabel={`${formatKg(step)} kg mehr`}
                />
                <Stepper
                  id="wdh"
                  label="Wiederholungen"
                  value={cur.reps}
                  onChange={(v) => setReps(v ?? 0)}
                  minus={() => setReps(Math.max(0, cur.reps - 1))}
                  plus={() => setReps(cur.reps + 1)}
                  minusLabel="eine Wiederholung weniger"
                  plusLabel="eine Wiederholung mehr"
                />
              </div>
            </div>
          ) : (
            <div key={i} className={`set-row${s.done ? ' done' : ' open'}`}>
              <span className="strong">{i + 1}</span>
              <span>{formatKg(s.kg)}</span>
              <span>{s.reps}</span>
              <CheckButton done={s.done} label={`Satz ${i + 1}`} onClick={() => toggleDone(i)} />
            </div>
          ),
        )}
      </div>

      <div className="spacer" />
      {cur ? (
        <button
          type="button"
          className="btn primary big"
          disabled={cur.kg === null}
          onClick={() => onSetDone(apply((l) => ({ ...l, sets: l.sets.map((x, j) => (j === current ? { ...x, done: true } : x)) })))}
        >
          {cur.kg === null ? 'Erst Gewicht eintragen' : `Satz ${current + 1} erledigt · ${isLastOpenSet ? 'Training abschließen' : 'Pause starten'}`}
        </button>
      ) : (
        <button type="button" className="btn primary big" onClick={onBack}>
          Übung erledigt · zur Übersicht
        </button>
      )}
      {nextEx && <p className="muted small center">Danach: {nextEx.name}</p>}
    </>
  )
}

function CheckButton({ done, label, onClick, subtle }: { done: boolean; label: string; onClick: () => void; subtle?: boolean }) {
  return (
    <button
      type="button"
      className={`check${done ? ' on' : ''}${subtle ? ' subtle' : ''}`}
      aria-pressed={done}
      aria-label={`${label} ${done ? 'erledigt' : 'als erledigt markieren'}`}
      onClick={onClick}
    >
      {done && <CheckIcon />}
    </button>
  )
}

type StepperProps = {
  id: string
  label: string
  value: number | null
  decimal?: boolean
  onChange: (v: number | null) => void
  minus: () => void
  plus: () => void
  minusLabel: string
  plusLabel: string
}

function Stepper({ id, label, value, decimal, onChange, minus, plus, minusLabel, plusLabel }: StepperProps) {
  return (
    <div className="stepper">
      <label htmlFor={id}>{label}</label>
      <div className="stepper-row">
        <button type="button" aria-label={minusLabel} onClick={minus}>
          −
        </button>
        {/* key: Eingabe neu aufsetzen, wenn sich der Wert über die Tasten ändert */}
        <NumberInput key={String(value)} id={id} value={value} decimal={decimal} onCommit={onChange} />
        <button type="button" aria-label={plusLabel} onClick={plus}>
          +
        </button>
      </div>
    </div>
  )
}

function NumberInput({ id, value, decimal, onCommit }: { id: string; value: number | null; decimal?: boolean; onCommit: (v: number | null) => void }) {
  const [draft, setDraft] = useState(value === null ? '' : formatKg(value))
  const commit = () => {
    const v = parseFloat(draft.replace(',', '.'))
    if (draft.trim() === '') onCommit(null)
    else if (Number.isFinite(v) && v >= 0) onCommit(decimal ? Math.round(v * 100) / 100 : Math.round(v))
    else setDraft(value === null ? '' : formatKg(value))
  }
  return (
    <input
      id={id}
      type="text"
      inputMode={decimal ? 'decimal' : 'numeric'}
      placeholder="–"
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
      onFocus={(e) => e.target.select()}
    />
  )
}
