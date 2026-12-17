import { useId, useState } from 'react'
import { AppButton } from '../../../components/shared/AppButton'
import { useLanguage } from '../../../locales/LanguageContext'
import type { ChartPoint } from '../services/overview.service'

type ChartStyle = 'area' | 'line' | 'candle'

export function PriceChart({ points, label }: { points: ChartPoint[]; label: string }) {
  const { t } = useLanguage()
  const [style, setStyle] = useState<ChartStyle>('area')
  const gradientId = useId()
  const hasCandles = points.length > 0 && points.every((point) =>
    point.open !== undefined && point.high !== undefined && point.low !== undefined)
  const active = style === 'candle' && !hasCandles ? 'area' : style
  const values = points.flatMap((point) => active === 'candle' && point.high !== undefined && point.low !== undefined
    ? [point.low, point.high] : [point.close])
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const x = (index: number) => points.length === 1 ? 300 : 10 + index * 580 / (points.length - 1)
  const y = (value: number) => 172 - (value - min) / span * 148
  const positions = points.map((point, index) => `${x(index)},${y(point.close)}`).join(' ')
  const width = Math.max(1, Math.min(12, 400 / points.length))

  return <>
    <div aria-label={t('chartStyle')} className="chart-periods chart-styles" role="group">
      {(['area', 'line', 'candle'] as const).map((option) => <AppButton
        aria-pressed={active === option} disabled={option === 'candle' && !hasCandles} key={option}
        onClick={() => setStyle(option)} title={option === 'candle' && !hasCandles ? t('candlesUnavailable') : undefined}
        type="button">{t(option === 'area' ? 'chartArea' : option === 'line' ? 'chartLine' : 'chartCandle')}</AppButton>)}
    </div>
    <svg aria-label={label} className="market-chart-svg" preserveAspectRatio="none" role="img" viewBox="0 0 600 200">
      <defs><linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0%" stopColor="var(--primary)" stopOpacity=".22" /><stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
      </linearGradient></defs>
      <path d="M0 50H600 M0 110H600 M0 170H600" className="chart-grid" />
      {active === 'candle' ? points.map((point, index) => {
        if (point.open === undefined || point.high === undefined || point.low === undefined) return null
        const color = point.close >= point.open ? '#087c56' : '#b42335'
        return <g key={`${point.timestamp}-${index}`} fill={color} stroke={color}>
          <line x1={x(index)} x2={x(index)} y1={y(point.high)} y2={y(point.low)} vectorEffect="non-scaling-stroke" />
          <rect x={x(index) - width / 2} y={Math.min(y(point.open), y(point.close))}
            width={width} height={Math.max(1, Math.abs(y(point.open) - y(point.close)))} />
        </g>
      }) : points.length > 1 ? <>
        {active === 'area' && <polygon points={`10,200 ${positions} 590,200`} fill={`url(#${gradientId})`} />}
        <polyline fill="none" points={positions} stroke="var(--primary)" strokeWidth="3" vectorEffect="non-scaling-stroke" />
      </> : points[0] && <circle cx="300" cy={y(points[0].close)} r="4" fill="var(--primary)" />}
    </svg>
  </>
}
