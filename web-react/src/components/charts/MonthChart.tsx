import { type ReactNode, useState } from 'react'
import { useWidth } from './useWidth'
import { niceScale } from '../../lib/chartScale'
import { formatMonthLabel, formatMonthShort } from '../../lib/format'
import { capitalizeFirst } from '../../lib/dates'
import { Money, usePrivacy } from '../../lib/privacy'

export interface Series { name: string; values: number[]; color: string }
interface Geometry { x: (i: number) => number; y: (v: number) => number; slot: number; base: number; active: number | null }

const compact = new Intl.NumberFormat('es-AR', { notation: 'compact', maximumFractionDigits: 1 })
const H = 220, TOP = 12, BOTTOM = 28, LEFT = 46

// Marco común de los gráficos por mes: ejes, grilla, y un mes activo (mouse, dedo o
// flechas del teclado) cuyos valores se leen arriba del gráfico.
export default function MonthChart({ labels, series, label, children }: { labels: string[]; series: Series[]; label: string; children: (g: Geometry) => ReactNode }) {
  const [ref, W] = useWidth()
  const { hidden } = usePrivacy()
  const [active, setActive] = useState<number | null>(null)
  const n = Math.max(1, labels.length)
  const { max } = niceScale(Math.max(1, ...series.flatMap((s) => s.values)))
  const slot = (W - LEFT) / n
  const base = H - BOTTOM
  const x = (i: number) => LEFT + slot * i + slot / 2
  const y = (v: number) => TOP + (base - TOP) * (1 - v / (max || 1))
  const shown = active ?? n - 1
  const month = labels[shown] ?? ''
  const every = Math.ceil(34 / slot)

  const pick = (clientX: number, box: DOMRect) => setActive(Math.max(0, Math.min(n - 1, Math.floor((clientX - box.left - LEFT) / slot))))

  return (
    <div className="y-chart" ref={ref}>
      <div className="y-chart__read" aria-live="polite">
        <strong>{month && capitalizeFirst(formatMonthLabel(Number(month.slice(0, 4)), Number(month.slice(5, 7))))}</strong>
        {series.map((s) => (
          <span key={s.name}><i style={{ background: s.color }} aria-hidden />{s.name} <b className="pui-num"><Money value={s.values[shown] ?? 0} /></b></span>
        ))}
      </div>
      <svg width={W} height={H} role="img" tabIndex={0} aria-label={`${label}, ${n} meses. Usá las flechas para recorrerlos.`}
        onPointerMove={(e) => pick(e.clientX, e.currentTarget.getBoundingClientRect())}
        onPointerDown={(e) => pick(e.clientX, e.currentTarget.getBoundingClientRect())}
        onPointerLeave={(e) => { if (e.pointerType === 'mouse') setActive(null) }}
        onKeyDown={(e) => {
          const d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
          if (d) { e.preventDefault(); setActive(Math.max(0, Math.min(n - 1, shown + d))) }
        }}>
        {[0, 0.5, 1].map((t) => (
          <g key={t}>
            <line x1={LEFT} x2={W} y1={y(max * t)} y2={y(max * t)} className="y-chart__grid" />
            <text x={LEFT - 8} y={y(max * t) + 4} textAnchor="end">{hidden ? '' : compact.format(max * t).replace(/\s?mil/, 'k')}</text>
          </g>
        ))}
        {active != null && <rect x={LEFT + slot * active} y={TOP} width={slot} height={base - TOP} className="y-chart__hover" />}
        {children({ x, y, slot, base, active })}
        {labels.map((l, i) => (i % every === (n - 1) % every ? <text key={l} x={x(i)} y={H - 8} textAnchor="middle" className={i === shown ? 'is-active' : undefined}>{formatMonthShort(l)}</text> : null))}
      </svg>
    </div>
  )
}
