import { useState } from 'react'
import { Link, useNavigate, useOutletContext } from 'react-router-dom'
import ShortcutsEditor from '../components/ShortcutsEditor'
import { getShortcutIds, setShortcutIds, shortcutById } from '../lib/shortcuts'
import { useOverview } from '../hooks/useOverview'
import { useVencimientos } from '../hooks/useVencimientos'
import { useRecurring } from '../hooks/useRecurring'
import { useBudgets, budgetPct, type Budget } from '../hooks/useBudgets'
import { useMe } from '../hooks/useMe'
import { cicloEnCursoTotal } from '../lib/cards'
import { Money, useMoney } from '../lib/privacy'
import { type HoyItem } from '../lib/types'
import { capitalizeFirst } from '../lib/dates'
import { type LayoutCtx } from '../components/nav/AppLayout'
import { Page, Section } from '../components/ui/Page'
import Button from '../components/ui/Button'
import QuickAction from '../components/ui/QuickAction'
import Icon from '../components/ui/Icon'
import { IconTile, Avatar } from '../components/ui/Avatar'
import { List, Row } from '../components/ui/List'
import Progress from '../components/ui/Progress'
import EmptyState, { ErrorState } from '../components/ui/EmptyState'
import { InicioSkeleton } from '../components/ui/skeletons'
import InstallNotifyBanner from '../components/InstallNotifyBanner'

const TIPO: Record<string, { icon: string; to: string }> = {
  evento: { icon: 'ti-calendar-event', to: '/agenda' },
  recordatorio: { icon: 'ti-bell', to: '/agenda' },
  tarea: { icon: 'ti-checkbox', to: '/tareas' },
  recurrente: { icon: 'ti-repeat', to: '/recurrentes' },
}

const todayLabel = () => capitalizeFirst(new Intl.DateTimeFormat('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date()))

export default function Hoy() {
  const { openAdd, openExpense } = useOutletContext<LayoutCtx>()
  const nav = useNavigate()
  const overview = useOverview()
  const venc = useVencimientos()
  const recurring = useRecurring(true)
  const budgets = useBudgets()
  const { data: me } = useMe()
  const [shortcutIds, setIds] = useState(getShortcutIds())
  const [editOpen, setEditOpen] = useState(false)

  if (overview.isLoading) return <InicioSkeleton />
  if (overview.isError || !overview.data) return <ErrorState onRetry={() => overview.refetch()} />

  const k = overview.data.kpis
  const hoy: HoyItem[] = overview.data.hoy
  const aPagar = cicloEnCursoTotal(venc.data, recurring.data)
  const partner = me?.others?.[0]?.name
  // El tope más comprometido, si alguno va en 80% o más.
  const atRisk = (budgets.data ?? []).filter((b) => budgetPct(b) >= 80).sort((a, b) => budgetPct(b) - budgetPct(a))[0]

  return (
    <Page wide>
      <section className="y-hero">
        <p className="pui-muted">Disponible</p>
        <h1 className="pui-money pui-money--hero"><Money value={k.disponible} /></h1>
        <p className="y-muted">Gastado <Money value={k.gasto_mes} /> · A pagar <Money value={aPagar} /> este mes</p>
        <div className="pui-quick">
          <QuickAction primary icon="ti-plus" label="Gasto" onClick={openExpense} />
          <QuickAction icon="ti-arrow-down" label="Ingreso" onClick={() => openAdd('ingreso')} />
          <QuickAction icon="ti-arrows-left-right" label="Movimientos" to="/movimientos" />
          <QuickAction icon="ti-credit-card" label="Tarjetas" to="/tarjetas" />
        </div>
      </section>

      <div className="y-cols">
        <div className="pui-stack">
          {atRisk && <BudgetAlert b={atRisk} />}
          <Section title="Tu día" action={<span className="y-muted">{todayLabel()}</span>}>
            {hoy.length === 0
              ? <EmptyState icon="ti-calendar" title="Nada agendado para hoy" action={<Button size="sm" onClick={() => openAdd('evento')}>Agendar algo</Button>} />
              : (
                <List>
                  {hoy.map((item, i) => (
                    <Row key={i} to={TIPO[item.tipo]?.to ?? '/'} leading={<IconTile icon={TIPO[item.tipo]?.icon ?? 'ti-calendar'} />}
                      title={item.titulo} sub={item.sub} value={/^\d/.test(item.hora) ? item.hora : undefined} chevron />
                  ))}
                </List>
              )}
          </Section>
        </div>

        <div className="pui-stack">
          <Section title="Tus atajos" action={<Button variant="ghost" size="sm" onClick={() => setEditOpen(true)}>Editar</Button>}>
            <div className="y-shortcuts">
              {shortcutIds.map((id) => {
                const s = shortcutById(id)
                if (!s) return null
                const act = s.action
                return (
                  <button key={id} type="button" className="pui-card pui-card--fog y-shortcut" onClick={act.type === 'route' ? () => nav(act.to) : () => openAdd(act.addType)}>
                    <span className="y-shortcut__top"><Icon name={s.icon} />{s.shareable && partner && <Avatar name={partner} size="xs" />}</span>
                    <span className="y-shortcut__label">{s.label}</span>
                    <span className="pui-row__sub">{s.sub}</span>
                  </button>
                )
              })}
            </div>
          </Section>
          <InstallNotifyBanner />
        </div>
      </div>

      <ShortcutsEditor open={editOpen} onClose={() => setEditOpen(false)} ids={shortcutIds} onSave={(n) => { setShortcutIds(n); setIds(n) }} />
    </Page>
  )
}

function BudgetAlert({ b }: { b: Budget }) {
  const money = useMoney()
  const pct = Math.round(budgetPct(b))
  const over = pct >= 100
  const now = new Date()
  const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate()
  const left = days > 0 ? `, faltan ${days} día${days === 1 ? '' : 's'}` : ''
  return (
    <Link to="/presupuestos" className="pui-card y-alert">
      <span className="y-alert__line">
        <IconTile icon="ti-target" tone={over ? 'danger' : 'warn'} size="sm" />
        <span>
          <strong>{over ? `${b.name} se pasó del tope` : `${b.name} va al ${pct}% del tope`}</strong>
          <span className="pui-row__sub">{over ? `Gastaste ${money(b.spent)} de ${money(b.amount)}${left}` : `Quedan ${money(Math.max(0, b.amount - b.spent))} de ${money(b.amount)}${left}`}</span>
        </span>
        <Icon name="ti-chevron-right" className="pui-row__chev" />
      </span>
      <Progress value={pct} tone={over ? 'danger' : 'warn'} label={`Uso del presupuesto de ${b.name}`} />
    </Link>
  )
}
