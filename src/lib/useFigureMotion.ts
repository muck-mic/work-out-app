import { useEffect, useRef, useState } from 'react'
import { phaseAt, type Phase, type Tempo } from './figure'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Läuft die Bewegung im Übungstempo ab; ohne Animation (angehalten oder „Bewegung reduzieren“) steht t still.
export function useFigureMotion(tempo: Tempo, playing: boolean): { t: number; phase: Phase | null } {
  const [state, setState] = useState<{ t: number; phase: Phase | null }>(() => (reducedMotion() ? { t: 1, phase: null } : { t: 0, phase: 'pause' }))
  const elapsed = useRef(0) // nach dem Anhalten dort weitermachen, wo die Figur stand
  const active = playing && !reducedMotion()
  useEffect(() => {
    if (!active) return
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      elapsed.current += now - last
      last = now
      setState(phaseAt(tempo, elapsed.current))
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [active, tempo])
  return active ? state : { t: state.t, phase: null }
}
