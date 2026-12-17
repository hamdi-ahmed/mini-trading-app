import { useId, useState } from 'react'
import { AppButton } from '@/components/shared/AppButton'
import { useElementWidth } from '@/hooks/useElementWidth'
import { useLanguage } from '@/locales/LanguageContext'
import { CHART_BOUNDS, CHART_STYLES } from '@/features/market/constants/chart.constants'
import type { ChartStyle } from '@/features/market/constants/chart.constants'
import type { ChartPoint } from '@/features/market/types/chart.types'
import { getLocale } from '@/features/market/utils/format.utils'

export function PriceChart({ points, label }: { points: ChartPoint[]; label: string }) {
  const { t, language } = useLanguage()
  const [style, setStyle] = useState<ChartStyle>('area')
  const [selected, setSelected] = useState<number | null>(null)
  const gradientId = useId()
  const { ref, width: measuredWidth } = useElementWidth<HTMLDivElement>()
  const number = new Intl.NumberFormat(getLocale(language), { maximumFractionDigits: 2 })
  const date = new Intl.DateTimeFormat(getLocale(language), {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
  const tickDate = new Intl.DateTimeFormat(getLocale(language), { month: 'short', day: 'numeric' })
  const { height, left, top, bottom } = CHART_BOUNDS
  const width = Math.max(280, measuredWidth)
  const right = width - 20
  const hasCandles =
    points.length > 0 &&
    points.every(
      ({ open, high, low }) => open !== undefined && high !== undefined && low !== undefined,
    )
  const active = style === 'candle' && !hasCandles ? 'area' : style
  const values = points.flatMap(({ low, high, close }) =>
    active === 'candle' && high !== undefined && low !== undefined ? [low, high] : [close],
  )
  const min = values.length ? Math.min(...values) : 0
  const max = values.length ? Math.max(...values) : 1
  const padding = (max - min || max * 0.01 || 1) * 0.1
  const low = min - padding
  const high = max + padding
  const start = points[0] ? Date.parse(points[0].timestamp) : 0
  const end = points.at(-1) ? Date.parse(points.at(-1)!.timestamp) : start
  const x = (index: number) =>
    end === start
      ? (left + right) / 2
      : left + ((Date.parse(points[index].timestamp) - start) / (end - start)) * (right - left)
  const y = (value: number) => bottom - ((value - low) / (high - low)) * (bottom - top)
  const positions = points.map(({ close }, index) => `${x(index)},${y(close)}`).join(' ')
  const candleWidth = Math.max(1, Math.min(12, 400 / points.length))
  const index = selected === null || !points.length ? null : Math.min(selected, points.length - 1)
  const point = index === null ? undefined : points[index]
  const ticks = [...new Set([0, Math.floor((points.length - 1) / 2), points.length - 1])].filter(
    (tick) => tick >= 0,
  )

  return (
    <div className="price-chart" dir="ltr" ref={ref}>
      <div aria-label={t('stocks.chart.style')} className="chart-periods chart-styles" role="group">
        {CHART_STYLES.map(({ value, label: title }) => (
          <AppButton
            aria-pressed={active === value}
            disabled={value === 'candle' && !hasCandles}
            key={value}
            onClick={() => setStyle(value)}
            title={value === 'candle' && !hasCandles ? t('stocks.candlesUnavailable') : undefined}
            type="button"
          >
            {t(title)}
          </AppButton>
        ))}
      </div>
      <p className="chart-help">{t('stocks.chart.interaction')}</p>
      <svg
        aria-label={label}
        aria-describedby={`${gradientId}-help`}
        className="market-chart-svg"
        role="img"
        tabIndex={0}
        viewBox={`0 0 ${width} ${height}`}
        onFocus={() => setSelected(points.length - 1)}
        onBlur={() => setSelected(null)}
        onPointerLeave={() => setSelected(null)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault()
            setSelected((current) =>
              Math.max(
                0,
                Math.min(
                  points.length - 1,
                  (current ?? points.length - 1) + (event.key === 'ArrowRight' ? 1 : -1),
                ),
              ),
            )
          }
        }}
        onPointerMove={(event) => {
          const bounds = event.currentTarget.getBoundingClientRect()
          const pointer = ((event.clientX - bounds.left) / bounds.width) * width
          let nearest = 0
          for (let candidate = 1; candidate < points.length; candidate += 1) {
            if (Math.abs(x(candidate) - pointer) < Math.abs(x(nearest) - pointer))
              nearest = candidate
          }
          setSelected(nearest)
        }}
      >
        <title>{label}</title>
        <desc id={`${gradientId}-help`}>{t('stocks.chart.interaction')}</desc>
        <defs>
          <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity=".22" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map((tick) => {
          const value = low + ((high - low) * tick) / 3
          return (
            <g key={tick}>
              <line className="chart-grid" x1={left} x2={right} y1={y(value)} y2={y(value)} />
              <text className="chart-axis" x={left - 8} y={y(value) + 4} textAnchor="end">
                {number.format(value)}
              </text>
            </g>
          )
        })}
        {ticks.map((tick) => (
          <text
            className="chart-axis"
            key={tick}
            x={x(tick)}
            y={height - 12}
            textAnchor={tick === 0 ? 'start' : tick === points.length - 1 ? 'end' : 'middle'}
          >
            {tickDate.format(new Date(points[tick].timestamp))}
          </text>
        ))}
        {active === 'candle' ? (
          points.map(({ open, high, low, close, timestamp }, candle) => {
            if (open === undefined || high === undefined || low === undefined) return null
            const color = close >= open ? 'var(--positive)' : 'var(--negative)'
            return (
              <g key={`${timestamp}-${candle}`} fill={color} stroke={color}>
                <line
                  x1={x(candle)}
                  x2={x(candle)}
                  y1={y(high)}
                  y2={y(low)}
                  vectorEffect="non-scaling-stroke"
                />
                <rect
                  x={x(candle) - candleWidth / 2}
                  y={Math.min(y(open), y(close))}
                  width={candleWidth}
                  height={Math.max(1, Math.abs(y(open) - y(close)))}
                />
              </g>
            )
          })
        ) : points.length > 1 ? (
          <>
            {active === 'area' && (
              <polygon
                points={`${x(0)},${bottom} ${positions} ${x(points.length - 1)},${bottom}`}
                fill={`url(#${gradientId})`}
              />
            )}
            <polyline
              fill="none"
              points={positions}
              stroke="var(--primary)"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </>
        ) : (
          points[0] && <circle cx={x(0)} cy={y(points[0].close)} r="4" fill="var(--primary)" />
        )}
        {index !== null && point && (
          <g>
            <line className="chart-crosshair" x1={x(index)} x2={x(index)} y1={top} y2={bottom} />
            <circle cx={x(index)} cy={y(point.close)} r="4" fill="var(--primary)" />
          </g>
        )}
      </svg>
      {point && (
        <div className="chart-tooltip" role="status">
          <time dateTime={point.timestamp}>{date.format(new Date(point.timestamp))}</time>
          <strong>
            {t('stocks.price')}: {number.format(point.close)}
          </strong>
          {active === 'candle' && (
            <span>
              {t('stocks.details.open')}: {number.format(point.open!)} ·{' '}
              {t('stocks.details.dayHigh')}: {number.format(point.high!)} ·{' '}
              {t('stocks.details.dayLow')}: {number.format(point.low!)}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
