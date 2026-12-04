# Work-Out-App

Persönliche Trainings-App (Projektstart: 03.12.2026).

Live: https://muck-mic.github.io/work-out-app/ · Repo: https://github.com/muck-mic/work-out-app

## Grundlage (Quellen in `docs/`, nicht im Repo)

- **Knieschonender Trainingsplan** (eigener Übungskatalog, PDF/DOCX): Gym-Plan, 2–3×/Woche im Wechsel
  - Workout A (Geräte): Beinpresse 3×10, Beinbeuger 3×10, Brustpresse 3×10, Rudern 3×10, Hüft-Abduktion 3×12, Wadenheben 3×15
  - Workout B (Hüfte & Oberkörper): Aufstehen vom Stuhl 3×10, Rumänisches Kreuzheben 3×10, Schulterbrücke 3×12, Latzug 3×10, Schulterdrücken 3×10, Bizepscurls 2×12, Trizepsdrücken 2×12
  - Regeln: 60–90 s Satzpause, Steigerung +2,5 kg wenn alle Sätze mit oberer Wdh.-Zahl sauber, Knie nie über 90°
- **TUM Sportmedizin – 7-Minuten-Workout für Senioren** (PDF): 7 Übungen ohne Geräte für zu Hause
  (Knie nach oben, Schwebend sitzen, Einbeinstand, Kniebeugen am Stuhl, Wandstütze, Brücke, Hüftstrecker)

## Entscheidungen (03.12.2026)

- **Plattform:** PWA wie Plattenscanner – Vite + React + TypeScript, auf dem iPhone-Home-Bildschirm, Hosting über GitHub Pages, Daten nur auf dem Gerät (IndexedDB)
- **Inhalt v1:** nur Gym-Plan A/B (knieschonend); 7-Min-Workout vorerst nicht
- **Funktionen v1:**
  - Training mitloggen: Workout A/B wählen, Sätze abhaken, Gewicht + Wiederholungen eintragen, Pausen-Timer 60–90 s
  - Übungsanleitungen: Schritte, Knie-Hinweis, Start-/End-Skizze pro Übung
- **Später:** Steigerungs-Hinweis (+2,5 kg), Verlauf & Statistik, 7-Min-Workout

## Screen-Skizzen

https://claude.ai/artifact/SKPJnbWBedaDLUDFpTbVeP (6 Screens: Start, Workout-Übersicht, Satz loggen, Pausen-Timer, Anleitung, Training fertig)

## Status

- [x] Umfang & Plattform festlegen
- [x] Screen-Skizzen v1
- [x] Setup (Vite-Projekt, GitHub-Repo, Pages-Deploy)
- [x] Übungsdaten aus dem Katalog erfassen (`src/data/exercises.ts`)
- [x] Logging-Screens (Start, Übersicht, Satz loggen, Pause, Abschluss)
- [x] Anleitungs-Screens (Übungsliste, Anleitung mit Skizzen)
- [x] Steigerungs-Hinweis (+2,5 kg bzw. +1 kg je Hand, nicht nach Knie-Schmerz)
- [x] Export & Backup (Tab „Daten“: JSON-Sicherung + Wiederherstellen, CSV-Tabelle, Erinnerung nach 30 Tagen)
- [x] Verlauf & Statistik (Tab „Verlauf“: Wochen-/Monatszahl, Serie, Kurve pro Übung, Trainingsdetails mit Löschen)
- [x] Animierte Übungsfiguren (Anleitung: Bewegung im Übungstempo mit Atemhinweis, antippen zum Anhalten)
- [x] App-Icon: runder Stempel mit W und biegender Langhantel (Quelle `icon/app-icon.svg`, PNGs per Chrome headless gerendert)
- [ ] Später: 7-Min-Workout

## Entwickeln

```bash
npm install
npm run dev
```

Push auf `main` baut und veröffentlicht automatisch auf GitHub Pages.
