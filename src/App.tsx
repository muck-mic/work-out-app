import { useEffect, useState, type ReactNode } from 'react'
import { exerciseById, type WorkoutId } from './data/exercises'
import { ArchiveIcon, BarbellIcon, ChartIcon, ListIcon } from './components/icons'
import { deleteSession, loadSessions, requestPersistentStorage, saveSession } from './lib/db'
import { beep, keepScreenOn, unlockAudio } from './lib/device'
import {
  createSession,
  currentExerciseIndex,
  loadActive,
  loadRestUntil,
  storeActive,
  storeRestUntil,
  type Session,
} from './lib/session'
import { Home } from './screens/Home'
import { WorkoutScreen } from './screens/WorkoutScreen'
import { ExerciseScreen } from './screens/ExerciseScreen'
import { RestScreen } from './screens/RestScreen'
import { GuideScreen } from './screens/GuideScreen'
import { FinishScreen } from './screens/FinishScreen'
import { ExerciseList } from './screens/ExerciseList'
import { DataScreen } from './screens/DataScreen'
import { HistoryScreen } from './screens/HistoryScreen'
import { ExerciseHistoryScreen } from './screens/ExerciseHistoryScreen'
import { SessionDetailScreen } from './screens/SessionDetailScreen'
import { backupDue } from './lib/backup'

const REST_SECONDS = 90

type View =
  | { name: 'home' }
  | { name: 'list' }
  | { name: 'data' }
  | { name: 'history' }
  | { name: 'exerciseHistory'; id: string }
  | { name: 'session'; id: string }
  | { name: 'workout' }
  | { name: 'exercise'; idx: number }
  | { name: 'rest'; idx: number }
  | { name: 'guide'; id: string; back: View; backLabel: string }
  | { name: 'finish' }

export default function App() {
  const [history, setHistory] = useState<Session[]>([])
  const [active, setActiveState] = useState<Session | null>(loadActive)
  // idx: Übung, deren Satz die Pause ausgelöst hat
  const [rest, setRest] = useState<{ until: number; total: number; idx: number } | null>(() => {
    const until = loadRestUntil()
    const s = loadActive()
    // Eine Pause, die schon länger vorbei ist, nicht wieder aufmachen
    const stale = until !== null && until < Date.now() - 5 * 60_000
    return until && s && !stale ? { until, total: REST_SECONDS, idx: Math.max(0, lastTouchedIndex(s)) } : null
  })
  // Hat iOS die App zwischen zwei Sätzen beendet, geht es direkt dort weiter
  const [view, setView] = useState<View>(() => (active ? resumeView(active, rest) : { name: 'home' }))

  // Ton am Ende der Pause, egal auf welchem Bildschirm man gerade ist
  const restUntil = rest?.until
  useEffect(() => {
    if (!restUntil) return
    const wait = restUntil - Date.now()
    if (wait <= 0) return
    const t = setTimeout(beep, wait)
    return () => clearTimeout(t)
  }, [restUntil])

  useEffect(() => {
    requestPersistentStorage()
    loadSessions().then(setHistory, () => setHistory([]))
  }, [])

  useEffect(() => {
    keepScreenOn(!!active && ['workout', 'exercise', 'rest', 'finish', 'guide'].includes(view.name))
  }, [active, view.name])

  // Beim Wechsel der Ansicht nach oben scrollen
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [view])

  const setActive = (s: Session | null) => {
    setActiveState(s)
    storeActive(s)
  }

  const startRest = (seconds: number, idx: number) => {
    const until = Date.now() + seconds * 1000
    setRest({ until, total: seconds, idx })
    storeRestUntil(until)
  }
  const clearRest = () => {
    setRest(null)
    storeRestUntil(null)
  }

  const start = (w: WorkoutId) => {
    unlockAudio()
    const s = createSession(w, history)
    setActive(s)
    setView({ name: 'exercise', idx: 0 })
  }

  const goToCurrent = (s: Session) => {
    const idx = currentExerciseIndex(s)
    setView(idx === -1 ? { name: 'finish' } : { name: 'exercise', idx })
  }

  let showTabs = view.name === 'list' || view.name === 'data' || view.name === 'history'
  const reloadHistory = () => loadSessions().then(setHistory, () => setHistory([]))
  const guide = (id: string, back: View, backLabel: string) => setView({ name: 'guide', id, back, backLabel })

  let content: ReactNode
  const detailSession = view.name === 'session' ? history.find((s) => s.id === view.id) : undefined
  if (view.name === 'history') {
    content = (
      <HistoryScreen
        history={history}
        onOpenExercise={(id) => setView({ name: 'exerciseHistory', id })}
        onOpenSession={(id) => setView({ name: 'session', id })}
      />
    )
  } else if (view.name === 'exerciseHistory') {
    content = (
      <ExerciseHistoryScreen
        history={history}
        exerciseId={view.id}
        onBack={() => setView({ name: 'history' })}
        onGuide={() => guide(view.id, view, exerciseById(view.id).name)}
      />
    )
  } else if (view.name === 'session' && detailSession) {
    content = (
      <SessionDetailScreen
        session={detailSession}
        onBack={() => setView({ name: 'history' })}
        onDelete={async () => {
          try {
            await deleteSession(detailSession.id)
          } catch {
            alert('Löschen hat nicht geklappt.')
            return
          }
          setHistory((h) => h.filter((s) => s.id !== detailSession.id))
          setView({ name: 'history' })
        }}
      />
    )
  } else if (view.name === 'data') {
    content = <DataScreen history={history} onRestored={reloadHistory} />
  } else if (view.name === 'list') {
    content = <ExerciseList onOpen={(id) => guide(id, { name: 'list' }, 'Übungen')} />
  } else if (view.name === 'guide') {
    content = <GuideScreen exercise={exerciseById(view.id)} backLabel={view.backLabel} onBack={() => setView(view.back)} />
  } else if (active && view.name === 'workout') {
    content = (
      <WorkoutScreen
        session={active}
        history={history}
        onBack={() => setView({ name: 'home' })}
        onOpen={(idx) => setView({ name: 'exercise', idx })}
        onFinish={() => setView({ name: 'finish' })}
      />
    )
  } else if (active && view.name === 'exercise') {
    const idx = view.idx
    content = (
      <ExerciseScreen
        key={idx}
        session={active}
        idx={idx}
        history={history}
        rest={rest}
        onOpenRest={() => rest && setView({ name: 'rest', idx: rest.idx })}
        onChange={setActive}
        onBack={() => setView({ name: 'workout' })}
        onGuide={() => guide(active.exercises[idx].exerciseId, view, exerciseById(active.exercises[idx].exerciseId).name)}
        onSkip={(updated) => {
          setActive(updated)
          goToCurrent(updated)
        }}
        onSetDone={(updated) => {
          unlockAudio()
          setActive(updated)
          if (currentExerciseIndex(updated) === -1) {
            clearRest()
            setView({ name: 'finish' })
          } else {
            startRest(REST_SECONDS, idx)
            setView({ name: 'rest', idx })
          }
        }}
      />
    )
  } else if (active && view.name === 'rest' && rest) {
    content = (
      <RestScreen
        session={active}
        idx={view.idx}
        until={rest.until}
        total={rest.total}
        onAdjust={(d) => {
          const until = Math.max(Date.now(), rest.until + d * 1000)
          const r = { ...rest, until, total: Math.max(rest.total + d, 15) }
          setRest(r)
          storeRestUntil(until)
        }}
        onDone={() => {
          clearRest()
          goToCurrent(active)
        }}
        // Die Pause läuft weiter; die Übung zeigt sie als Leiste an
        onBack={() => setView({ name: 'exercise', idx: view.idx })}
      />
    )
  } else if (active && view.name === 'finish') {
    content = (
      <FinishScreen
        session={active}
        onBack={() => setView({ name: 'workout' })}
        onDiscard={() => {
          setActive(null)
          clearRest()
          setView({ name: 'home' })
        }}
        onSave={async (knee, note) => {
          const finished: Session = { ...active, finishedAt: Date.now(), knee, note: note || undefined }
          try {
            await saveSession(finished)
          } catch {
            alert('Speichern hat nicht geklappt. Bitte noch einmal versuchen.')
            return
          }
          setHistory((h) => [finished, ...h])
          setActive(null)
          clearRest()
          setView({ name: 'home' })
        }}
      />
    )
  } else {
    showTabs = true
    content = (
      <Home
        history={history}
        active={active}
        onStart={start}
        backupDue={backupDue(history)}
        onOpenData={() => setView({ name: 'data' })}
        onResume={() => {
          unlockAudio()
          if (active) setView(resumeView(active, rest))
        }}
      />
    )
  }

  return (
    <div className="app">
      <main>{content}</main>
      {showTabs && (
        <nav className="tabbar" aria-label="Bereiche">
          <button type="button" aria-current={view.name === 'home' ? 'page' : undefined} onClick={() => setView({ name: 'home' })}>
            <BarbellIcon />
            Training
          </button>
          <button type="button" aria-current={view.name === 'list' ? 'page' : undefined} onClick={() => setView({ name: 'list' })}>
            <ListIcon />
            Übungen
          </button>
          <button type="button" aria-current={view.name === 'history' ? 'page' : undefined} onClick={() => setView({ name: 'history' })}>
            <ChartIcon />
            Verlauf
          </button>
          <button type="button" aria-current={view.name === 'data' ? 'page' : undefined} onClick={() => setView({ name: 'data' })}>
            <ArchiveIcon />
            Daten
          </button>
        </nav>
      )}
    </div>
  )
}

// Laufende Pause, sonst die Übung, die gerade dran ist
function resumeView(s: Session, rest: { idx: number } | null): View {
  if (rest) return { name: 'rest', idx: rest.idx }
  const idx = currentExerciseIndex(s)
  return idx === -1 ? { name: 'finish' } : { name: 'exercise', idx }
}

// Letzte Übung mit einem erledigten Satz (für die Rückkehr in eine laufende Pause)
function lastTouchedIndex(s: Session) {
  for (let i = s.exercises.length - 1; i >= 0; i--) if (s.exercises[i].sets.some((x) => x.done)) return i
  return 0
}
