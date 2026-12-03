import { GENERAL_RULES, WORKOUTS, exercisesFor, type WorkoutId } from '../data/exercises'
import { Figure } from '../components/Figure'
import { ChevronIcon } from '../components/icons'

export function ExerciseList({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <>
      <h1>Übungen</h1>

      <details className="card rules">
        <summary>Grundregeln zum Training</summary>
        <dl>
          {GENERAL_RULES.map((r) => (
            <div key={r.label}>
              <dt>{r.label}</dt>
              <dd>{r.text}</dd>
            </div>
          ))}
        </dl>
      </details>

      {(['A', 'B'] as WorkoutId[]).map((w) => (
        <section key={w} className="stack-8">
          <h2 className="section-title">
            {WORKOUTS[w].name} · {WORKOUTS[w].subtitle}
          </h2>
          <ul className="exercise-rows">
            {exercisesFor(w).map((ex) => (
              <li key={ex.id}>
                <button type="button" className="exercise-row" onClick={() => onOpen(ex.id)}>
                  <Figure pose={ex.sketch.end} label="" size={40} />
                  <span className="row-text">
                    <span className="row-name">{ex.name}</span>
                    <span className="row-meta">
                      {ex.sets} × {ex.reps}
                    </span>
                  </span>
                  <ChevronIcon />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
