import { useParams } from 'react-router-dom'
import { useStatements, useStatement } from '../hooks/useStatements'
import { formatMonthLabel } from '../lib/format'
import { capitalizeFirst } from '../lib/dates'
import { Money } from '../lib/privacy'
import { Page, PageHeader, Section } from '../components/ui/Page'
import Card from '../components/ui/Card'
import Icon from '../components/ui/Icon'
import Button from '../components/ui/Button'
import CategoryBar from '../components/ui/CategoryBar'
import StatNumber from '../components/ui/StatNumber'
import { IconTile } from '../components/ui/Avatar'
import { List, Row } from '../components/ui/List'
import EmptyState, { ErrorState } from '../components/ui/EmptyState'
import { MovimientosSkeleton } from '../components/ui/skeletons'

const monthTitle = (y: number, m: number) => capitalizeFirst(formatMonthLabel(y, m))

export default function Resumenes() {
  const { data, isLoading, isError, refetch } = useStatements()
  const prev = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1)
  const prevTo = `/resumenes/${prev.getFullYear()}/${prev.getMonth() + 1}`

  if (isLoading) return <MovimientosSkeleton />
  if (isError) return <ErrorState onRetry={() => refetch()} />
  const items = data ?? []

  return (
    <Page>
      <PageHeader title="Resúmenes" back="/finanzas" subtitle="Tus meses cerrados, listos para bajar o imprimir" />
      {items.length === 0
        ? <EmptyState icon="ti-file-text" title="Todavía no hay meses cerrados" action={<Button to={prevTo}>Ver el mes pasado</Button>}>Se arman solos cuando termina cada mes.</EmptyState>
        : (
          <List>
            {items.map((s) => {
              const pct = s.vs_prev_pct == null ? null : Math.round(s.vs_prev_pct)
              return (
                <Row key={`${s.year}-${s.month}`} to={`/resumenes/${s.year}/${s.month}`} leading={<IconTile icon="ti-file-text" />} title={monthTitle(s.year, s.month)} chevron
                  sub={pct == null ? 'Gastos del mes' : pct === 0 ? 'Igual que el mes anterior'
                    : <span className={pct > 0 ? 'is-negative' : 'is-positive'}><Icon name={pct > 0 ? 'ti-arrow-up' : 'ti-arrow-down'} />{Math.abs(pct)}% {pct > 0 ? 'más' : 'menos'} que el mes anterior</span>}
                  value={<Money value={s.gasto_total} />} />
              )
            })}
          </List>
        )}
    </Page>
  )
}

export function ResumenDetalle() {
  const { year, month } = useParams()
  const y = Number(year), m = Number(month)
  const { data, isLoading, isError } = useStatement(y, m)

  if (isLoading) return <MovimientosSkeleton />
  if (isError || !data) return (
    <Page>
      <PageHeader title={m >= 1 && m <= 12 ? monthTitle(y, m) : 'Resumen'} back="/resumenes" />
      <EmptyState icon="ti-file-text" title="Ese mes todavía no cerró o no tiene datos" action={<Button to="/resumenes">Ver todos los meses</Button>} />
    </Page>
  )

  const maxCat = Math.max(1, ...data.por_categoria.map((c) => c.total))
  return (
    <Page wide>
      <PageHeader title={monthTitle(y, m)} back="/resumenes" subtitle={`${data.n_movimientos} movimiento${data.n_movimientos === 1 ? '' : 's'}`}
        actions={<><Button icon="ti-download" href={`/api/export.csv?year=${y}&month=${m}`} download>Bajar CSV</Button><Button icon="ti-printer" onClick={() => window.print()}>Imprimir</Button></>} />
      <div className="pui-stats">
        <StatNumber label="Gastos"><Money value={data.gasto_total} /></StatNumber>
        <StatNumber label="Ingresos" tone="positive"><Money value={data.ingreso_total} /></StatNumber>
      </div>
      <div className="y-cols">
        {data.por_categoria.length > 0 && (
          <Section title="En qué se fue">
            <Card><div className="y-catbars">{data.por_categoria.slice(0, 8).map((c) => <CategoryBar key={c.name} label={c.name} total={c.total} max={maxCat} />)}</div></Card>
          </Section>
        )}
        {data.por_cuenta.length > 0 && (
          <Section title="Cómo quedó cada cuenta">
            <List>{data.por_cuenta.map((a) => <Row key={a.name} title={a.name} value={<span className={a.neto > 0 ? 'is-positive' : undefined}>{a.neto > 0 && '+'}<Money value={a.neto} /></span>} />)}</List>
          </Section>
        )}
      </div>
    </Page>
  )
}
