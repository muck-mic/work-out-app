type P = { size?: number }

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
})

export const BackIcon = ({ size = 20 }: P) => (
  <svg {...base(size)} strokeWidth={2.2}><path d="M15 18l-6-6 6-6" /></svg>
)
export const ChevronIcon = ({ size = 18 }: P) => (
  <svg {...base(size)}><path d="M9 18l6-6-6-6" /></svg>
)
export const CheckIcon = ({ size = 16 }: P) => (
  <svg {...base(size)} strokeWidth={3}><path d="M5 12.5l4.5 4.5L19 7" /></svg>
)
export const InfoIcon = ({ size = 22 }: P) => (
  <svg {...base(size)}><circle cx="12" cy="12" r="10" /><path d="M12 8v5M12 16.5v.5" /></svg>
)
export const CalendarIcon = ({ size = 18 }: P) => (
  <svg {...base(size)}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 11h18" /></svg>
)
export const BarbellIcon = ({ size = 24 }: P) => (
  <svg {...base(size)}><path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12" /></svg>
)
export const ListIcon = ({ size = 24 }: P) => (
  <svg {...base(size)}><path d="M4 5h16M4 12h16M4 19h10" /></svg>
)
export const ClockIcon = ({ size = 22 }: P) => (
  <svg {...base(size)}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
)
export const WindIcon = ({ size = 22 }: P) => (
  <svg {...base(size)}><path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7" /></svg>
)
export const TrendIcon = ({ size = 22 }: P) => (
  <svg {...base(size)}><path d="M3 17l6-6 4 4 8-8M15 7h6v6" /></svg>
)
export const ArchiveIcon = ({ size = 24 }: P) => (
  <svg {...base(size)}><rect x="3" y="4" width="18" height="5" rx="1" /><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4" /></svg>
)
export const ChartIcon = ({ size = 24 }: P) => (
  <svg {...base(size)}><path d="M4 20V4M4 20h16M8 15l4-4 3 3 5-6" /></svg>
)
