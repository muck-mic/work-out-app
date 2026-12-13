import { useState } from 'react'
import { WORKOUTS, exerciseById } from '../data/exercises'
import { BackIcon, CheckIcon, TrendIcon } from '../components/icons'
import { doneSetCount, earnedIncrease, formatDay, startOfDay, type Knee, type Session } from '../lib/session'

type Props = {
  session: Session
  onSave: (knee: Knee | undefined, note: string) => void
  onDiscard: () => void
  onBack: () => void
}

const KNEE: { id: Knee; label: string }[] = [
  { id: 'gut', label: 'Gut' },
  { id: 'ziehen', label: 'Leichtes Ziehen' },
  { id: 'schmerz', label: 'Schmerz' },
]

export function FinishScreen({ session, onSave, onDiscard, onBack }: Props) {
  const [now] = useState(() => Date.now())
  // Während des Trainings gemeldet? Dann schon vorausgewählt
  const [knee, setKnee] = useState<Knee | undefined>(session.knee)
  const [note, setNote] = useState('')
  const sets = doneSetCount(session)
  const exercises = session.exercises.filter((e) => e.sets.some((s) => s.done)).length
  const minutes = Math.max(1, Math.round((now - session.startedAt) / 60_000))
  const next = session.workout === 'A' ? 'B' : 'A'
  const earned = session.exercises.filter((l) => earnedIncrease(l, exerciseById(l.exerciseId))).map((l) => exerciseById(l.exerciseId).name)
  const earliest = startOfDay(now) + 2 * 86_400_000

  return (
    <>
      <button type="button" className="back" onClick={onBack}>
        <BackIcon />
        Zurück zum Training
      </button>
      <header className="finish-head">
        <span className="big-check">
          <CheckIcon size={36} />
        </span>
        <h1>{sets ? `${WORKOUTS[session.workout].name} geschafft` : 'Noch kein Satz erledigt'}</h1>
        <p className="muted">{formatDay(session.startedAt)}</p>
      </header>

      <div className="stats">
        <div>
          <span className="stat">{exercises}</span>
          <span className="muted small">Übungen</span>
        </div>
        <div>
          <span className="stat">{sets}</span>
          <span className="muted small">Sätze</span>
        </div>
        <div>
          <span className="stat">{minutes}</span>
          <span className="muted small">Minuten</span>
        </div>
      </div>

      {earned.length > 0 && (
        <section className="card progress-hint">
          <TrendIcon />
          <div className="stack-6">
            <p>
              <strong>Nächstes Mal steigern{knee === 'schmerz' ? ' – erst wenn das Knie wieder ruhig ist' : ''}:</strong>
            </p>
            <p>{earned.join(', ')}</p>
          </div>
        </section>
      )}

      <fieldset className="stack-10 plain-fieldset">
        <legend className="section-title">Wie ging es dem Knie?</legend>
        <div className="three-col">
          {KNEE.map((k) => (
            <button key={k.id} type="button" className={`choice${knee === k.id ? ' on' : ''}`} aria-pressed={knee === k.id} onClick={() => setKnee(knee === k.id ? undefined : k.id)}>
              {k.label}
            </button>
          ))}
        </div>
        {knee === 'schmerz' && <p className="note">Beim nächsten Mal flacher bewegen oder das Gewicht reduzieren.</p>}
      </fieldset>

      <div className="stack-8">
        <label htmlFor="notiz" className="section-title">
          Notiz (optional)
        </label>
        <textarea id="notiz" rows={2} placeholder="z. B. Latzug fühlte sich leicht an" value={note} onChange={(e) => setNote(e.target.value)} />
      </div>

      <section className="card compact">
        <span className="eyebrow muted">Nächstes Training</span>
        <span className="next-text">
          {WORKOUTS[next].name} · frühestens {formatDay(earliest)}
        </span>
        <span className="muted small">Mindestens ein Pausentag dazwischen</span>
      </section>

      <div className="spacer" />
      <button type="button" className="btn primary big" disabled={!sets} onClick={() => onSave(knee, note.trim())}>
        Speichern &amp; fertig
      </button>
      <button
        type="button"
        className="btn text danger"
        onClick={() => {
          if (confirm('Dieses Training verwerfen? Die eingetragenen Sätze gehen verloren.')) onDiscard()
        }}
      >
        Training verwerfen
      </button>
    </>
  )
}
