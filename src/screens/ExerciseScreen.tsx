import { useEffect, useRef, useState, type ReactNode } from 'react'
import { GENERAL_RULES, WORKOUTS, exerciseById, type Exercise } from '../data/exercises'
import { Figure } from '../components/Figure'
import { BackIcon, CheckIcon, ChevronIcon, ClockIcon, InfoIcon, TrendIcon } from '../components/icons'
import {
  REPS_LIMITS,
  formatKg,
  formatShortDay,
  formatWeight,
  kgAtLeast,
  kgLimits,
  kneeAtLeast,
  lastPerformance,
  progressionFor,
  warmupKg,
  weightStep,
  type ExerciseLog,
  type Session,
  type SetLog,
} from '../lib/session'

type Props = {
  session: Session
  idx: number
  history: Session[]
  rest: { until: number; total: number } | null
  onOpenRest: () => void
  onChange: (s: Session) => void
  onBack: () => void
  onGuide: () => void
  onSetDone: (updated: Session) => void
  onSkip: (updated: Session) => void
}

const inRange = (v: number, { min, max }: { min: number; max: number }) => v >= min && v <= max

const KNEE_RULE = GENERAL_RULES.find((r) => r.label === 'Knie-Regel')?.text ?? ''

export function ExerciseScreen({ session, idx, history, rest, onOpenRest, onChange, onBack, onGuide, onSetDone, onSkip }: Props) {
  const log = session.exercises[idx]
  const ex = exerciseById(log.exerciseId)
  const current = log.sets.findIndex((s) => !s.done)
  const last = lastPerformance(history, ex.id)
  const nextEx = session.exercises[idx + 1] ? exerciseById(session.exercises[idx + 1].exerciseId) : null
  const kgRange = kgLimits(ex)
  const warmup = ex.weightMode === 'bodyweight' ? null : warmupKg(ex, log.sets[0].kg)
  // Erledigter Satz, der gerade korrigiert wird
  const [editing, setEditing] = useState<number | null>(null)
  const [kneePanel, setKneePanel] = useState(false)
  // Kurze Bestätigung, wenn der Aufwärmsatz gerade abgehakt wurde
  const [warmupFlash, setWarmupFlash] = useState(false)
  useEffect(() => {
    if (!warmupFlash) return
    const t = setTimeout(() => setWarmupFlash(false), 700)
    return () => clearTimeout(t)
  }, [warmupFlash])
  const kneeHint = ex.hints.find((h) => h.label === 'Knie-Hinweis')?.text
  // „Beinbeuger (Maschine)“: Klammerzusatz in die Zeile darunter, damit der Titel nicht umbricht
  const [, title, extra] = ex.name.match(/^(.*?)\s*\((.+)\)$/) ?? [null, ex.name, null]
  const setText = (kg: number | null, reps: number) => `${formatWeight(ex.id, kg)} · ${reps} Wdh.`

  // Auf dem iPhone hat die Zahlentastatur keine Eingabetaste: Tippen daneben schließt sie
  useEffect(() => {
    const close = (e: PointerEvent) => {
      const el = document.activeElement
      if (el instanceof HTMLInputElement && !(e.target instanceof HTMLInputElement)) el.blur()
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [])

  const apply = (fn: (l: ExerciseLog) => ExerciseLog): Session => ({
    ...session,
    exercises: session.exercises.map((l, i) => (i === idx ? fn(l) : l)),
  })
  const update = (fn: (l: ExerciseLog) => ExerciseLog) => onChange(apply(fn))
  const patchSet = (i: number, patch: Partial<SetLog>) =>
    update((l) => ({ ...l, sets: l.sets.map((s, j) => (j === i ? { ...s, ...patch } : s)) }))

  // Gewicht gilt für diesen und alle folgenden offenen Sätze
  const setKg = (kg: number | null) =>
    update((l) => ({ ...l, sets: l.sets.map((s, i) => (i >= current && !s.done ? { ...s, kg } : s)) }))

  const cur = current >= 0 ? log.sets[current] : null
  const prog = current === 0 ? progressionFor(history, ex) : null
  const kgUnit = ex.weightMode === 'dumbbell' ? ' kg je Hand' : ' kg'
  const isLastOpenSet = session.exercises.reduce((n, l) => n + l.sets.filter((x) => !x.done).length, 0) === 1

  const kgOk = cur !== null && cur.kg !== null && inRange(cur.kg, kgRange)
  const repsOk = cur !== null && inRange(cur.reps, REPS_LIMITS)
  const ctaLabel = !cur
    ? ''
    : cur.kg === null
      ? 'Erst Gewicht eintragen'
      : !kgOk
        ? 'Gewicht prüfen'
        : !repsOk
          ? 'Wiederholungen prüfen'
          : `Satz ${current + 1} erledigt · ${isLastOpenSet ? 'Training abschließen' : 'Pause starten'}`

  // Vergleich mit dem gleichen Satz vom letzten Mal, um Tippfehler zu bemerken
  const lastKg = last ? (last.sets[current]?.kg ?? last.sets[0].kg) : null
  const bigJump = cur?.kg != null && kgOk && lastKg != null && lastKg > 0 && Math.abs(cur.kg - lastKg) / lastKg > 0.3

  const step = ex.weightMode === 'bodyweight' ? 0 : weightStep(ex)
  // „Leichter weiter“: offene Sätze um rund 20 % leichter, auf die Gewichtsstufe gerundet
  const lighterKg = cur?.kg && step ? kgAtLeast(ex, Math.round((cur.kg * 0.8) / step) * step) : null
  const goLighter = () => {
    setKneePanel(false)
    onChange({
      ...apply((l) => ({ ...l, sets: l.sets.map((s) => (!s.done ? { ...s, kg: lighterKg } : s)) })),
      knee: kneeAtLeast(session.knee, 'ziehen'),
    })
  }
  const skip = (why: 'skip' | 'knee') =>
    onSkip({
      ...apply((l) => ({ ...l, skipped: why })),
      ...(why === 'knee' ? { knee: kneeAtLeast(session.knee, 'schmerz') } : {}),
    })

  // Ungültig: Knopf sieht gesperrt aus, springt beim Tippen aber ins falsche Feld
  const focusProblem = () => document.getElementById(!kgOk ? 'cur-kg' : 'cur-wdh')?.focus()

  // Aufwärmsatz kommt zuerst; wer ohne Aufwärmen anfängt, sieht ihn danach nicht mehr als offen
  const warmupPending =
    warmup !== null && !!cur && !log.skipped && !log.warmupDone && !log.warmupSkipped && !log.sets.some((s) => s.done)
  const showWarmup = warmup !== null && (warmupPending || log.warmupDone)

  const finishSet = () => {
    setEditing(null)
    onSetDone(apply((l) => ({ ...l, sets: l.sets.map((x, j) => (j === current ? { ...x, done: true } : x)) })))
  }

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
        <h1 className="exercise-title">{title}</h1>
        <p className="text-2">
          {extra && `${extra} · `}
          {ex.sets} × {ex.reps} · 90 s Pause
        </p>
      </header>

      <button type="button" className="link-card" onClick={onGuide}>
        <Figure exercise={ex} size={44} />
        <span className="row-text">
          <span className="row-name">Anleitung ansehen</span>
          <span className="row-meta">{ex.sketch.title}</span>
        </span>
        <ChevronIcon />
      </button>

      {kneeHint && (
        <section className="card tip knee-tip">
          <InfoIcon />
          <p>
            <strong>Knie:</strong> {kneeHint}
          </p>
        </section>
      )}

      {log.skipped && (
        <p className="note">
          {log.skipped === 'knee' ? 'Wegen des Knies beendet. ' : 'Ausgelassen. '}
          {log.sets.some((s) => s.done) ? 'Die erledigten Sätze bleiben gespeichert.' : ''}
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
        {showWarmup && (
          <div
            className={`set-row warmup${log.warmupDone ? ' done' : ' now'}${warmupFlash ? ' just-done' : ''}`}
            role="group"
            aria-label={`Aufwärmsatz: ${setText(warmup, ex.reps)}, ${log.warmupDone ? 'erledigt' : 'als Nächstes'}`}
          >
            <span className="small" aria-hidden="true">
              Aufwärmen
            </span>
            <span aria-hidden="true">{setText(warmup, ex.reps)}</span>
            {log.warmupDone ? (
              <CheckButton done label="Aufwärmsatz" onClick={() => update((l) => ({ ...l, warmupDone: false }))} subtle />
            ) : (
              <span />
            )}
          </div>
        )}

        {log.sets.map((s, i) => {
          if (i === current && cur && !log.skipped)
            return (
              <div
                key={i}
                className={`set-current${warmupPending ? ' later' : ''}`}
                role="group"
                aria-label={`Satz ${i + 1}, ${warmupPending ? 'nach dem Aufwärmen' : 'aktuell'}`}
              >
                <div className="set-current-head">
                  <span className="strong">Satz {i + 1}</span>
                  <span className="muted small">{warmupPending ? 'danach' : 'aktuell'}</span>
                </div>
                {last?.sets[i] && (
                  <p className="field-note muted">
                    Letztes Mal ({formatShortDay(last.date)}): {setText(last.sets[i].kg, last.sets[i].reps)}
                  </p>
                )}
                <SetSteppers idBase="cur" ex={ex} set={cur} onKg={setKg} onReps={(reps) => patchSet(i, { reps })} />
                {bigJump && (
                  <p className="field-note" role="status">
                    Deutlich {cur.kg! > lastKg! ? 'mehr' : 'weniger'} als letztes Mal ({formatKg(lastKg)} kg). Vertippt?
                  </p>
                )}
              </div>
            )
          if (s.done && editing === i)
            return (
              <div key={i} className="set-current editing">
                <div className="set-current-head">
                  <span className="strong">Satz {i + 1} korrigieren</span>
                  <span className="muted small">erledigt</span>
                </div>
                <SetSteppers idBase={`set${i}`} ex={ex} set={s} onKg={(kg) => patchSet(i, { kg })} onReps={(reps) => patchSet(i, { reps })} />
                <div className="two-col">
                  <button
                    type="button"
                    className="btn secondary"
                    onClick={() => {
                      patchSet(i, { done: false })
                      setEditing(null)
                    }}
                  >
                    Wieder offen
                  </button>
                  <button
                    type="button"
                    className="btn secondary"
                    disabled={s.kg === null || !inRange(s.kg, kgRange) || !inRange(s.reps, REPS_LIMITS)}
                    onClick={() => setEditing(null)}
                  >
                    Fertig
                  </button>
                </div>
              </div>
            )
          if (s.done)
            return (
              <button
                key={i}
                type="button"
                className="set-row done"
                aria-label={`Satz ${i + 1}: ${setText(s.kg, s.reps)}, erledigt. Korrigieren`}
                onClick={() => setEditing(i)}
              >
                <span className="strong">Satz {i + 1}</span>
                <span>{setText(s.kg, s.reps)}</span>
                <span className="check on" aria-hidden="true">
                  <CheckIcon />
                </span>
              </button>
            )
          // Spätere Sätze sind nur Vorschau: abgehakt wird immer über den großen Knopf
          return (
            <div
              key={i}
              className="set-row open"
              role="group"
              aria-label={`Satz ${i + 1}, offen: ${setText(s.kg, s.reps)}${last?.sets[i] ? `, letztes Mal ${setText(last.sets[i].kg, last.sets[i].reps)}` : ''}`}
            >
              <span className="strong" aria-hidden="true">
                Satz {i + 1}
              </span>
              <span className="set-values" aria-hidden="true">
                {setText(s.kg, s.reps)}
                {last?.sets[i] && <span className="set-last">zuletzt {setText(last.sets[i].kg, last.sets[i].reps)}</span>}
              </span>
              <span />
            </div>
          )
        })}
      </div>

      <div className="spacer" />
      {rest && <RestPill until={rest.until} onOpen={onOpenRest} />}
      {kneePanel && cur && !log.skipped && (
        <section className="card knee-panel" aria-labelledby="knee-title">
          <p id="knee-title" className="strong">Knie meldet sich</p>
          <p className="small text-2">{KNEE_RULE}</p>
          <div className="stack-8">
            {lighterKg !== null && lighterKg < (cur.kg ?? 0) && (
              <button type="button" className="btn secondary" onClick={goLighter}>
                Leichter weiter mit {formatKg(lighterKg)}{kgUnit}
              </button>
            )}
            <button type="button" className="btn secondary" onClick={() => skip('knee')}>
              Übung beenden
            </button>
          </div>
        </section>
      )}
      {log.skipped ? (
        <div className="two-col">
          <button type="button" className="btn secondary" onClick={() => update((l) => ({ ...l, skipped: undefined }))}>
            Doch machen
          </button>
          <button type="button" className="btn primary" onClick={onBack}>
            Zur Übersicht
          </button>
        </div>
      ) : warmupPending ? (
        <button
          type="button"
          className="btn primary big"
          onClick={() => {
            setWarmupFlash(true)
            update((l) => ({ ...l, warmupDone: true }))
          }}
        >
          Aufwärmsatz erledigt
        </button>
      ) : cur ? (
        <button
          type="button"
          className={`btn primary big${kgOk && repsOk ? '' : ' blocked'}`}
          aria-disabled={!kgOk || !repsOk}
          onClick={kgOk && repsOk ? finishSet : focusProblem}
        >
          {ctaLabel}
        </button>
      ) : (
        <button type="button" className="btn primary big" onClick={onBack}>
          Übung erledigt · zur Übersicht
        </button>
      )}
      {nextEx && <p className="muted small center">Danach: {nextEx.name}</p>}
      {cur && !log.skipped && (
        <div className="quiet-actions">
          {warmupPending && (
            <button type="button" className="btn text" onClick={() => update((l) => ({ ...l, warmupSkipped: true }))}>
              Ohne Aufwärmen
            </button>
          )}
          <button type="button" className="btn text" onClick={() => skip('skip')}>
            Übung auslassen
          </button>
          <button type="button" className="btn text knee" aria-expanded={kneePanel} onClick={() => setKneePanel((o) => !o)}>
            Knie meldet sich
          </button>
        </div>
      )}
    </>
  )
}

function SetSteppers({
  idBase,
  ex,
  set,
  onKg,
  onReps,
}: {
  idBase: string
  ex: Exercise; set: SetLog; onKg: (kg: number | null) => void; onReps: (r: number) => void }) {
  const step = weightStep(ex)
  const kgRange = kgLimits(ex)
  const kgBad = set.kg !== null && !inRange(set.kg, kgRange)
  const repsBad = !inRange(set.reps, REPS_LIMITS)
  const clampKg = (v: number) => Math.min(kgRange.max, Math.max(kgRange.min, v))
  const clampReps = (v: number) => Math.min(REPS_LIMITS.max, Math.max(REPS_LIMITS.min, v))
  return (
    <div className="steppers">
      <Stepper
        id={`${idBase}-kg`}
        label={ex.weightMode === 'dumbbell' ? 'Je Hand (kg)' : ex.weightMode === 'bodyweight' ? 'Zusatz (kg)' : 'Gewicht (kg)'}
        value={set.kg}
        decimal
        invalid={kgBad}
        onChange={onKg}
        minus={() => onKg(clampKg((set.kg ?? 0) - step))}
        plus={() => onKg(clampKg((set.kg ?? 0) + step))}
        minusLabel={`${formatKg(step)} kg weniger`}
        plusLabel={`${formatKg(step)} kg mehr`}
      />
      {kgBad && (
        <p className="field-note" role="alert">
          Gewicht zwischen {formatKg(kgRange.min)} und {formatKg(kgRange.max)} kg eintragen.
        </p>
      )}
      <Stepper
        id={`${idBase}-wdh`}
        label="Wiederholungen"
        value={set.reps}
        invalid={repsBad}
        onChange={(v) => v !== null && onReps(v)}
        minus={() => onReps(clampReps(set.reps - 1))}
        plus={() => onReps(clampReps(set.reps + 1))}
        minusLabel="eine Wiederholung weniger"
        plusLabel="eine Wiederholung mehr"
      />
      {repsBad && (
        <p className="field-note" role="alert">
          {REPS_LIMITS.min} bis {REPS_LIMITS.max} Wiederholungen eintragen.
        </p>
      )}
    </div>
  )
}

function RestPill({ until, onOpen }: { until: number; onOpen: () => void }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(t)
  }, [])
  const remaining = Math.max(0, Math.ceil((until - now) / 1000))
  const time = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`
  return (
    <button type="button" className={`rest-pill${remaining === 0 ? ' over' : ''}`} onClick={onOpen}>
      <ClockIcon size={18} />
      <span>{remaining === 0 ? 'Pause vorbei' : 'Pause läuft'}</span>
      {remaining > 0 && <span className="rest-pill-time">{time}</span>}
      <ChevronIcon />
    </button>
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

// Gedrückt halten zählt weiter und wird dabei schneller (80 kg in gut 2 s statt 32 Tipps)
function RepeatButton({ label, onStep, children }: { label: string; onStep: () => void; children: ReactNode }) {
  const latest = useRef(onStep)
  useEffect(() => {
    latest.current = onStep
  })
  const timer = useRef<number | undefined>(undefined)
  const stop = () => window.clearTimeout(timer.current)
  useEffect(() => stop, [])

  const start = () => {
    stop()
    latest.current()
    let delay = 140
    const tick = () => {
      latest.current()
      delay = Math.max(45, delay * 0.88)
      timer.current = window.setTimeout(tick, delay)
    }
    timer.current = window.setTimeout(tick, 420)
  }

  return (
    <button
      type="button"
      className="repeat"
      aria-label={label}
      onPointerDown={(e) => {
        if (e.button !== 0) return
        try {
          e.currentTarget.setPointerCapture(e.pointerId)
        } catch {
          // ohne Capture endet das Zählen spätestens beim Loslassen
        }
        start()
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onLostPointerCapture={stop}
      onContextMenu={(e) => e.preventDefault()}
      // Tastatur (Enter/Leertaste) löst nur einen Klick ohne Zeiger aus
      onClick={(e) => e.detail === 0 && onStep()}
    >
      {children}
    </button>
  )
}

type StepperProps = {
  id: string
  label: string
  value: number | null
  decimal?: boolean
  invalid?: boolean
  onChange: (v: number | null) => void
  minus: () => void
  plus: () => void
  minusLabel: string
  plusLabel: string
}

function Stepper({ id, label, value, decimal, invalid, onChange, minus, plus, minusLabel, plusLabel }: StepperProps) {
  return (
    <div className="stepper">
      <label htmlFor={id}>{label}</label>
      <div className="stepper-row">
        <RepeatButton label={minusLabel} onStep={minus}>
          −
        </RepeatButton>
        <NumberInput id={id} value={value} decimal={decimal} invalid={invalid} onCommit={onChange} />
        <RepeatButton label={plusLabel} onStep={plus}>
          +
        </RepeatButton>
      </div>
    </div>
  )
}

const parseNum = (text: string) => parseFloat(text.replace(',', '.'))

// Jede gültige Eingabe zählt sofort, damit der große Knopf beim Tippen schon stimmt.
function NumberInput({
  id,
  value,
  decimal,
  invalid,
  onCommit,
}: {
  id: string
  value: number | null
  decimal?: boolean
  invalid?: boolean
  onCommit: (v: number | null) => void
}) {
  const shown = value === null ? '' : formatKg(value)
  const [draft, setDraft] = useState(shown)
  const [prev, setPrev] = useState(value)
  // Wert von außen geändert (Plus/Minus, „übernehmen“): Feld nachziehen
  if (value !== prev) {
    setPrev(value)
    const typed = draft.trim() === '' ? null : parseNum(draft)
    if (typed !== value) setDraft(shown)
  }

  const change = (text: string) => {
    setDraft(text)
    if (text.trim() === '') return onCommit(null)
    const v = parseNum(text)
    if (Number.isFinite(v) && v >= 0) onCommit(decimal ? Math.round(v * 100) / 100 : Math.round(v))
  }

  return (
    <input
      id={id}
      type="text"
      inputMode={decimal ? 'decimal' : 'numeric'}
      enterKeyHint="done"
      placeholder={decimal ? 'kg' : 'Wdh.'}
      aria-invalid={invalid || undefined}
      value={draft}
      onChange={(e) => change(e.target.value)}
      // Unlesbares („abc“) beim Verlassen auf den letzten gültigen Wert zurücksetzen
      onBlur={() => setDraft(shown)}
      onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
      onFocus={(e) => e.target.select()}
    />
  )
}
