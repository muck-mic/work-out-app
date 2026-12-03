import type { Pose } from '../data/exercises'

// Strichfigur für Start- und Endposition einer Übung
export function Figure({ pose, label, size = 140 }: { pose: Pose; label: string; size?: number }) {
  return (
    <svg width={size} height={(size * 130) / 140} viewBox="0 0 140 130" fill="none" strokeLinecap="round" strokeLinejoin="round" {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      {pose.props && <path d={pose.props} stroke="#6b7280" strokeWidth={2.5} />}
      {pose.dashed && <path d={pose.dashed} stroke="#6b7280" strokeWidth={2} strokeDasharray="4 4" />}
      <path d={pose.body} stroke="var(--text)" strokeWidth={3} />
      <circle cx={pose.head[0]} cy={pose.head[1]} r={8} stroke="var(--text)" strokeWidth={3} />
      {pose.weights?.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x - 7} y={y - 4} width={14} height={8} rx={2} stroke="#9ca3af" strokeWidth={2} />
      ))}
      {pose.arrow && <path d={pose.arrow} stroke="var(--accent)" strokeWidth={2.5} />}
    </svg>
  )
}
