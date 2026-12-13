# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

Installable PWA, used from the iPhone home screen. Mobile web, not a native app.

## Users

One person: the owner. They train 2–3 times a week at the gym on a knee-friendly plan and log each session on their iPhone between sets. There are no other users, accounts or sharing.

## Product Purpose

A personal training log for a knee-friendly gym plan. It guides the owner through Workout A or B, records sets, weight and reps, times the rest, and shows how each exercise is done without straining the knee. Success means logging during a workout takes seconds and never interrupts training, and the history shows steady, knee-safe progress.

## Positioning

It is built around one specific plan (`docs/Übungskatalog – Knieschonender Trainingsplan`) and its rules, not a generic fitness tracker: the knee stays the first concern. That means knee notes in every guide, knee feedback after each session, and no progression hint after a session with knee pain.

## Operating Context

- In the gym, on an iPhone, between sets: one hand, short glances, phone resting on a machine or bench. The screen stays awake during a session (wake lock).
- At home, afterwards: looking at the history and statistics, making backups.
- Plan rules the app follows: 60–90 s rest between sets; +2.5 kg (or +1 kg per hand) when every set reaches the top rep count cleanly; knee never past 90°.

## Capabilities and Constraints

- Workout A (machines, 6 exercises) and Workout B (hip & upper body, 7 exercises), alternating. Data in `src/data/exercises.ts`.
- Logging: tick off sets, enter kg and reps, warm-up set, last values shown, 90 s rest timer with a beep, knee feedback and a note at the end.
- Guides: steps, knee note, animated stick figures moving at exercise tempo with breathing cues (tap to pause).
- Progression hint, history and statistics (week/month counts, streak, chart per exercise, session detail with delete).
- Data tab: JSON backup and restore, CSV export, reminder after 30 days.
- Tabs: Training, Übungen, Verlauf, Daten. The interface is in German.
- Stack: Vite + React + TypeScript; hosted on GitHub Pages (https://muck-mic.github.io/work-out-app/, base `/work-out-app/`). Data stays on the device only (finished sessions in IndexedDB, the active session in localStorage); no server or account.
- Undecided / later: the TUM 7-minute home workout. Not yet tested on a real iPhone.

## Brand Commitments

- Name: Work-Out-App.
- App icon: a round stamp with a W and a bending barbell (source `icon/app-icon.svg`).
- The exercise figures are animated stick figures (variant C, chosen 2026-12-04 over pictograms and motion images).

## Evidence on Hand

- The exercise catalogue PDF/DOCX and the TUM 7-minute workout PDF in `docs/` (gitignored: private name, and the TUM brochure is copyrighted; do not publish).
- Screen sketches v1: https://claude.ai/artifact/SKPJnbWBedaDLUDFpTbVeP
- No testimonials, users or metrics exist; do not invent any.

## Product Principles

1. The knee comes first: every feature respects the plan's knee rules, and caution beats progress.
2. Logging never interrupts training: the fewest taps, readable at a glance, usable with one hand.
3. The plan is fixed: the app follows the catalogue, it does not invent exercises or programs.
4. The data belongs to the owner: on the device only, with easy backup and export.

## Accessibility & Inclusion

- Dark mode is a must; the app is currently dark-only (`color-scheme: dark`).
