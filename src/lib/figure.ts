import type { Exercise, Pose } from '../data/exercises'

// Geometrie für die Übungsfiguren: Start- und Endhaltung werden Glied für Glied ineinander überblendet.
// Voraussetzung: Start- und Endkörper haben gleich viele Segmente (in exercises.ts so gezeichnet).

export type Point = [number, number]
export type Segment = [Point, Point]

export type Tempo = { up: number; top: number; down: number; bottom: number }

// Tempo laut Katalog: etwa 2 s hin, 2–3 s zurück; Aufstehen vom Stuhl: zügig hoch, 3 s hinsetzen
const DEFAULT_TEMPO: Tempo = { up: 2000, top: 500, down: 2600, bottom: 700 }
const TEMPO: Record<string, Partial<Tempo>> = {
  stuhl: { up: 900, down: 3000 },
  abduktion: { top: 1000 },
  wadenheben: { up: 1200, top: 1000, down: 2400 },
  bruecke: { top: 1500 },
}

// Körperpfad (nur M/L/H/V) in Einzelsegmente zerlegen
export function segments(d: string): Segment[] {
  const segs: Segment[] = []
  const tokens = d.match(/[MLHV]|-?\d+(\.\d+)?/g) ?? []
  let x = 0
  let y = 0
  let cmd = ''
  for (let i = 0; i < tokens.length; ) {
    if (/[MLHV]/.test(tokens[i])) cmd = tokens[i++]
    if (cmd === 'M') {
      x = +tokens[i++]
      y = +tokens[i++]
      continue
    }
    const from: Point = [x, y]
    if (cmd === 'L') {
      x = +tokens[i++]
      y = +tokens[i++]
    } else if (cmd === 'H') x = +tokens[i++]
    else if (cmd === 'V') y = +tokens[i++]
    segs.push([from, [x, y]])
  }
  return segs
}

const dist = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1])
const numbers = (d?: string) => (d ? (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number) : [])
const template = (d?: string) => (d ? d.split(/-?\d+(?:\.\d+)?/) : [])

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

type PathAnim = { tpl: string[]; a: number[]; b: number[] }

export type FigureData = {
  segs: [Segment[], Segment[]]
  moving: boolean[] // bewegte Glieder (in Akzentfarbe)
  headMoves: boolean
  head: [Point, Point]
  props: PathAnim
  dashed: PathAnim & { fade: 'in' | 'out' | null }
  weights: [Point[], Point[]]
  tempo: Tempo
}

const pathAnim = (from?: string, to?: string): PathAnim => ({ tpl: template(from ?? to), a: numbers(from ?? to), b: numbers(to ?? from) })

export function figureData(ex: Exercise): FigureData {
  const { start, end }: { start: Pose; end: Pose } = ex.sketch
  const s = segments(start.body)
  const e = segments(end.body)
  if (s.length !== e.length) throw new Error(`Figur ${ex.id}: Start und Ende haben verschieden viele Glieder`)
  let moving = e.map((seg, i) => dist(seg[0], s[i][0]) > 2 || dist(seg[1], s[i][1]) > 2)
  let headMoves = dist(start.head, end.head) > 2
  // Bewegt sich (fast) alles, wird nichts hervorgehoben
  if (moving.filter(Boolean).length / moving.length > 0.7) {
    moving = moving.map(() => false)
    headMoves = false
  }
  return {
    segs: [s, e],
    moving,
    headMoves,
    head: [start.head, end.head],
    props: pathAnim(start.props, end.props),
    dashed: { ...pathAnim(start.dashed, end.dashed), fade: !start.dashed && end.dashed ? 'in' : start.dashed && !end.dashed ? 'out' : null },
    weights: [start.weights ?? [], end.weights ?? start.weights ?? []],
    tempo: { ...DEFAULT_TEMPO, ...TEMPO[ex.id] },
  }
}

// Pfad mit überblendeten Zahlen; ganze Zahlen bleiben ganz (wichtig für Bogen-Flags)
export const fillPath = (p: PathAnim, t: number) =>
  p.tpl.map((part, i) => part + (i < p.a.length ? String(Math.round(lerp(p.a[i], p.b[i], t) * 10) / 10) : '')).join('')

export type Phase = 'hin' | 'halten' | 'zurueck' | 'pause'

export function phaseAt(tempo: Tempo, ms: number): { t: number; phase: Phase } {
  let rest = ms % (tempo.up + tempo.top + tempo.down + tempo.bottom)
  if (rest < tempo.up) return { t: ease(rest / tempo.up), phase: 'hin' }
  rest -= tempo.up
  if (rest < tempo.top) return { t: 1, phase: 'halten' }
  rest -= tempo.top
  if (rest < tempo.down) return { t: 1 - ease(rest / tempo.down), phase: 'zurueck' }
  return { t: 0, phase: 'pause' }
}
