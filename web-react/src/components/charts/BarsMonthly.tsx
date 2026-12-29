import MonthChart from './MonthChart'

function bar(x: number, y: number, w: number, base: number) {
  const h = base - y
  if (h <= 0) return ''
  const r = Math.min(4, w / 2, h)
  return `M${x},${base}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${base}Z`
}

export default function BarsMonthly({ labels, gasto, ingreso }: { labels: string[]; gasto: number[]; ingreso: number[] }) {
  const series = [
    { name: 'Gastos', values: gasto, color: 'var(--chart-a)' },
    { name: 'Ingresos', values: ingreso, color: 'var(--chart-b)' },
  ]
  return (
    <MonthChart labels={labels} series={series} label="Gastos e ingresos por mes">
      {({ x, y, slot, base }) => {
        const w = Math.min(20, slot * 0.32)
        return labels.map((l, i) => (
          <g key={l}>
            <path d={bar(x(i) - w - 1, y(gasto[i] ?? 0), w, base)} fill="var(--chart-a)" />
            <path d={bar(x(i) + 1, y(ingreso[i] ?? 0), w, base)} fill="var(--chart-b)" />
          </g>
        ))
      }}
    </MonthChart>
  )
}
