import { useMemo, useState } from 'react'
import { WORKOUTS, type Exercise } from '../data/exercises'
import { Figure } from '../components/Figure'
import { useFigureMotion } from '../lib/useFigureMotion'
import { figureData, type Phase } from '../lib/figure'
import { BackIcon, ClockIcon, InfoIcon } from '../components/icons'

type Props = { exercise: Exercise; backLabel: string; onBack: () => void }

const PHASE: Record<Phase, string> = { hin: 'hin · ausatmen', halten: 'halten', zurueck: 'zurück · einatmen', pause: '' }

export function GuideScreen({ exercise: ex, backLabel, onBack }: Props) {
  const tempo = useMemo(() => figureData(ex).tempo, [ex])
  const [playing, setPlaying] = useState(true)
  const { t, phase } = useFigureMotion(tempo, playing)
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
        <button
          type="button"
          className="sketch-anim"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? 'Animation anhalten' : 'Animation abspielen'}
        >
          <Figure exercise={ex} t={t} label={`${ex.name}: von ${ex.sketch.startCaption} zu ${ex.sketch.endCaption}`} size={220} />
        </button>
        <p className="phase" aria-hidden="true">
          {phase ? PHASE[phase] || '\u00a0' : playing ? '\u00a0' : 'angehalten · tippen zum Abspielen'}
        </p>
        <dl className="sketch-captions">
          <div>
            <dt>Start</dt>
            <dd>{ex.sketch.startCaption.replace(/^Start:\s*/, '')}</dd>
          </div>
          <div>
            <dt>Ende</dt>
            <dd>{ex.sketch.endCaption.replace(/^Ende:\s*/, '')}</dd>
          </div>
        </dl>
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
