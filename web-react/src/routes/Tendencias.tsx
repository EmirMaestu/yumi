import { useState } from 'react'
import { useMonthlyTrend, useCategoryTrend } from '../hooks/useTrends'
import { Money } from '../lib/privacy'
import { capitalizeFirst } from '../lib/dates'
import { formatMonthLabel } from '../lib/format'
import { Page, PageHeader, Section } from '../components/ui/Page'
import Icon from '../components/ui/Icon'
import Card from '../components/ui/Card'
import Segmented from '../components/ui/Segmented'
import EmptyState, { ErrorState } from '../components/ui/EmptyState'
import { List, Row } from '../components/ui/List'
import { MovimientosSkeleton } from '../components/ui/skeletons'
import BarsMonthly from '../components/charts/BarsMonthly'
import LinesByCategory from '../components/charts/LinesByCategory'

const monthName = (ym: string) => formatMonthLabel(Number(ym.slice(0, 4)), Number(ym.slice(5, 7))).split(' ')[0]
const compareTitle = (labels: string[]) => `${capitalizeFirst(monthName(labels[labels.length - 1]))} contra ${monthName(labels[labels.length - 2])}`

export default function Tendencias() {
  const [months, setMonths] = useState<6 | 12>(6)
  const monthly = useMonthlyTrend(months)
  const category = useCategoryTrend(months)

  if (monthly.isError || category.isError) return <ErrorState onRetry={() => { monthly.refetch(); category.refetch() }} />

  const m = monthly.data
  const c = category.data
  const gasto = m?.series.gasto?.ARS ?? []
  const ingreso = m?.series.ingreso?.ARS ?? []
  const hasData = gasto.some((v) => v > 0) || ingreso.some((v) => v > 0)
  const labels = c?.labels ?? []

  // Último mes contra el anterior, por categoría. Sin gasto previo no hay porcentaje.
  const rows = Object.entries(c?.series ?? {})
    .map(([cat, vals]) => {
      const last = vals[vals.length - 1] ?? 0
      const prev = vals[vals.length - 2] ?? 0
      return { cat, last, prev, pct: prev > 0 ? Math.round(((last - prev) / prev) * 100) : null, total: vals.reduce((a, b) => a + b, 0) }
    })
    .sort((a, b) => b.total - a.total)
    .slice(0, 8)

  return (
    <Page wide>
      <PageHeader title="Tendencias" back="/finanzas" subtitle="Solo pesos. No cuenta transferencias ni ajustes."
        actions={<Segmented label="Período" value={months} onChange={setMonths} options={[{ value: 6, label: '6 meses' }, { value: 12, label: '12 meses' }]} />} />

      {monthly.isLoading || category.isLoading ? <MovimientosSkeleton />
        : !hasData ? <EmptyState icon="ti-chart-line" title="Todavía no hay suficiente para comparar">Con un par de meses cargados vas a ver acá cómo cambia tu gasto.</EmptyState>
          : (
            <div className="y-cols">
              <Section title="Gastos e ingresos"><Card><BarsMonthly labels={m!.labels} gasto={gasto} ingreso={ingreso} /></Card></Section>
              {rows.length > 0 && <Section title="Por categoría"><Card><LinesByCategory labels={labels} series={c!.series} /></Card></Section>}
              {rows.length > 0 && (
                <Section title={compareTitle(labels)}>
                  <List>
                    {rows.map((r) => (
                      <Row key={r.cat} title={r.cat} sub={<>Antes <Money value={r.prev} /></>} value={<Money value={r.last} />}
                        valueSub={r.pct == null ? (r.last > 0 ? 'Sin gasto antes' : 'Sin cambios') : r.pct === 0 ? 'Igual'
                          : <span className={r.pct > 0 ? 'is-negative' : 'is-positive'}><Icon name={r.pct > 0 ? 'ti-arrow-up' : 'ti-arrow-down'} />{Math.abs(r.pct)}%</span>} />
                    ))}
                  </List>
                </Section>
              )}
            </div>
          )}
    </Page>
  )
}
