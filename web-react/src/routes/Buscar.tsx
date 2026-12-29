import { useDeferredValue, useEffect, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTareas } from '../hooks/useTareas'
import { useNotas } from '../hooks/useNotas'
import { useEventos } from '../hooks/useEventos'
import { useRecordatorios } from '../hooks/useRecordatorios'
import { apiGet } from '../lib/api'
import { type Transaction } from '../lib/types'
import { cleanReminderText, formatDayHeader } from '../lib/format'
import { dayLabel } from '../lib/agenda'
import { fmtDayMonth, fmtTime } from '../lib/dates'
import { matches } from '../lib/search'
import { type QuickType } from '../components/QuickAddSheet'
import { type LayoutCtx } from '../components/nav/AppLayout'
import TxRow from '../components/TxRow'
import { Page, PageHeader, Section } from '../components/ui/Page'
import { List, Row } from '../components/ui/List'
import { IconTile } from '../components/ui/Avatar'
import { Chip, ChipRow } from '../components/ui/Chip'
import Button from '../components/ui/Button'
import SearchField from '../components/ui/SearchField'
import EmptyState from '../components/ui/EmptyState'

type Kind = 'plata' | 'agenda' | 'notas'
type Filter = 'todo' | Kind
const FILTERS: { value: Filter; label: string }[] = [
  { value: 'todo', label: 'Todo' }, { value: 'plata', label: 'Plata' }, { value: 'agenda', label: 'Agenda' }, { value: 'notas', label: 'Tareas y notas' },
]

// Lo que la app sabe hacer también se busca: escribir "gasto" ofrece cargar uno.
interface ActionDef { icon: string; label: string; keywords: string; kind: Kind; add?: QuickType; to?: string }
const ACTIONS: ActionDef[] = [
  { icon: 'ti-plus', label: 'Cargar gasto', keywords: 'gasto cargar comprar nafta super compra pagar plata', kind: 'plata', add: 'gasto' },
  { icon: 'ti-arrows-left-right', label: 'Movimientos', keywords: 'movimientos gastos ingresos historial plata', kind: 'plata', to: '/movimientos' },
  { icon: 'ti-credit-card', label: 'Tarjetas', keywords: 'tarjetas credito resumen cierre vencimiento', kind: 'plata', to: '/tarjetas' },
  { icon: 'ti-building-bank', label: 'Cuentas', keywords: 'cuentas saldos plata banco efectivo', kind: 'plata', to: '/cuentas' },
  { icon: 'ti-target', label: 'Presupuestos', keywords: 'presupuesto tope limite gasto', kind: 'plata', to: '/presupuestos' },
  { icon: 'ti-flag', label: 'Metas', keywords: 'metas ahorro objetivo', kind: 'plata', to: '/metas' },
  { icon: 'ti-repeat', label: 'Recurrentes', keywords: 'recurrentes cuotas suscripciones fijos alquiler', kind: 'plata', to: '/recurrentes' },
  { icon: 'ti-chart-line', label: 'Tendencias', keywords: 'tendencias graficos evolucion comparar meses', kind: 'plata', to: '/tendencias' },
  { icon: 'ti-file-text', label: 'Resúmenes', keywords: 'resumenes mes cerrado csv exportar imprimir', kind: 'plata', to: '/resumenes' },
  { icon: 'ti-tags', label: 'Categorías', keywords: 'categorias etiquetas color emoji', kind: 'plata', to: '/categorias' },
  { icon: 'ti-calendar-plus', label: 'Nuevo evento', keywords: 'evento agenda cita reunion calendario', kind: 'agenda', add: 'evento' },
  { icon: 'ti-bell-plus', label: 'Nuevo recordatorio', keywords: 'recordatorio recordame aviso alarma', kind: 'agenda', add: 'recordatorio' },
  { icon: 'ti-calendar', label: 'Agenda', keywords: 'agenda eventos recordatorios calendario', kind: 'agenda', to: '/agenda' },
  { icon: 'ti-checkbox', label: 'Nueva tarea', keywords: 'tarea pendiente hacer todo', kind: 'notas', add: 'tarea' },
  { icon: 'ti-note', label: 'Nueva nota', keywords: 'nota anotar apunte', kind: 'notas', add: 'nota' },
  { icon: 'ti-shopping-cart', label: 'Listas', keywords: 'listas super compras mercado', kind: 'notas', to: '/listas' },
  { icon: 'ti-flame', label: 'Hábitos', keywords: 'habitos racha entrenar rutina', kind: 'notas', to: '/habitos' },
]
const STARTERS = ['Cargar gasto', 'Nuevo evento', 'Nueva tarea', 'Movimientos', 'Listas']

export default function Buscar() {
  const nav = useNavigate()
  const { openAdd, openExpense } = useOutletContext<LayoutCtx>()
  const [raw, setRaw] = useState('')
  const [filter, setFilter] = useState<Filter>('todo')
  const q = useDeferredValue(raw.trim())

  const { data: tareas } = useTareas('all')
  const { data: notas } = useNotas()
  const { data: eventos } = useEventos(false)
  const { data: pasados } = useEventos(true)
  const { data: recordatorios } = useRecordatorios(true)

  // Movimientos: los busca el servidor en todo el historial, 300 ms después de escribir.
  const [debounced, setDebounced] = useState('')
  useEffect(() => {
    const id = setTimeout(() => setDebounced(raw.trim()), 300)
    return () => clearTimeout(id)
  }, [raw])
  const tx = useQuery({
    queryKey: ['transactions', 'buscar', debounced],
    enabled: debounced.length > 0,
    queryFn: async () => (await apiGet<{ items: Transaction[] }>(`/api/transactions?q=${encodeURIComponent(debounced)}&limit=50`)).items ?? [],
  })

  const show = (k: Kind) => q !== '' && (filter === 'todo' || filter === k)
  const actions = q ? ACTIONS.filter((a) => show(a.kind) && matches(q, a.label, a.keywords)) : ACTIONS.filter((a) => STARTERS.includes(a.label))
  const movs = show('plata') && debounced ? tx.data ?? [] : []
  const evs = show('agenda') ? [...(eventos ?? []), ...(pasados ?? [])].filter((e) => matches(q, e.title, e.location, e.notes)) : []
  const recs = show('agenda') ? (recordatorios ?? []).filter((r) => matches(q, r.text)) : []
  const tars = show('notas') ? (tareas ?? []).filter((t) => matches(q, t.text)) : []
  const nots = show('notas') ? (notas ?? []).filter((n) => matches(q, n.text, n.description, ...n.tags)) : []
  const searching = show('plata') && (debounced !== raw.trim() || tx.isFetching)
  const total = actions.length + movs.length + evs.length + recs.length + tars.length + nots.length
  const when = (iso: string) => `${dayLabel(iso.slice(0, 10))}, ${fmtTime(iso)}`

  const run = (a: ActionDef) => { if (a.add === 'gasto') openExpense(); else if (a.add) openAdd(a.add); else if (a.to) nav(a.to) }

  return (
    <Page>
      <PageHeader title="Buscar" back="/" />
      <div className="y-filters">
        <SearchField value={raw} onChange={setRaw} placeholder="Gastos, eventos, tareas, notas" label="Buscar en todo" autoFocus />
        {q && <ChipRow label="Dónde buscar" scroll>{FILTERS.map((f) => <Chip key={f.value} active={filter === f.value} onClick={() => setFilter(f.value)}>{f.label}</Chip>)}</ChipRow>}
      </div>

      {q && total === 0 && !searching && <EmptyState icon="ti-search" title={`Nada con “${q}”`}>Probá con otra palabra{filter !== 'todo' ? ' o buscá en todo' : ''}.</EmptyState>}

      {actions.length > 0 && (
        <Section title={q ? 'Ir o hacer' : 'Lo más usado'}>
          <List>{actions.map((a) => <Row key={a.label} leading={<IconTile icon={a.icon} tone={a.add ? 'accent' : 'neutral'} />} title={a.label} onClick={() => run(a)} chevron={!a.add} />)}</List>
        </Section>
      )}
      {movs.length > 0 && (
        <Section title="Movimientos" count={movs.length} action={movs.length > 6 ? <Button variant="ghost" size="sm" to={`/movimientos?q=${encodeURIComponent(debounced)}`}>Ver todos</Button> : undefined}>
          <List>{movs.slice(0, 6).map((t) => <TxRow key={t.id} tx={t} extra={formatDayHeader(t.occurred_at)} to={`/movimientos?q=${encodeURIComponent(t.description)}`} />)}</List>
        </Section>
      )}
      {evs.length + recs.length > 0 && (
        <Section title="Agenda" count={evs.length + recs.length}>
          <List>
            {evs.map((e) => <Row key={`e${e.id}`} to="/agenda" chevron leading={<IconTile icon="ti-calendar" />} title={e.title} sub={[when(e.starts_at), e.location].filter(Boolean).join(' · ')} />)}
            {recs.map((r) => <Row key={`r${r.id}`} to="/agenda" chevron leading={<IconTile icon="ti-bell" />} title={cleanReminderText(r.text)} sub={when(r.remind_at)} />)}
          </List>
        </Section>
      )}
      {tars.length + nots.length > 0 && (
        <Section title="Tareas y notas" count={tars.length + nots.length}>
          <List>
            {tars.map((t) => <Row key={`t${t.id}`} to="/tareas" chevron leading={<IconTile icon="ti-checkbox" />} title={t.text} sub={t.status === 'hecha' ? 'Tarea hecha' : t.due_at ? `Tarea para el ${fmtDayMonth(t.due_at)}` : 'Tarea pendiente'} />)}
            {nots.map((n) => <Row key={`n${n.id}`} to="/notas" chevron leading={<IconTile icon="ti-note" />} title={n.text} sub={n.tags.length ? n.tags.join(', ') : 'Nota'} />)}
          </List>
        </Section>
      )}
    </Page>
  )
}
