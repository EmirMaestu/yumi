import { useState } from 'react'
import MonthChart from './MonthChart'
import { Chip, ChipRow } from '../ui/Chip'

// Las 6 categorías con más gasto. Tocar una la apaga o la prende; el color es de la
// categoría, no de su puesto, así que no cambia al filtrar.
export default function LinesByCategory({ labels, series }: { labels: string[]; series: Record<string, number[]> }) {
  const [hidden, setHidden] = useState<Set<string>>(new Set())
  const cats = Object.entries(series)
    .map(([name, values]) => ({ name, values, total: values.reduce((a, b) => a + b, 0) }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 6)
    .map((c, i) => ({ ...c, color: `var(--chart-${i + 1})` }))
  const visible = cats.filter((c) => !hidden.has(c.name))
  const toggle = (name: string) => setHidden((prev) => {
    const next = new Set(prev)
    if (next.has(name)) next.delete(name); else next.add(name)
    return next
  })

  return (
    <>
      <ChipRow label="Categorías del gráfico">
        {cats.map((c) => <Chip key={c.name} active={!hidden.has(c.name)} onClick={() => toggle(c.name)}><i className="y-dot" style={{ background: c.color }} />{c.name}</Chip>)}
      </ChipRow>
      <MonthChart labels={labels} series={visible} label="Gasto por categoría">
        {({ x, y, active }) => visible.map((c) => (
          <g key={c.name}>
            <polyline points={c.values.map((v, i) => `${x(i)},${y(v)}`).join(' ')} fill="none" stroke={c.color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
            {active != null && <circle cx={x(active)} cy={y(c.values[active] ?? 0)} r={5} fill={c.color} className="y-chart__dot" />}
          </g>
        ))}
      </MonthChart>
    </>
  )
}
