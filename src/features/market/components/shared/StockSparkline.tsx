import { useId } from 'react'
import type { ChartPoint } from '@/features/market/types/chart.types'

export function StockSparkline({ points, label }: { points: ChartPoint[]; label: string }) {
  const id = useId()
  const values = points.map(({ close }) => close)
  const min = Math.min(...values)
  const span = Math.max(...values) - min || 1
  const path = values
    .map(
      (value, index) =>
        `${values.length === 1 ? 80 : (index / (values.length - 1)) * 160},${44 - ((value - min) / span) * 40}`,
    )
    .join(' ')
  const positive = values.length > 0 && values.at(-1)! >= values[0]
  const color = positive ? 'var(--positive)' : 'var(--negative)'
  return (
    <svg
      className="stock-sparkline"
      viewBox="0 0 160 48"
      role="img"
      aria-label={label}
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor={color} stopOpacity=".2" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,48 ${path} 160,48`} fill={`url(#${id})`} />
      <polyline
        points={path}
        fill="none"
        stroke={color}
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}
