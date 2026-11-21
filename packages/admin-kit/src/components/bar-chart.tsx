import { type ReactNode, useId } from 'react'
import { useElementWidth } from '../hooks/element-width'
import { cn } from '../lib/utils'

export interface BarDatum {
  /** Unique key, such as the ISO day "2026-11-14". */
  key: string
  /** Short axis label, such as "14". */
  label: string
  /** Full label for the hover title, such as "Nov 14". */
  title?: string
  /** One number per series key. */
  values: Record<string, number>
  /** Draw it lighter, for a period that isn't over yet, such as today. */
  partial?: boolean
}

export interface BarSeries {
  key: string
  label: string
  /** SVG fill class, such as "fill-primary". Defaults to shades of the brand colour. */
  fill?: string
  /** Legend swatch class matching the fill, such as "bg-primary". */
  swatch?: string
}

// Literal class names so Tailwind sees them. Bottom of the stack first.
const SHADES: [string, string][][] = [
  [],
  [['fill-primary', 'bg-primary']],
  [
    ['fill-primary/35', 'bg-primary/35'],
    ['fill-primary', 'bg-primary'],
  ],
  [
    ['fill-primary/25', 'bg-primary/25'],
    ['fill-primary/55', 'bg-primary/55'],
    ['fill-primary', 'bg-primary'],
  ],
]

const TOP = 10
const AXIS = 22

function roundedTop(x: number, y: number, w: number, h: number, radius: number) {
  const r = Math.max(0, Math.min(radius, w / 2, h))
  return `M${x},${y + h}V${y + r}A${r},${r} 0 0 1 ${x + r},${y}H${x + w - r}A${r},${r} 0 0 1 ${x + w},${y + r}V${y + h}Z`
}

/**
 * A stacked bar chart drawn as inline SVG, with no chart library. The first series sits at the
 * bottom. Each bar's hover title has the numbers; `summary` is what a screen reader hears.
 * Sized to its container; the bars are `height` px tall.
 */
export function BarChart({
  data,
  series,
  format = (n) => n.toLocaleString(),
  summary,
  height = 160,
  labelEvery,
  legend = true,
  note,
  surface = 'card',
  className,
}: {
  data: BarDatum[]
  series: BarSeries[]
  format?: (n: number) => string
  summary: string
  height?: number
  /** Label every nth bar, counting back from the last. Defaults to every bar up to 16, else every fifth. */
  labelEvery?: number
  legend?: boolean
  /** A sentence after the legend, such as "Days are UTC. Today is shown lighter because it isn’t over." */
  note?: ReactNode
  /** The background the chart sits on, so the top value label can mask the guide line. */
  surface?: 'card' | 'background'
  className?: string
}) {
  const clip = useId()
  const [ref, width] = useElementWidth<HTMLDivElement>()
  const shades = SHADES[Math.min(series.length, 3)] ?? SHADES[3]
  const styled = series.map((s, i) => ({ ...s, fill: s.fill ?? shades[i]?.[0] ?? 'fill-primary', swatch: s.swatch ?? shades[i]?.[1] ?? 'bg-primary' }))
  const totals = data.map((d) => series.reduce((sum, s) => sum + (d.values[s.key] ?? 0), 0))
  const most = Math.max(0, ...totals)
  const scale = most > 0 ? height / most : 0
  const step = labelEvery ?? (data.length > 16 ? 5 : 1)
  const gap = width < 480 ? 4 : 6
  // Each bar gets an equal slot; bars stop growing at 56px so a short series doesn't turn into slabs.
  const slot = data.length ? Math.max(1, (width - gap * (data.length - 1)) / data.length) : 0
  const barWidth = Math.min(slot, 56)
  const barX = (i: number) => i * (slot + gap) + (slot - barWidth) / 2
  const maskFill = surface === 'card' ? 'fill-card' : 'fill-background'
  const topLabel = format(most)

  return (
    <figure className={cn('flex flex-col gap-4', className)}>
      <div ref={ref} className="w-full">
        <svg role="img" aria-label={summary} width="100%" height={TOP + height + AXIS} className="block overflow-visible">
          <line x1={0} x2={width} y1={TOP + 0.5} y2={TOP + 0.5} className="stroke-border" strokeDasharray="3 3" />
          <line x1={0} x2={width} y1={TOP + height + 0.5} y2={TOP + height + 0.5} className="stroke-border" />
          {width > 0 &&
            data.map((d, i) => {
              const x = barX(i)
              const total = totals[i]
              const h = total > 0 ? Math.max(2, total * scale) : 0
              let y = TOP + height
              const title = [
                `${d.title ?? d.label}${d.partial ? ' (so far)' : ''}: ${format(total)}`,
                series.length > 1 ? series.map((s) => `${s.label} ${format(d.values[s.key] ?? 0)}`).join(', ') : '',
              ]
                .filter(Boolean)
                .join('. ')
              return (
                <g key={d.key} opacity={d.partial ? 0.55 : 1}>
                  <title>{title}</title>
                  <clipPath id={`${clip}-${i}`}>
                    <path d={roundedTop(x, TOP + height - h, barWidth, h, 6)} />
                  </clipPath>
                  {/* An invisible full-height target so short bars still show their title on hover. */}
                  <rect x={x} y={TOP} width={barWidth} height={height} fill="transparent" />
                  <g clipPath={`url(#${clip}-${i})`}>
                    {styled.map((s) => {
                      const v = d.values[s.key] ?? 0
                      const sh = total > 0 ? (v / total) * h : 0
                      y -= sh
                      return sh > 0 ? <rect key={s.key} x={x} y={y} width={barWidth} height={sh} className={s.fill} /> : null
                    })}
                  </g>
                </g>
              )
            })}
          {width > 0 &&
            data.map((d, i) =>
              (data.length - 1 - i) % step === 0 ? (
                <text
                  key={d.key}
                  x={barX(i) + barWidth / 2}
                  y={TOP + height + 16}
                  textAnchor="middle"
                  aria-hidden
                  className="tabular fill-muted-foreground text-[0.6875rem]"
                >
                  {d.label}
                </text>
              ) : null,
            )}
          {most > 0 && (
            <g aria-hidden>
              <rect x={0} y={TOP - 8} width={topLabel.length * 6.6 + 8} height={16} className={maskFill} />
              <text x={0} y={TOP + 4} className="tabular fill-muted-foreground text-xs">
                {topLabel}
              </text>
            </g>
          )}
        </svg>
      </div>
      {(legend || note) && (
        <figcaption className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
          {legend &&
            [...styled].reverse().map((s) => (
              <span key={s.key} className="inline-flex items-center gap-2">
                <span aria-hidden className={cn('size-2.5 rounded-sm', s.swatch)} />
                {s.label}
              </span>
            ))}
          {note && <span>{note}</span>}
        </figcaption>
      )}
    </figure>
  )
}
