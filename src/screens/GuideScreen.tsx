import { WORKOUTS, type Exercise } from '../data/exercises'
import { Figure } from '../components/Figure'
import { BackIcon, ClockIcon, InfoIcon } from '../components/icons'

type Props = { exercise: Exercise; backLabel: string; onBack: () => void }

export function GuideScreen({ exercise: ex, backLabel, onBack }: Props) {
  return (
    <>
      <button type="button" className="back" onClick={onBack}>
        <BackIcon />
        {backLabel}
      </button>
      <header className="stack-8">
        <h1>{ex.name}</h1>
        <div className="chips">
          <span className="chip">{WORKOUTS[ex.workout].name}</span>
          <span className="chip">
            {ex.sets} × {ex.reps}
          </span>
        </div>
      </header>

      <figure className="card sketch">
        <p className="sketch-title">{ex.sketch.title}</p>
        <div className="two-col">
          <div className="pose">
            <Figure pose={ex.sketch.start} label={ex.sketch.startCaption} />
            <span>{ex.sketch.startCaption}</span>
          </div>
          <div className="pose">
            <Figure pose={ex.sketch.end} label={ex.sketch.endCaption} />
            <span>{ex.sketch.endCaption}</span>
          </div>
        </div>
        <figcaption className="muted small center">{ex.sketch.view}</figcaption>
      </figure>

      <ol className="steps">
        {ex.steps.map((s, i) => (
          <li key={i}>
            <span className="step-num">{i + 1}</span>
            <span>{s}</span>
          </li>
        ))}
      </ol>

      {ex.hints.map((h) => (
        <section key={h.label} className="card tip">
          <InfoIcon />
          <p>
            <strong>{h.label}:</strong> {h.text}
          </p>
        </section>
      ))}

      <section className="card tip">
        <ClockIcon />
        <p>
          <strong>Tempo:</strong>{' '}
          {ex.id === 'stuhl' ? 'Zügig hoch, 3 Sekunden langsam hinsetzen.' : 'Etwa 2 Sekunden hin, 2–3 Sekunden zurück.'}
        </p>
      </section>
    </>
  )
}
