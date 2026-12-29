import { useNavigate } from 'react-router-dom'
import Sheet from '../ui/Sheet'
import { useMe } from '../../hooks/useMe'
import { useListas } from '../../hooks/useListas'
import { useTareas } from '../../hooks/useTareas'
import { useVencimientos } from '../../hooks/useVencimientos'
import { useHabitos } from '../../hooks/useHabitos'
import { useNotas } from '../../hooks/useNotas'
import { useOverview } from '../../hooks/useOverview'
import { useBudgets, budgetPct } from '../../hooks/useBudgets'
import { useSavingsGoals } from '../../hooks/useSavingsGoals'
import { todayISODate } from '../../lib/format'
import { daysUntil } from '../../lib/dates'
import { useMoney } from '../../lib/privacy'
import { Avatar, IconTile } from '../ui/Avatar'
import { List, Row } from '../ui/List'
import { Section } from '../ui/Page'
import { PLATA } from './navItems'

// Hoja "Más": todas las secciones, cada una con un dato vivo. El cuerpo (y sus
// consultas) se monta solo cuando la hoja está abierta.
export default function MoreSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return <Sheet open={open} onClose={onClose} title="Más">{open && <MoreBody onClose={onClose} />}</Sheet>
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

function MoreBody({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate()
  const go = (to: string) => () => { navigate(to); onClose() }
  const money = useMoney()

  const { data: me } = useMe()
  const { data: listas } = useListas()
  const { data: tareas } = useTareas('all')
  const { data: venc } = useVencimientos()
  const { data: habitos } = useHabitos(7)
  const { data: notas } = useNotas()
  const { data: overview } = useOverview()
  const { data: budgets } = useBudgets()
  const { data: goals } = useSavingsGoals()
  const partner = me?.others?.[0]?.name

  const topLista = (listas ?? []).slice().sort((a, b) => b.pend - a.pend)[0]
  const pend = (tareas ?? []).filter((t) => t.status === 'pendiente')
  const overdue = pend.filter((t) => t.due_at && daysUntil(t.due_at) < 0).length
  const today = todayISODate()
  const nextClose = (venc ?? []).filter((v) => v.next_closing && v.next_closing.slice(0, 10) >= today)
    .sort((a, b) => a.next_closing!.localeCompare(b.next_closing!))[0]
  const totalHabitos = habitos?.resumen.length ?? 0
  const doneHoy = new Set((habitos?.items ?? []).filter((i) => i.logged_at.slice(0, 10) === today).map((i) => i.name)).size
  const over = (budgets ?? []).filter((b) => budgetPct(b) >= 100).length
  const near = (budgets ?? []).filter((b) => { const p = budgetPct(b); return p >= 80 && p < 100 }).length
  const goal = (goals ?? []).find((g) => g.active)

  const sub: Record<string, string | undefined> = {
    '/movimientos': 'Buscar y filtrar',
    '/tarjetas': nextClose ? `${nextClose.account_name} cierra el ${Number(nextClose.next_closing!.slice(8, 10))}` : undefined,
    '/cuentas': overview ? money(overview.patrimonio_ars) : undefined,
    '/presupuestos': over ? plural(over, 'pasado del tope', 'pasados del tope') : near ? `${near} cerca del tope` : budgets?.length ? 'Todos dentro del tope' : undefined,
    '/metas': goal && goal.target_amount > 0 ? `${goal.name}, ${Math.round((goal.current_amount / goal.target_amount) * 100)}%` : undefined,
  }

  return (
    <div className="pui-stack">
      <List>
        <Row leading={<Avatar name={me?.name} />} title={me?.name ?? 'Tu cuenta'} sub={partner ? `Compartís con ${partner}` : 'Perfil y ajustes'} onClick={go('/yo')} chevron />
      </List>
      <Section title="Tu día">
        <List>
          <Row leading={<IconTile icon="ti-checkbox" tone={overdue ? 'danger' : 'neutral'} />} title="Tareas" onClick={go('/tareas')} chevron
            sub={overdue ? plural(overdue, 'vencida') : plural(pend.length, 'pendiente')} />
          <Row leading={<IconTile icon="ti-shopping-cart" />} title="Listas" onClick={go('/listas')} chevron
            sub={topLista && topLista.pend > 0 ? `${topLista.name}, ${topLista.pend} sin tildar` : listas?.length ? 'Todo tildado' : undefined} />
          <Row leading={<IconTile icon="ti-flame" />} title="Hábitos" onClick={go('/habitos')} chevron sub={totalHabitos ? `${doneHoy} de ${totalHabitos} hoy` : undefined} />
          <Row leading={<IconTile icon="ti-note" />} title="Notas" onClick={go('/notas')} chevron sub={notas?.[0]?.text} />
        </List>
      </Section>
      <Section title="Tu plata">
        <List>
          {PLATA.map((i) => <Row key={i.to} leading={<IconTile icon={i.icon} tone={i.to === '/presupuestos' && over ? 'danger' : 'neutral'} />} title={i.label} sub={sub[i.to]} onClick={go(i.to)} chevron />)}
        </List>
      </Section>
    </div>
  )
}
