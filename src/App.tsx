import { useState } from 'react'

type Tab = 'training' | 'uebungen'

const dateFormat = new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })

export default function App() {
  const [tab, setTab] = useState<Tab>('training')
  const [today] = useState(() => dateFormat.format(new Date()))

  return (
    <div className="app">
      <main>
        {tab === 'training' ? (
          <>
            <div>
              <p className="date">{today}</p>
              <h1>Training</h1>
            </div>
            <section className="card">
              <p>Hier kommt als Nächstes die Auswahl von Workout A oder B und das Mitloggen der Sätze.</p>
            </section>
          </>
        ) : (
          <>
            <h1>Übungen</h1>
            <section className="card">
              <p>Hier kommen die Anleitungen zu allen 13 Übungen aus dem Katalog.</p>
            </section>
          </>
        )}
      </main>
      <nav className="tabbar" aria-label="Bereiche">
        <button type="button" aria-current={tab === 'training' ? 'page' : undefined} onClick={() => setTab('training')}>
          <TrainingIcon />
          Training
        </button>
        <button type="button" aria-current={tab === 'uebungen' ? 'page' : undefined} onClick={() => setTab('uebungen')}>
          <ListIcon />
          Übungen
        </button>
      </nav>
    </div>
  )
}

function TrainingIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12" />
    </svg>
  )
}

function ListIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M4 5h16M4 12h16M4 19h10" />
    </svg>
  )
}
