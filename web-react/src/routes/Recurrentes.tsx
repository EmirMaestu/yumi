import { useEffect, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useRecurring, useRecurringMutations } from '../hooks/useRecurring'
import { useAccounts } from '../hooks/useAccounts'
import { cuotaActual } from '../lib/cards'
import { fmtDayMonth } from '../lib/dates'
import { Money } from '../lib/privacy'
import { type Recurring } from '../lib/types'
import { Page, PageHeader, Section } from '../components/ui/Page'
import { List, Row } from '../components/ui/List'
import { IconTile } from '../components/ui/Avatar'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Progress from '../components/ui/Progress'
import Segmented from '../components/ui/Segmented'
import Sheet from '../components/ui/Sheet'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import ActionMenu from '../components/ui/ActionMenu'
import EmptyState, { ErrorState } from '../components/ui/EmptyState'
import Select from '../components/ui/Select'
import Field from '../components/form/Field'
import TextInput from '../components/form/TextInput'
import PrimaryButton from '../components/form/PrimaryButton'
import { MovimientosSkeleton } from '../components/ui/skeletons'

const schema = z.object({
  description: z.string().trim().min(1, 'Falta la descripción'),
  amount: z.number({ error: 'Poné un monto válido' }).positive('El monto tiene que ser mayor a cero'),
  account_id: z.string().min(1, 'Elegí una cuenta'),
  type: z.enum(['gasto', 'ingreso']),
  day_of_month: z.number({ error: 'Entre 1 y 31' }).int().min(1, 'Entre 1 y 31').max(31, 'Entre 1 y 31'),
  total_installments: z.number().int().min(1, 'Al menos 1').optional().nullable(),
  installments_fired: z.number().int().min(0, 'No puede ser negativo').optional().nullable(),
}).refine((d) => !d.total_installments || (d.installments_fired ?? 0) <= d.total_installments, { message: 'No puede superar el total', path: ['installments_fired'] })
type FormValues = z.infer<typeof schema>

const EMPTY: Partial<FormValues> = { description: '', amount: undefined, account_id: '', type: 'gasto', day_of_month: 1, total_installments: null, installments_fired: null }

// Valores del formulario de edición a partir del ítem real.
export function recurringToFormInitial(item: Recurring): Partial<FormValues> {
  return {
    description: item.description,
    amount: item.amount,
    account_id: String(item.account_id),
    type: item.type ?? 'gasto',
    day_of_month: item.day_of_month ?? 1,
    total_installments: item.total_installments ?? null,
    installments_fired: item.installments_fired ?? null,
  }
}

const optInt = (v: unknown) => (v === '' || v == null || Number.isNaN(Number(v)) ? null : Number(v))

function RecurrenteModal({ open, onClose, initial, title, onSubmit, accountOpts }: {
  open: boolean; onClose: () => void; initial?: Partial<FormValues>; title: string; onSubmit: (data: FormValues) => void; accountOpts: { value: string; label: string }[]
}) {
  const { register, handleSubmit, control, reset, watch, formState: { errors } } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { ...EMPTY, ...initial } })
  useEffect(() => { if (open) reset({ ...EMPTY, ...initial }) }, [open, reset]) // eslint-disable-line react-hooks/exhaustive-deps
  const total = watch('total_installments')

  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <form onSubmit={handleSubmit(onSubmit)} className="pui-form" noValidate>
        {!initial && (
          <Controller name="type" control={control} render={({ field }) => (
            <Segmented label="Tipo" value={field.value} onChange={field.onChange} options={[{ value: 'gasto', label: 'Gasto' }, { value: 'ingreso', label: 'Ingreso' }]} />
          )} />
        )}
        <Field label="Descripción" error={errors.description?.message}><TextInput {...register('description')} placeholder="Alquiler" /></Field>
        <Field label="Monto" error={errors.amount?.message}><TextInput big type="number" inputMode="decimal" step="0.01" placeholder="0" {...register('amount', { valueAsNumber: true })} /></Field>
        <Field label="Cuenta" error={errors.account_id?.message}>
          <Controller name="account_id" control={control} render={({ field }) => <Select value={field.value} onValueChange={field.onChange} options={accountOpts} placeholder="Elegí una cuenta" ariaLabel="Cuenta" />} />
        </Field>
        <Field label="Día del mes" error={errors.day_of_month?.message}><TextInput type="number" inputMode="numeric" min={1} max={31} {...register('day_of_month', { valueAsNumber: true })} /></Field>
        <Field label="Total de cuotas" optional hint="Dejalo vacío si es un pago fijo de todos los meses" error={errors.total_installments?.message}>
          <TextInput type="number" inputMode="numeric" min={1} {...register('total_installments', { setValueAs: optInt })} />
        </Field>
        {!!total && (
          <Field label="Cuotas ya pagadas" error={errors.installments_fired?.message}><TextInput type="number" inputMode="numeric" min={0} placeholder="0" {...register('installments_fired', { setValueAs: optInt })} /></Field>
        )}
        <PrimaryButton type="submit">Guardar</PrimaryButton>
      </form>
    </Sheet>
  )
}

export default function Recurrentes() {
  const recurring = useRecurring(true)
  const accounts = useAccounts()
  const { create, update, remove } = useRecurringMutations()
  const [newOpen, setNewOpen] = useState(false)
  const [editItem, setEditItem] = useState<Recurring | null>(null)
  const [deleteItem, setDeleteItem] = useState<Recurring | null>(null)

  if (recurring.isLoading) return <MovimientosSkeleton />
  if (recurring.isError) return <ErrorState onRetry={() => recurring.refetch()} />

  const accountOpts = (accounts.data ?? []).map((a) => ({ value: String(a.id), label: a.name }))
  const accountName = (id: number) => accounts.data?.find((a) => a.id === id)?.name
  const toBody = (d: FormValues) => ({
    description: d.description, amount: d.amount, account_id: Number(d.account_id), day_of_month: d.day_of_month,
    total_installments: d.total_installments ?? null, installments_fired: d.total_installments ? d.installments_fired ?? 0 : 0,
  })

  const items = recurring.data ?? []
  const active = items.filter((r) => r.active !== 0)
  const groups = [
    { title: 'Fijos todos los meses', rows: active.filter((r) => !r.total_installments) },
    { title: 'En cuotas', rows: active.filter((r) => r.total_installments) },
    { title: 'Pausados', rows: items.filter((r) => r.active === 0) },
  ]

  return (
    <Page>
      <PageHeader title="Recurrentes" back="/finanzas" subtitle="Lo que se paga o se cobra solo, mes a mes" actions={<Button icon="ti-plus" onClick={() => setNewOpen(true)}>Nuevo</Button>} />

      {items.length === 0 && <EmptyState icon="ti-repeat" title="No hay recurrentes cargados">Sumá el alquiler, las suscripciones o una compra en cuotas.</EmptyState>}

      {groups.filter((g) => g.rows.length > 0).map((g) => (
        <Section key={g.title} title={g.title} count={g.rows.length}>
          <List>
            {g.rows.map((r) => {
              const paused = r.active === 0
              const total = r.total_installments ?? 0
              return (
                <Row key={r.id} dimmed={paused} leading={<IconTile icon={total ? 'ti-receipt' : 'ti-repeat'} />} title={r.description}
                  sub={<>{[accountName(r.account_id), paused ? null : r.next_occurrence && `próximo ${fmtDayMonth(r.next_occurrence)}`].filter(Boolean).join(' · ')}{paused && <Badge>Pausado</Badge>}</>}
                  value={<span className={r.type === 'ingreso' ? 'is-positive' : undefined}>{r.type === 'ingreso' && '+'}<Money value={r.amount} currency={r.currency} /></span>}
                  valueSub={total ? `Cuota ${cuotaActual(r)} de ${total}` : undefined}
                  trailing={<ActionMenu label={r.description} actions={[
                    { icon: paused ? 'ti-player-play' : 'ti-player-pause', label: paused ? 'Reactivar' : 'Pausar', onSelect: () => update.mutate({ id: r.id, active: paused ? 1 : 0 }) },
                    { icon: 'ti-edit', label: 'Editar', onSelect: () => setEditItem(r) },
                    { icon: 'ti-trash', label: 'Borrar', danger: true, onSelect: () => setDeleteItem(r) },
                  ]} />}>
                  {total > 0 && <Progress value={((r.installments_fired ?? 0) / total) * 100} label={`Cuotas pagadas de ${r.description}`} />}
                </Row>
              )
            })}
          </List>
        </Section>
      ))}

      <RecurrenteModal open={newOpen} onClose={() => setNewOpen(false)} title="Nuevo recurrente" accountOpts={accountOpts}
        onSubmit={(d) => { create.mutate({ ...toBody(d), type: d.type }); setNewOpen(false) }} />
      <RecurrenteModal key={editItem ? `rec-${editItem.id}` : 'rec-edit'} open={editItem !== null} onClose={() => setEditItem(null)} title="Editar recurrente"
        initial={editItem ? recurringToFormInitial(editItem) : {}} accountOpts={accountOpts}
        onSubmit={(d) => { if (editItem) update.mutate({ id: editItem.id, ...toBody(d) }); setEditItem(null) }} />
      <ConfirmDialog open={deleteItem !== null} onOpenChange={(o) => { if (!o) setDeleteItem(null) }}
        title={`¿Borrar ${deleteItem?.description ?? 'este recurrente'}?`} description="No se vuelve a cargar. Los movimientos que ya generó quedan como están."
        onConfirm={() => { if (deleteItem) remove.mutate(deleteItem.id); setDeleteItem(null) }} />
    </Page>
  )
}
