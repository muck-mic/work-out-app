import { useState, type PointerEvent } from 'react'

export type ChartPoint = { x: number; y: number; label: string }

const W = 340
const H = 210
const PAD = { top: 44, right: 16, bottom: 28, left: 40 }
const dateFmt = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'numeric' })

// Saubere Achsenwerte (1, 2, 2,5, 5, 10 …)
function niceStep(range: number) {
  const raw = range / 4
  const pow = 10 ** Math.floor(Math.log10(raw || 1))
  for (const m of [1, 2, 2.5, 5, 10]) if (m * pow >= raw) return m * pow
  return 10 * pow
}

/** Eine Linie über die Zeit, mit Fadenkreuz und Wert beim Antippen oder Überfahren. */
export function LineChart({ points, unit, title }: { points: ChartPoint[]; unit: string; title: string }) {
  const [active, setActive] = useState<number | null>(null)
  if (!points.length) return null

  const ys = points.map((p) => p.y)
  const step = niceStep(Math.max(...ys) - Math.min(...ys) || Math.max(...ys) || 10)
  const yMin = Math.max(0, Math.floor(Math.min(...ys) / step) * step - (Math.min(...ys) === Math.max(...ys) ? step : 0))
  const yMax = Math.ceil(Math.max(...ys) / step) * step + (Math.min(...ys) === Math.max(...ys) ? step : 0)
  const ticks: number[] = []
  for (let v = yMin; v <= yMax + 1e-9; v += step) ticks.push(Math.round(v * 100) / 100)

  const xMin = points[0].x
  const xMax = points[points.length - 1].x
  const sx = (x: number) => (xMax === xMin ? (PAD.left + W - PAD.right) / 2 : PAD.left + ((x - xMin) / (xMax - xMin)) * (W - PAD.left - PAD.right))
  const sy = (y: number) => PAD.top + (1 - (y - yMin) / (yMax - yMin || 1)) * (H - PAD.top - PAD.bottom)
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${sx(p.x).toFixed(1)} ${sy(p.y).toFixed(1)}`).join(' ')

  const pick = (e: PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * W
    let best = 0
    points.forEach((p, i) => {
      if (Math.abs(sx(p.x) - x) < Math.abs(sx(points[best].x) - x)) best = i
    })
    setActive(best)
  }

  const a = active === null ? null : points[active]
  const fmt = (v: number) => v.toLocaleString('de-DE', { maximumFractionDigits: 2 })
  const tipX = a ? Math.min(Math.max(sx(a.x), PAD.left + 50), W - 50) : 0

  return (
    <figure className="chart">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        role="img"
        aria-label={`${title}: von ${fmt(points[0].y)} auf ${fmt(points[points.length - 1].y)} ${unit}`}
        onPointerMove={pick}
        onPointerDown={pick}
        onPointerLeave={() => setActive(null)}
        style={{ touchAction: 'pan-y' }}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={sy(t)} y2={sy(t)} stroke="#2c313a" strokeWidth={1} />
            <text x={PAD.left - 8} y={sy(t) + 4} textAnchor="end" fontSize={11} fill="var(--muted)">
              {fmt(t)}
            </text>
          </g>
        ))}
        <text x={PAD.left} y={H - 8} fontSize={11} fill="var(--muted)">
          {dateFmt.format(xMin)}
        </text>
        {xMax !== xMin && (
          <text x={W - PAD.right} y={H - 8} textAnchor="end" fontSize={11} fill="var(--muted)">
            {dateFmt.format(xMax)}
          </text>
        )}
        <path d={path} fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {a && <line x1={sx(a.x)} x2={sx(a.x)} y1={PAD.top} y2={H - PAD.bottom} stroke="var(--muted)" strokeWidth={1} />}
        {points.map((p, i) => (
          <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={i === active ? 6 : 4} fill="var(--accent)" stroke="var(--surface)" strokeWidth={2} />
        ))}
        {a && (
          <g>
            <rect x={tipX - 48} y={2} width={96} height={34} rx={8} fill="#2c313a" />
            <text x={tipX} y={16} textAnchor="middle" fontSize={11} fill="var(--muted)">
              {a.label}
            </text>
            <text x={tipX} y={30} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--text)">
              {fmt(a.y)} {unit}
            </text>
          </g>
        )}
      </svg>
    </figure>
  )
}
