import { useRef, useState, type ChangeEvent } from 'react'
import { InfoIcon } from '../components/icons'
import { putSessions } from '../lib/db'
import {
  backupName,
  csvName,
  loadLastBackup,
  parseBackup,
  shareFile,
  storeLastBackup,
  toBackup,
  toCsv,
} from '../lib/backup'
import { daysBetween, formatDay, type Session } from '../lib/session'

type Props = { history: Session[]; onRestored: () => void }

export function DataScreen({ history, onRestored }: Props) {
  const [lastBackup, setLastBackup] = useState(loadLastBackup)
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null)
  const [now] = useState(() => Date.now())
  const fileInput = useRef<HTMLInputElement>(null)
  const first = history[history.length - 1]
  const sets = history.reduce((n, s) => n + s.exercises.reduce((m, e) => m + e.sets.filter((x) => x.done).length, 0), 0)

  async function backup() {
    setMessage(null)
    if (await shareFile(toBackup(history), backupName(), 'application/json')) {
      const t = Date.now()
      storeLastBackup(t)
      setLastBackup(t)
    }
  }

  async function restore(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const sessions = parseBackup(await file.text())
      if (!sessions.length) throw new Error('In der Sicherung sind keine Trainings.')
      const known = new Set(history.map((s) => s.id))
      const added = sessions.filter((s) => !known.has(s.id)).length
      await putSessions(sessions)
      onRestored()
      setMessage({
        text: `${sessions.length} Trainings aus der Sicherung übernommen, davon ${added} neu. Vorhandene Trainings bleiben erhalten.`,
      })
    } catch (err) {
      setMessage({ text: err instanceof Error ? err.message : 'Wiederherstellen hat nicht geklappt.', error: true })
    }
  }

  const backupAge = lastBackup ? daysBetween(lastBackup, now) : null

  return (
    <>
      <h1>Daten</h1>

      <section className="stats">
        <div>
          <span className="stat">{history.length}</span>
          <span className="muted small">Trainings</span>
        </div>
        <div>
          <span className="stat">{sets}</span>
          <span className="muted small">Sätze</span>
        </div>
        <div>
          <span className="stat small-stat">{first ? new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'numeric' }).format(first.startedAt) : '–'}</span>
          <span className="muted small">seit</span>
        </div>
      </section>

      <section className="card">
        <h2 className="card-title">Sicherung</h2>
        <p>
          Deine Trainings liegen nur auf diesem iPhone. Sichere sie ab und zu in „Dateien“ oder iCloud Drive – damit sind sie auch bei
          einem neuen Handy wieder da.
        </p>
        <p className={backupAge !== null && backupAge <= 30 ? 'muted small' : 'note'}>
          {lastBackup
            ? `Letzte Sicherung: ${backupAge === 0 ? 'heute' : formatDay(lastBackup)}`
            : 'Noch keine Sicherung erstellt.'}
        </p>
        <button type="button" className="btn primary" disabled={!history.length} onClick={backup}>
          Sicherung erstellen
        </button>
        <button type="button" className="btn secondary" onClick={() => fileInput.current?.click()}>
          Sicherung wiederherstellen
        </button>
        <input ref={fileInput} type="file" accept="application/json,.json" onChange={restore} hidden />
        {message && (
          <p className={message.error ? 'note error' : 'note'} role="status">
            {message.text}
          </p>
        )}
      </section>

      <section className="card">
        <h2 className="card-title">Als Tabelle exportieren</h2>
        <p>Alle Sätze als CSV-Datei für Numbers oder Excel: Datum, Übung, Gewicht, Wiederholungen, Knie und Notiz.</p>
        <button type="button" className="btn secondary" disabled={!history.length} onClick={() => shareFile(toCsv(history), csvName(), 'text/csv')}>
          Tabelle exportieren (CSV)
        </button>
      </section>

      <section className="card tip">
        <InfoIcon />
        <p>Beim Wiederherstellen wird nichts gelöscht: Trainings aus der Sicherung kommen dazu, bereits vorhandene bleiben.</p>
      </section>
    </>
  )
}

