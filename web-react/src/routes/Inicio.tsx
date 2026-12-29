import { Link, useOutletContext } from 'react-router-dom'
import { type LayoutCtx } from '../components/nav/AppLayout'
import { useOverview } from '../hooks/useOverview'
import { useVencimientos } from '../hooks/useVencimientos'
import { useAccountsWithBalances } from '../hooks/useAccounts'
import { useRecurring } from '../hooks/useRecurring'
import { useCategories } from '../hooks/useCategories'
import { useBudgets, budgetPct, budgetTone } from '../hooks/useBudgets'
import { useSplitsSummary } from '../hooks/useSplits'
import { formatMoney, formatUsdApprox } from '../lib/format'
import { iconForEmoji } from '../lib/emoji'
import { Money, usePrivacy } from '../lib/privacy'
import { enCuotas as calcEnCuotas, cicloEnCursoTotal, aPagarCard, aPagarTotal } from '../lib/cards'
import { daysUntil, fmtDayMonth, fmtTime } from '../lib/dates'
import { Page, Section } from '../components/ui/Page'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import QuickAction from '../components/ui/QuickAction'
import Icon from '../components/ui/Icon'
import Badge from '../components/ui/Badge'
import Notice from '../components/ui/Notice'
import Progress from '../components/ui/Progress'
import StatNumber from '../components/ui/StatNumber'
import CategoryBar from '../components/ui/CategoryBar'
import { IconTile, Avatar } from '../components/ui/Avatar'
import { List, Row } from '../components/ui/List'
import { InicioSkeleton, ListSkeleton } from '../components/ui/skeletons'
import EmptyState, { ErrorState } from '../components/ui/EmptyState'

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

// Resumen de plata del mes.
export default function Inicio() {
  const ctx = useOutletContext<LayoutCtx | null>()
  const { hidden } = usePrivacy()
  const overview = useOverview()
  const venc = useVencimientos()
  const accounts = useAccountsWithBalances()
  const recurring = useRecurring(true)
  const cats = useCategories()
  const budgets = useBudgets()
  const splits = useSplitsSummary()

  if (overview.isLoading) return <InicioSkeleton />
  if (overview.isError || !overview.data) return <ErrorState onRetry={() => overview.refetch()} />
  const data = overview.data
  const k = data.kpis
  const delta = k.gasto_mes - k.gasto_prev_alt
  const maxCat = Math.max(1, ...data.por_categoria.map((c) => c.total))
  const creditCards = accounts.data?.filter((a) => a.type === 'credito') ?? []
  const totalEnCuotas = creditCards.reduce((s, card) => s + calcEnCuotas(card.id, recurring.data), 0)
  const usd = formatUsdApprox(data.patrimonio_ars, data.blue)

  return (
    <Page wide>
      <section className="y-hero">
        <p className="pui-muted">Gastado este mes</p>
        <h1 className="pui-money pui-money--hero"><Link to="/movimientos?type=gasto"><Money value={k.gasto_mes} /></Link></h1>
        <p className="y-muted">
          <Icon name={delta >= 0 ? 'ti-arrow-up' : 'ti-arrow-down'} /> <Money value={Math.abs(delta)} /> {delta >= 0 ? 'más' : 'menos'} que el mes pasado a esta altura
          {(data.dia ?? 0) >= 5 && k.proyeccion_fin_mes != null && <><br />A este ritmo cerrás el mes en <Money value={k.proyeccion_fin_mes} /></>}
        </p>
        <div className="pui-quick">
          <QuickAction primary icon="ti-plus" label="Gasto" onClick={() => ctx?.openExpense()} />
          <QuickAction icon="ti-arrow-down" label="Ingreso" onClick={() => ctx?.openAdd('ingreso')} />
          <QuickAction icon="ti-credit-card" label="Pagar tarjeta" to="/tarjetas" />
        </div>
      </section>

      <div className="pui-stats">
        <StatNumber label="Ingresos del mes" to="/movimientos?type=ingreso"><Money value={k.ingreso_mes} /></StatNumber>
        <StatNumber label="Tu patrimonio" to="/cuentas"><Money value={data.patrimonio_ars} /></StatNumber>
        <StatNumber label="En cuotas" to="/recurrentes"><Money value={totalEnCuotas} /></StatNumber>
      </div>

      {(data.unconverted?.length ?? 0) > 0 && (
        <Notice tone="warn" icon="ti-alert-circle">
          {data.unconverted!.map((u) => hidden ? u.currency : `${u.currency} ${Math.abs(u.amount).toLocaleString('es-AR')}`).join(' · ')} sin convertir: no hay cotización.
        </Notice>
      )}

      <div className="y-cols">
        <div className="pui-stack">
          <Section title="Tarjetas" action={<Button variant="ghost" size="sm" to="/tarjetas">Ver todas</Button>}>
            <Card>
              <span className="pui-stat__label">Resumen a pagar</span>
              <span className="pui-money pui-money--lg"><Money value={aPagarTotal(venc.data)} /></span>
              <p className="y-muted">Próximo resumen: <Money value={cicloEnCursoTotal(venc.data, recurring.data)} /></p>
              <p className="y-muted"><Link to="/recurrentes">En cuotas (deuda futura): <Money value={totalEnCuotas} /></Link></p>
            </Card>
            {(accounts.isLoading || venc.isLoading) ? <ListSkeleton rows={2} />
              : creditCards.length === 0 ? <EmptyState>Todavía no cargaste tarjetas de crédito.</EmptyState>
                : (
                  <List>
                    {creditCards.map((card) => {
                      const v = venc.data?.find((x) => x.account_id === card.id)
                      const dias = v?.next_closing ? daysUntil(v.next_closing) : null
                      const soon = dias !== null && dias >= 0 && dias <= 5
                      return (
                        <Row key={card.id} to={`/tarjetas/${card.id}`} leading={<IconTile icon="ti-credit-card" />} title={card.name} chevron
                          sub={soon ? <Badge tone="warn">{dias === 0 ? 'Cierra hoy' : `Cierra en ${plural(dias, 'día')}`}</Badge> : v?.next_closing ? `Cierra ${fmtDayMonth(v.next_closing)}` : 'Sin fecha de cierre'}
                          value={<Money value={aPagarCard(v)} />} />
                      )
                    })}
                  </List>
                )}
          </Section>

          {(k.anomalias?.length ?? 0) > 0 && (
            <Section title="Gastos fuera de lo común">
              <List>
                {k.anomalias!.map((a) => <Row key={a.tx_id} to="/movimientos" leading={<IconTile icon="ti-alert-circle" tone="warn" />} title={a.description} value={<Money value={a.amount} />} chevron />)}
              </List>
            </Section>
          )}

          {splits.isSuccess && splits.data && (
            <Section title={`Cuentas con ${splits.data.other_name}`}>
              <List>
                <Row leading={<Avatar name={splits.data.other_name} />}
                  title={splits.data.status === 'even' ? 'Están a mano' : splits.data.status === 'they_owe' ? 'Te debe' : 'Le debés'}
                  sub="Se arregla escribiéndole al bot"
                  value={splits.data.status !== 'even' && <span className={splits.data.status === 'they_owe' ? 'is-positive' : 'is-negative'}><Money value={splits.data.amount} /></span>} />
              </List>
            </Section>
          )}
        </div>

        <div className="pui-stack">
          <Section title="En qué se fue" action={<Button variant="ghost" size="sm" to="/tendencias">Tendencias</Button>}>
            {data.por_categoria.length === 0
              ? <EmptyState icon="ti-receipt" title="Todavía no hay gastos este mes">Cargá uno acá o mandáselo al bot.</EmptyState>
              : (
                <div className="y-catbars">
                  {data.por_categoria.slice(0, 6).map((c) => {
                    const catId = cats.data?.find((x) => x.name === c.cat)?.id
                    return <CategoryBar key={c.cat} label={c.cat} total={c.total} max={maxCat} to={catId ? `/movimientos?category_id=${catId}` : '/movimientos'} />
                  })}
                </div>
              )}
          </Section>

          {(budgets.data?.length ?? 0) > 0 && (
            <Section title="Presupuestos" action={<Button variant="ghost" size="sm" to="/presupuestos">Ver todos</Button>}>
              <div className="y-catbars">
                {[...budgets.data!].sort((a, b) => budgetPct(b) - budgetPct(a)).slice(0, 3).map((b) => {
                  const pct = budgetPct(b)
                  return (
                    <Link key={b.id} to="/presupuestos" className="y-catbar">
                      <span className="y-catbar__line"><span className="y-named"><Icon name={iconForEmoji(b.icon) ?? 'ti-tag'} />{b.name}</span><span className="pui-num"><Money value={b.spent} /> <span className="y-muted">de <Money value={b.amount} /></span></span></span>
                      <Progress value={pct} tone={budgetTone(pct)} label={`Uso del presupuesto de ${b.name}`} />
                    </Link>
                  )
                })}
              </div>
            </Section>
          )}
        </div>
      </div>

      <Section title="Todo lo demás">
        <div className="y-linkgrid">
          {[
            { to: '/cuentas', icon: 'ti-building-bank', label: 'Cuentas', sub: plural(accounts.data?.length ?? 0, 'cuenta') },
            { to: '/recurrentes', icon: 'ti-repeat', label: 'Recurrentes', sub: plural(recurring.data?.length ?? 0, 'recurrente') },
            { to: '/metas', icon: 'ti-flag', label: 'Metas', sub: 'Lo que están juntando' },
            { to: '/resumenes', icon: 'ti-file-text', label: 'Resúmenes', sub: 'Meses cerrados' },
            { to: '/categorias', icon: 'ti-tags', label: 'Categorías', sub: plural(cats.data?.length ?? 0, 'categoría') },
          ].map((s) => (
            <Link key={s.to} to={s.to} className="pui-card y-linkcard"><IconTile icon={s.icon} /><span><strong>{s.label}</strong><span className="pui-row__sub">{s.sub}</span></span></Link>
          ))}
        </div>
      </Section>

      {usd && !hidden && (
        <p className="y-footnote">Tu patrimonio son {usd} · dólar blue {formatMoney(data.blue)}{data.blue_at ? `, ${fmtTime(new Date(data.blue_at * 1000))}` : ''}</p>
      )}
    </Page>
  )
}
