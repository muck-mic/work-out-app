import { useMemo } from 'react'
import type { Exercise } from '../data/exercises'
import { figureData, fillPath, lerp } from '../lib/figure'

const PROP = '#4b5260'
const DASH = '#7b8291'
const WEIGHT = '#aab1bd'

type Props = {
  exercise: Exercise
  t?: number // 0 = Start, 1 = Ende
  label?: string
  size?: number
}

// Übungsfigur: kräftige Glieder, bewegte Teile in Akzentfarbe. t blendet zwischen Start- und Endhaltung.
export function Figure({ exercise, t = 1, label = '', size = 140 }: Props) {
  const d = useMemo(() => figureData(exercise), [exercise])
  const order = d.segs[0].map((_, i) => i).sort((a, b) => Number(d.moving[a]) - Number(d.moving[b]))
  const pt = (a: number, b: number) => lerp(a, b, t)
  const dashOpacity = d.dashed.fade === 'in' ? t : d.dashed.fade === 'out' ? 1 - t : 1
  return (
    <svg
      width={size}
      height={(size * 138) / 148}
      viewBox="-4 -4 148 138"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      {d.props.a.length > 0 && <path d={fillPath(d.props, t)} stroke={PROP} strokeWidth={6} />}
      {d.dashed.a.length > 0 && <path d={fillPath(d.dashed, t)} stroke={DASH} strokeWidth={2} strokeDasharray="4 4" opacity={dashOpacity} />}
      {order.map((i) => {
        const [a, b] = [d.segs[0][i], d.segs[1][i]]
        return (
          <line
            key={i}
            x1={pt(a[0][0], b[0][0])}
            y1={pt(a[0][1], b[0][1])}
            x2={pt(a[1][0], b[1][0])}
            y2={pt(a[1][1], b[1][1])}
            stroke={d.moving[i] ? 'var(--accent)' : 'var(--text)'}
            strokeWidth={i === 0 ? 14 : 9}
          />
        )
      })}
      <circle cx={pt(d.head[0][0], d.head[1][0])} cy={pt(d.head[0][1], d.head[1][1])} r={10.5} fill={d.headMoves ? 'var(--accent)' : 'var(--text)'} />
      {d.weights[0].map((a, i) => {
        const b = d.weights[1][i] ?? a
        return <rect key={i} x={pt(a[0], b[0]) - 9} y={pt(a[1], b[1]) - 5} width={18} height={10} rx={3} fill={WEIGHT} />
      })}
    </svg>
  )
}
