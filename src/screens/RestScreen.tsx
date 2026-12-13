import { useEffect, useState } from 'react'
import { exerciseById } from '../data/exercises'
import { BackIcon, WindIcon } from '../components/icons'
import { formatWeight, type Session } from '../lib/session'

type Props = {
  session: Session
  idx: number // Übung, deren Satz gerade erledigt wurde
  until: number
  total: number
  onAdjust: (deltaSeconds: number) => void
  onDone: () => void
  onBack: () => void
}

const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`

export function RestScreen({ session, idx, until, total, onAdjust, onDone, onBack }: Props) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(t)
  }, [])

  // Der Ton am Ende kommt aus App.tsx, damit er auch auf anderen Bildschirmen klingt
  const remaining = Math.max(0, Math.ceil((until - now) / 1000))

  const log = session.exercises[idx]
  const ex = exerciseById(log.exerciseId)
  const done = log.sets.filter((s) => s.done).length
  const nextSet = log.sets.find((s) => !s.done)
  const nextLog = nextSet ? log : session.exercises.find((l, i) => i > idx && l.sets.some((s) => !s.done))
  const nextText = nextSet
    ? `Satz ${done + 1} · ${formatWeight(ex.id, nextSet.kg)} × ${nextSet.reps}`
    : nextLog
      ? exerciseById(nextLog.exerciseId).name
      : 'Training abschließen'

  const r = 110
  const circ = 2 * Math.PI * r
  const fraction = total > 0 ? Math.min(1, remaining / total) : 0

  return (
    <div className={`rest${remaining === 0 ? ' over' : ''}`}>
      {/* Für VoiceOver: nur die wichtigen Momente ansagen, nicht jede Sekunde */}
      <p className="sr-only" aria-live="assertive">
        {remaining === 0 ? 'Pause vorbei. Weiter geht’s.' : remaining <= 10 ? 'Noch 10 Sekunden Pause.' : ''}
      </p>
      <div className="topbar">
        <button type="button" className="back" onClick={onBack}>
          <BackIcon />
          {ex.name}
        </button>
        <span className="muted small">
          Satz {done} von {log.sets.length} erledigt
        </span>
      </div>

      <p className="eyebrow muted rest-label">{remaining === 0 ? 'Weiter geht’s' : 'Pause'}</p>
      <div className="ring">
        <svg width="260" height="260" viewBox="0 0 260 260" role="img" aria-label={`Noch ${fmt(remaining)} Minuten`}>
          <circle cx="130" cy="130" r={r} fill="none" stroke="#23272f" strokeWidth="14" />
          <circle
            cx="130"
            cy="130"
            r={r}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="14"
            strokeLinecap="round"
            // runde Enden ließen bei 0:00 einen Punkt stehen
            strokeOpacity={fraction > 0 ? 1 : 0}
            strokeDasharray={circ}
            strokeDashoffset={circ * (1 - fraction)}
            transform="rotate(-90 130 130)"
            style={{ transition: 'stroke-dashoffset 0.25s linear' }}
          />
        </svg>
        <div className="ring-text">
          <span className="ring-time">{fmt(remaining)}</span>
          <span className="muted small">von {fmt(total)}</span>
        </div>
      </div>

      <div className="two-col">
        <button type="button" className="btn secondary" onClick={() => onAdjust(-15)}>
          −15 s
        </button>
        <button type="button" className="btn secondary" onClick={() => onAdjust(15)}>
          +15 s
        </button>
      </div>

      <section className="card compact">
        <span className="eyebrow muted">Als Nächstes</span>
        <span className="next-text">{nextText}</span>
      </section>

      <section className="tip plain">
        <WindIcon />
        <p>
          <strong>Atmung:</strong> Bei der Anstrengung ausatmen, beim Zurückführen einatmen. Nie die Luft anhalten.
        </p>
      </section>

      <div className="spacer" />
      <button type="button" className="btn primary big" onClick={onDone}>
        {remaining === 0 ? 'Weiter' : 'Pause beenden · weiter'}
      </button>
    </div>
  )
}
