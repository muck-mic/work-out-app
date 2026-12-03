import { WORKOUTS, exerciseById } from '../data/exercises'
import { BackIcon } from '../components/icons'
import { sessionMinutes } from '../lib/history'
import { doneSetCount, formatDay, formatKg, type Session } from '../lib/session'

type Props = { session: Session; onBack: () => void; onDelete: () => void }

const KNEE = { gut: 'gut', ziehen: 'leichtes Ziehen', schmerz: 'Schmerz' } as const
const time = new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit' })

export function SessionDetailScreen({ session: s, onBack, onDelete }: Props) {
  const min = sessionMinutes(s)
  return (
    <>
      <button type="button" className="back" onClick={onBack}>
        <BackIcon />
        Verlauf
      </button>
      <header className="stack-4">
        <h1>{WORKOUTS[s.workout].name}</h1>
        <p className="muted">
          {formatDay(s.startedAt)} · {time.format(s.startedAt)} Uhr
        </p>
      </header>

      <section className="stats">
        <div>
          <span className="stat">{doneSetCount(s)}</span>
          <span className="muted small">Sätze</span>
        </div>
        <div>
          <span className="stat">{min ?? '–'}</span>
          <span className="muted small">Minuten</span>
        </div>
        <div>
          <span className={s.knee ? 'stat word-stat' : 'stat'}>{s.knee ? KNEE[s.knee] : '–'}</span>
          <span className="muted small">Knie</span>
        </div>
      </section>

      {s.note && (
        <section className="card compact">
          <span className="eyebrow muted">Notiz</span>
          <p>{s.note}</p>
        </section>
      )}

      <ul className="stack-8">
        {s.exercises.map((log) => {
          const ex = exerciseById(log.exerciseId)
          const done = log.sets.filter((x) => x.done)
          return (
            <li key={log.exerciseId} className="card compact">
              <span className="row-name">{ex.name}</span>
              <span className="row-meta">
                {done.length
                  ? done.map((x) => (x.kg ? `${formatKg(x.kg)} kg × ${x.reps}` : `${x.reps} Wdh.`)).join(' · ')
                  : 'nicht gemacht'}
              </span>
            </li>
          )
        })}
      </ul>

      <button
        type="button"
        className="btn text danger"
        onClick={() => {
          if (confirm('Dieses Training endgültig löschen? Das lässt sich nicht rückgängig machen (außer über eine Sicherung).')) onDelete()
        }}
      >
        Training löschen
      </button>
    </>
  )
}
