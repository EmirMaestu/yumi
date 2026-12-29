import { useState } from 'react'
import { useTareas, useTareasMutations } from '../hooks/useTareas'
import { useMe } from '../hooks/useMe'
import { useHouseholdMembers } from '../hooks/useShare'
import { type Tarea } from '../lib/types'
import { daysUntil, fmtDayMonth, parseUtc } from '../lib/dates'
import { Page, PageHeader, Section } from '../components/ui/Page'
import { List, Row } from '../components/ui/List'
import { Avatar } from '../components/ui/Avatar'
import { Chip, ChipRow } from '../components/ui/Chip'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import Check from '../components/ui/Check'
import ActionMenu from '../components/ui/ActionMenu'
import Sheet from '../components/ui/Sheet'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import EmptyState, { ErrorState } from '../components/ui/EmptyState'
import ShareSheet from '../components/ui/ShareSheet'
import ShareBadge from '../components/ui/ShareBadge'
import TareaForm, { type TareaPayload } from '../components/TareaForm'
import { MovimientosSkeleton } from '../components/ui/skeletons'

const PRIORITY_ORDER = { alta: 0, media: 1, baja: 2 }
const byDueThenPriority = (a: Tarea, b: Tarea) => (a.due_at ?? '9').localeCompare(b.due_at ?? '9') || PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]

const GROUPS: { title: string; tone?: 'danger'; test: (days: number | null) => boolean }[] = [
  { title: 'Vencidas', tone: 'danger', test: (d) => d != null && d < 0 }, // la que vence hoy todavía está a tiempo
  { title: 'Hoy', test: (d) => d === 0 },
  { title: 'Próximos 7 días', test: (d) => d != null && d > 0 && d <= 7 },
  { title: 'Más adelante', test: (d) => d != null && d > 7 },
  { title: 'Sin fecha', test: (d) => d == null },
]

function dueLabel(due: string): string {
  const n = daysUntil(due)
  if (n < 0) return `Vencía el ${fmtDayMonth(due)}`
  return n === 0 ? 'Vence hoy' : n === 1 ? 'Mañana' : `Para el ${fmtDayMonth(due)}`
}

type Filter = 'all' | 'done' | number // number = integrante

export default function Tareas() {
  const { data, isLoading, isError, refetch } = useTareas('all')
  const { create, update, done, undone, remove } = useTareasMutations()
  const { data: me } = useMe()
  const { data: members } = useHouseholdMembers()
  const [filter, setFilter] = useState<Filter>('all')
  const [form, setForm] = useState<'new' | Tarea | null>(null)
  const [deleteItem, setDeleteItem] = useState<Tarea | null>(null)
  const [shareItem, setShareItem] = useState<Tarea | null>(null)

  if (isLoading) return <MovimientosSkeleton />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  const all = data ?? []
  const pendientes = all.filter((t) => t.status === 'pendiente')
  const hechas = all.filter((t) => t.status === 'hecha').sort((a, b) => (b.completed_at ?? '').localeCompare(a.completed_at ?? ''))
  const visibles = (typeof filter === 'number' ? pendientes.filter((t) => t.user_id === filter) : pendientes).sort(byDueThenPriority)
  const tuyas = pendientes.filter((t) => t.user_id === me?.id).length
  const people = (members ?? []).length > 1 ? members! : []
  const editing = form && form !== 'new' ? form : undefined

  const save = (b: TareaPayload) => {
    if (editing) update.mutate({ id: editing.id, ...b }); else create.mutate(b)
    setForm(null)
  }

  const row = (t: Tarea) => {
    const isOwner = me?.id === t.user_id
    const owner = members?.find((m) => m.id === t.user_id)
    const isDone = t.status === 'hecha'
    return (
      <Row key={t.id} done={isDone} title={t.text}
        before={<Check checked={isDone} label={isDone ? `Marcar pendiente: ${t.text}` : `Marcar hecha: ${t.text}`} onToggle={() => (isDone ? undone : done).mutate(t.id)} />}
        sub={(isDone ? t.completed_at : t.due_at || t.priority === 'alta' || (isOwner && (t.shared || t.share_count))) ? (
          <>
            {isDone && t.completed_at && `Hecha el ${fmtDayMonth(parseUtc(t.completed_at))}`}
            {!isDone && t.due_at && <span className={daysUntil(t.due_at) < 0 ? 'is-negative' : undefined}>{dueLabel(t.due_at)}</span>}
            {!isDone && t.priority === 'alta' && <Badge tone="warn" icon="ti-flag">Alta</Badge>}
            {isOwner && <ShareBadge shared={t.shared} count={t.share_count} />}
          </>
        ) : undefined}
        onClick={isOwner ? () => setForm(t) : undefined}
        trailing={<>
          {!isOwner && owner && <Avatar name={owner.name} color={owner.color} size="xs" />}
          <ActionMenu label={t.text} actions={[
            isOwner && { icon: 'ti-edit', label: 'Editar', onSelect: () => setForm(t) },
            isOwner && { icon: 'ti-users', label: 'Compartir', onSelect: () => setShareItem(t) },
            isOwner && { icon: 'ti-trash', label: 'Borrar', danger: true, onSelect: () => setDeleteItem(t) },
          ]} />
        </>} />
    )
  }

  return (
    <Page>
      <PageHeader title="Tareas" subtitle={all.length > 0 && `${pendientes.length} pendiente${pendientes.length === 1 ? '' : 's'}${people.length ? `, ${tuyas} tuya${tuyas === 1 ? '' : 's'}` : ''}`}
        actions={all.length > 0 && <Button icon="ti-plus" onClick={() => setForm('new')}>Nueva</Button>} />

      {all.length === 0 && (
        <EmptyState icon="ti-checkbox" title="Sin tareas" action={<Button variant="primary" onClick={() => setForm('new')}>Crear tarea</Button>}>
          Anotá lo que hay que hacer y tildalo cuando esté.
        </EmptyState>
      )}

      {all.length > 0 && (
        <ChipRow label="Filtrar tareas" scroll>
          <Chip active={filter === 'all'} onClick={() => setFilter('all')}>Todas</Chip>
          {people.map((m) => <Chip key={m.id} active={filter === m.id} onClick={() => setFilter(m.id)}>{m.is_me ? 'Mías' : m.name}</Chip>)}
          <Chip active={filter === 'done'} onClick={() => setFilter('done')}>Hechas</Chip>
        </ChipRow>
      )}

      {filter === 'done'
        ? hechas.length === 0
          ? <EmptyState icon="ti-checkbox" title="Todavía no completaste ninguna" />
          : <Section title="Completadas"><List>{hechas.map(row)}</List></Section>
        : (
          <>
            {GROUPS.map((g) => {
              const items = visibles.filter((t) => g.test(t.due_at ? daysUntil(t.due_at) : null))
              return items.length > 0 && <Section key={g.title} title={g.title} tone={g.tone}><List>{items.map(row)}</List></Section>
            })}
            {all.length > 0 && visibles.length === 0 && <EmptyState icon="ti-circle-check" title="Nada pendiente por acá" />}
          </>
        )}

      <Sheet open={form !== null} onClose={() => setForm(null)} title={editing ? 'Editar tarea' : 'Nueva tarea'}>
        {form !== null && <TareaForm key={editing?.id ?? 'new'} initial={editing} onSubmit={save} />}
      </Sheet>
      <ShareSheet open={shareItem !== null} onClose={() => setShareItem(null)} entity="tareas" id={shareItem?.id ?? null} />
      <ConfirmDialog open={deleteItem !== null} onOpenChange={(o) => { if (!o) setDeleteItem(null) }} title="¿Borrar la tarea?" description={deleteItem ? `“${deleteItem.text}”` : ''}
        onConfirm={() => { if (deleteItem) remove.mutate(deleteItem.id); setDeleteItem(null) }} />
    </Page>
  )
}
