import { useState } from 'react'
import { useEventos, useEventosMutations } from '../hooks/useEventos'
import { useRecordatorios, useRecordatoriosMutations, type SnoozePreset } from '../hooks/useRecordatorios'
import { useMe } from '../hooks/useMe'
import { useHouseholdMembers, useShareMutation } from '../hooks/useShare'
import { type Evento, type Recordatorio } from '../lib/types'
import { cleanReminderText } from '../lib/format'
import { addDays, dayKey, fmtTime, nowLocalInput, parseLocal } from '../lib/dates'
import { type AgendaItem, dayLabel, eventOccurrences, groupByDay, recurrenceLabel, reminderOffsetLabel } from '../lib/agenda'
import { Page, PageHeader, Section } from '../components/ui/Page'
import { List, Row } from '../components/ui/List'
import { Avatar } from '../components/ui/Avatar'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import ActionMenu from '../components/ui/ActionMenu'
import Sheet from '../components/ui/Sheet'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import EmptyState, { ErrorState } from '../components/ui/EmptyState'
import ShareSheet from '../components/ui/ShareSheet'
import ShareBadge from '../components/ui/ShareBadge'
import EventoForm, { type EventoPayload } from '../components/agenda/EventoForm'
import RecordatorioForm, { type RecordatorioPayload } from '../components/agenda/RecordatorioForm'
import { MovimientosSkeleton } from '../components/ui/skeletons'

type Form = { kind: 'evento'; item?: Evento } | { kind: 'recordatorio'; item?: Recordatorio }
const WEEKDAY = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
const SNOOZE: { preset: SnoozePreset; label: string }[] = [
  { preset: '1h', label: 'Posponer 1 hora' },
  { preset: 'manana', label: 'Posponer a mañana' },
  { preset: 'semana', label: 'Posponer una semana' },
]

export default function Agenda() {
  const eventos = useEventos(false)
  const pasados = useEventos(true)
  const recordatorios = useRecordatorios(false)
  const evMut = useEventosMutations()
  const recMut = useRecordatoriosMutations()
  const shareEv = useShareMutation('eventos')
  const { data: me } = useMe()
  const { data: members } = useHouseholdMembers()
  const [form, setForm] = useState<Form | null>(null)
  const [deleteItem, setDeleteItem] = useState<AgendaItem | null>(null)
  const [shareItem, setShareItem] = useState<AgendaItem | null>(null)
  const [selectedDay, setSelectedDay] = useState<string | null>(null)
  const [showPast, setShowPast] = useState(false)

  if (eventos.isLoading || recordatorios.isLoading) return <MovimientosSkeleton />
  if (eventos.isError || recordatorios.isError) return <ErrorState onRetry={() => { eventos.refetch(); recordatorios.refetch() }} />

  const others = (members ?? []).filter((m) => !m.is_me)
  const partnerLabel = others.length === 1 ? others[0].name : others.length > 1 ? 'todos' : null
  const today = dayKey()
  const now = nowLocalInput()

  const items: AgendaItem[] = [
    ...[...(eventos.data ?? []), ...(pasados.data ?? [])].flatMap((e) => eventOccurrences(e).map((at): AgendaItem => ({ kind: 'evento', data: e, at }))),
    ...(recordatorios.data ?? []).filter((r) => !r.event_id).map((r): AgendaItem => ({ kind: 'recordatorio', data: r, at: nowLocalInput(parseLocal(r.remind_at)) })),
  ]
  const groups = groupByDay(items)
  const upcoming = groups.filter(([d]) => d >= today)
  const past = groups.filter(([d]) => d < today).reverse()
  // Accesos directos: solo las próximas dos semanas, para que "jueves 4" no sea ambiguo.
  const lastQuickDay = addDays(today, 13)
  const quickDays = upcoming.filter(([d]) => d <= lastQuickDay)
  const nPast = past.reduce((n, [, l]) => n + l.length, 0)
  const activeDay = selectedDay && upcoming.some(([d]) => d === selectedDay) ? selectedDay : null
  const weekEnd = addDays(today, 7)
  const nWeek = items.filter((i) => i.at >= now && i.at.slice(0, 10) <= weekEnd).length

  const saveEvento = ({ share, ...b }: EventoPayload) => {
    const item = form?.kind === 'evento' ? form.item : undefined
    if (item) evMut.update.mutate({ id: item.id, ...b })
    else evMut.create.mutate(b, { onSuccess: (res) => { if (share && res?.id) shareEv.mutate({ id: res.id, shared: 1 }) } })
    setForm(null)
  }
  const saveRecordatorio = (b: RecordatorioPayload) => {
    const item = form?.kind === 'recordatorio' ? form.item : undefined
    if (item) recMut.update.mutate({ id: item.id, ...b })
    else recMut.create.mutate(b)
    setForm(null)
  }

  const row = (it: AgendaItem) => {
    const isOwner = me?.id === it.data.user_id
    const owner = members?.find((m) => m.id === it.data.user_id)
    const ownerDot = !isOwner && owner && <Avatar name={owner.name} color={owner.color} size="xs" />
    const badges = (
      <>
        {recurrenceLabel(it.data.recurrence) && <Badge icon="ti-repeat">{recurrenceLabel(it.data.recurrence)}</Badge>}
        {isOwner && <ShareBadge shared={it.data.shared} count={it.data.share_count} />}
      </>
    )
    const hasBadges = !!recurrenceLabel(it.data.recurrence) || (isOwner && !!(it.data.shared || it.data.share_count))
    const common = [
      isOwner && { icon: 'ti-users', label: 'Compartir', onSelect: () => setShareItem(it) },
      isOwner && { icon: 'ti-trash', label: 'Borrar', danger: true, onSelect: () => setDeleteItem(it) },
    ]

    if (it.kind === 'evento') {
      const e = it.data
      const reminders = e.reminders ?? []
      // Si se repite, el aviso se corre con cada repetición: decimos solo que tiene.
      const aviso = reminders[0] && (e.recurrence ? 'con aviso' : `aviso ${reminderOffsetLabel(reminders[0].remind_at, e.starts_at)}`)
      return (
        <Row key={`e${e.id}-${it.at}`} dimmed={it.at < now} leading={<span className="y-time">{fmtTime(it.at)}</span>} title={e.title}
          sub={[e.location, aviso, e.notes].filter(Boolean).join(' · ') || undefined} onClick={() => setForm({ kind: 'evento', item: e })}
          trailing={<>{ownerDot}<ActionMenu label={e.title} actions={[
            { icon: 'ti-edit', label: 'Editar', onSelect: () => setForm({ kind: 'evento', item: e }) },
            ...reminders.map((r) => ({ icon: 'ti-bell-off', label: e.recurrence ? 'Quitar aviso' : `Quitar aviso de ${reminderOffsetLabel(r.remind_at, e.starts_at)}`, onSelect: () => recMut.remove.mutate(r.id) })),
            ...common,
          ]} /></>}>
          {hasBadges && <div className="y-badges">{badges}</div>}
        </Row>
      )
    }
    const r = it.data
    const text = cleanReminderText(r.text)
    return (
      <Row key={`r${r.id}`} dimmed={it.at < now} leading={<span className="y-time">{fmtTime(it.at)}</span>} title={text} onClick={() => setForm({ kind: 'recordatorio', item: r })}
        sub={it.at < now ? 'Recordatorio · ya pasó' : 'Recordatorio · te avisamos a la hora'}
        trailing={<>{ownerDot}<ActionMenu label={text} actions={[
          ...SNOOZE.map((s) => ({ icon: 'ti-clock', label: s.label, onSelect: () => recMut.snooze.mutate({ id: r.id, preset: s.preset }) })),
          { icon: 'ti-edit', label: 'Editar', onSelect: () => setForm({ kind: 'recordatorio', item: r }) },
          ...common,
        ]} /></>}>
        {hasBadges && <div className="y-badges">{badges}</div>}
      </Row>
    )
  }

  return (
    <Page>
      <PageHeader title="Agenda" subtitle={items.length > 0 && (nWeek === 0 ? 'Nada en los próximos 7 días' : `${nWeek} cosa${nWeek === 1 ? '' : 's'} en los próximos 7 días`)}
        actions={<><Button icon="ti-plus" onClick={() => setForm({ kind: 'evento' })}>Evento</Button><Button icon="ti-bell-plus" onClick={() => setForm({ kind: 'recordatorio' })}>Recordatorio</Button></>} />

      {quickDays.length > 1 && (
        <div className="y-days" role="group" aria-label="Ver un día">
          {quickDays.map(([key]) => {
            const d = parseLocal(key)
            return (
              <button key={key} type="button" aria-pressed={key === activeDay} aria-label={dayLabel(key)} onClick={() => setSelectedDay(key === activeDay ? null : key)}>
                <span>{key === today ? 'Hoy' : WEEKDAY[d.getDay()]}</span><strong>{d.getDate()}</strong>
              </button>
            )
          })}
        </div>
      )}

      {upcoming.length === 0 && (
        <EmptyState icon="ti-calendar" title={past.length ? 'Nada por delante' : 'Sin eventos ni recordatorios'} action={<Button variant="primary" onClick={() => setForm({ kind: 'evento' })}>Agendar algo</Button>}>
          Turnos, cumpleaños, planes. Yumi te avisa antes.
        </EmptyState>
      )}

      {upcoming.filter(([d]) => !activeDay || d === activeDay).map(([d, list]) => (
        <Section key={d} title={dayLabel(d)}><List>{list.map(row)}</List></Section>
      ))}
      {activeDay && <Button variant="ghost" onClick={() => setSelectedDay(null)}>Ver todos los días</Button>}

      {nPast > 0 && !activeDay && (
        <div className="y-more"><Button variant="ghost" onClick={() => setShowPast((v) => !v)}>{showPast ? 'Ocultar lo que ya pasó' : `Ver lo que ya pasó (${nPast})`}</Button></div>
      )}
      {showPast && !activeDay && past.map(([d, list]) => <Section key={d} title={dayLabel(d)}><List>{list.map(row)}</List></Section>)}

      <Sheet open={form !== null} onClose={() => setForm(null)} title={form ? `${form.item ? 'Editar' : 'Nuevo'} ${form.kind}` : ''}>
        {form?.kind === 'evento' && <EventoForm initial={form.item} partnerLabel={partnerLabel} onSubmit={saveEvento} />}
        {form?.kind === 'recordatorio' && <RecordatorioForm initial={form.item} events={eventos.data ?? []} onSubmit={saveRecordatorio} />}
      </Sheet>
      <ConfirmDialog open={deleteItem !== null} onOpenChange={(o) => { if (!o) setDeleteItem(null) }}
        title={deleteItem?.kind === 'evento' ? `¿Borrar ${deleteItem.data.title}?` : '¿Borrar el recordatorio?'}
        description={deleteItem?.data.recurrence ? 'Se borran también todas sus repeticiones.' : deleteItem?.kind === 'recordatorio' ? `“${cleanReminderText(deleteItem.data.text)}”` : 'Se borran también sus avisos.'}
        onConfirm={() => {
          if (deleteItem?.kind === 'evento') evMut.remove.mutate(deleteItem.data.id)
          else if (deleteItem) recMut.remove.mutate(deleteItem.data.id)
          setDeleteItem(null)
        }} />
      <ShareSheet open={shareItem !== null} onClose={() => setShareItem(null)} entity={shareItem?.kind === 'recordatorio' ? 'recordatorios' : 'eventos'} id={shareItem?.data.id ?? null} />
    </Page>
  )
}
