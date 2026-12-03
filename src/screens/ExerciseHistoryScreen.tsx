import { exerciseById } from '../data/exercises'
import { BackIcon } from '../components/icons'
import { LineChart } from '../components/LineChart'
import { exerciseHistory, measuresReps } from '../lib/history'
import { formatKg, formatShortDay, type Session } from '../lib/session'

type Props = { history: Session[]; exerciseId: string; onBack: () => void; onGuide: () => void }

export function ExerciseHistoryScreen({ history, exerciseId, onBack, onGuide }: Props) {
  const ex = exerciseById(exerciseId)
  const points = exerciseHistory(history, exerciseId)
  const reps = measuresReps(ex, points)
  const unit = reps ? 'Wdh.' : ex.weightMode === 'dumbbell' ? 'kg je Hand' : 'kg'

  return (
    <>
      <button type="button" className="back" onClick={onBack}>
        <BackIcon />
        Verlauf
      </button>
      <header className="stack-4">
        <h1>{ex.name}</h1>
        <p className="muted">
          {points.length} {points.length === 1 ? 'Training' : 'Trainings'} · Ziel {ex.sets} × {ex.reps}
        </p>
      </header>

      <section className="card chart-card">
        <h2 className="card-title">{reps ? 'Wiederholungen gesamt' : `Arbeitsgewicht (${unit})`}</h2>
        {points.length > 1 ? (
          <LineChart
            title={ex.name}
            unit={unit}
            points={points.map((p) => ({ x: p.date, y: reps ? p.totalReps : p.kg, label: formatShortDay(p.date) }))}
          />
        ) : (
          <p className="muted small">Ab dem zweiten Training siehst du hier die Kurve.</p>
        )}
      </section>

      <section className="stack-8">
        <h2 className="section-title">Alle Trainings</h2>
        <table className="history-table">
          <thead>
            <tr>
              <th scope="col">Datum</th>
              <th scope="col">{reps ? 'Zusatz' : 'Gewicht'}</th>
              <th scope="col">Wiederholungen</th>
            </tr>
          </thead>
          <tbody>
            {[...points].reverse().map((p) => (
              <tr key={p.sessionId}>
                <td>{formatShortDay(p.date)}</td>
                <td>{p.kg ? `${formatKg(p.kg)} kg` : '–'}</td>
                <td>
                  {p.reps.join(' / ')}
                  {p.reps.length === ex.sets && p.reps.every((r) => r >= ex.reps) && <span className="badge"> ✓</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <button type="button" className="btn secondary" onClick={onGuide}>
        Anleitung ansehen
      </button>
    </>
  )
}
