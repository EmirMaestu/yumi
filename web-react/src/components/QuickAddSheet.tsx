import { useEffect, useState } from 'react'
import { type SubmitHandler, useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Sheet from './ui/Sheet'
import Select from './ui/Select'
import Button from './ui/Button'
import Segmented from './ui/Segmented'
import EmptyState from './ui/EmptyState'
import { Chip, ChipRow } from './ui/Chip'
import Field from './form/Field'
import TextInput from './form/TextInput'
import PrimaryButton from './form/PrimaryButton'
import EventoForm from './agenda/EventoForm'
import RecordatorioForm from './agenda/RecordatorioForm'
import TareaForm from './TareaForm'
import NotaForm from './NotaForm'
import { useMe } from '../hooks/useMe'
import { useShareMutation } from '../hooks/useShare'
import { useAccounts } from '../hooks/useAccounts'
import { useCategories } from '../hooks/useCategories'
import { useTxMutations, useTransferMutation } from '../hooks/useTransactions'
import { useTareasMutations } from '../hooks/useTareas'
import { useNotasMutations } from '../hooks/useNotas'
import { useEventos, useEventosMutations } from '../hooks/useEventos'
import { useRecordatoriosMutations } from '../hooks/useRecordatorios'
import { parseAmount } from '../lib/parseAmount'
import { todayISODate, dateToNoonISO } from '../lib/format'
import { CURRENCY_CODES, CURRENCY_OPTS } from '../lib/currencies'
import { defaultAccount, rememberUsed } from '../lib/lastUsed'
import { apiGet } from '../lib/api'

export type QuickType = 'gasto' | 'tarea' | 'nota' | 'evento' | 'recordatorio'
// 'ingreso' abre la pestaña de plata ya parada en Ingreso.
export type AddType = QuickType | 'ingreso'

const QUICK_TYPES: { value: QuickType; label: string }[] = [
  { value: 'gasto', label: 'Plata' },
  { value: 'evento', label: 'Evento' },
  { value: 'recordatorio', label: 'Recordatorio' },
  { value: 'tarea', label: 'Tarea' },
  { value: 'nota', label: 'Nota' },
]

const amount = z.preprocess((v) => parseAmount(String(v)), z.number('Poné un monto válido').positive('Poné un monto mayor a cero'))

const txSchema = z.object({
  type: z.enum(['gasto', 'ingreso']),
  amount,
  description: z.string().trim().min(1, 'Falta descripción'),
  account_id: z.number('Elegí una cuenta').int(),
  category_id: z.number().int().optional(),
  currency: z.enum(CURRENCY_CODES),
  occurred_at: z.string().min(1, 'Elegí la fecha'),
})
type TxInput = z.input<typeof txSchema>
type TxOutput = z.output<typeof txSchema>

const transferSchema = z.object({
  from_account_id: z.string('Elegí de dónde sale').min(1),
  to_account_id: z.string('Elegí a dónde va').min(1),
  amount,
  occurred_at: z.string().min(1, 'Elegí la fecha'),
}).refine((d) => d.from_account_id !== d.to_account_id, { message: 'Elegí dos cuentas distintas', path: ['to_account_id'] })
type TransferInput = z.input<typeof transferSchema>
type TransferOutput = z.output<typeof transferSchema>

type Tipo = 'gasto' | 'ingreso' | 'transferencia'

function PlataForm({ onClose, initial }: { onClose: () => void; initial: Tipo }) {
  const [tipo, setTipo] = useState<Tipo>(initial)
  const accounts = useAccounts()
  if (accounts.data?.length === 0) {
    return (
      <EmptyState small icon="ti-building-bank" title="Primero sumá una cuenta" action={<Button variant="primary" to="/cuentas" onClick={onClose}>Ir a Cuentas</Button>}>
        Efectivo, un banco o una billetera: de ahí sale y entra la plata.
      </EmptyState>
    )
  }
  return (
    <div className="pui-form">
      <Segmented label="Tipo de movimiento" value={tipo} onChange={setTipo} options={[{ value: 'gasto', label: 'Gasto' }, { value: 'ingreso', label: 'Ingreso' }, { value: 'transferencia', label: 'Transferencia' }]} />
      {tipo === 'transferencia' ? <TransferForm onClose={onClose} /> : <TxForm key={tipo} tipo={tipo} onClose={onClose} />}
    </div>
  )
}

function TxForm({ tipo, onClose }: { tipo: 'gasto' | 'ingreso'; onClose: () => void }) {
  const accounts = useAccounts()
  const categories = useCategories()
  const { create } = useTxMutations()
  const { register, handleSubmit, control, watch, setValue, getValues, formState: { errors } } = useForm<TxInput, unknown, TxOutput>({
    resolver: zodResolver(txSchema),
    defaultValues: { type: tipo, currency: 'ARS', occurred_at: todayISODate(), description: '', account_id: defaultAccount(tipo, accounts.data ?? []) },
  })
  const [suggested, setSuggested] = useState(false)
  const desc = watch('description')
  const catVal = watch('category_id')

  // Las cuentas pueden llegar después de abrir la hoja.
  useEffect(() => {
    if (accounts.data && !getValues('account_id')) setValue('account_id', defaultAccount(tipo, accounts.data) as number)
  }, [accounts.data, getValues, setValue, tipo])

  // Sugiere categoría medio segundo después de escribir, si no elegiste una.
  useEffect(() => {
    if (!desc || catVal) return
    const id = setTimeout(async () => {
      try {
        const r = await apiGet<{ category_id: number | null }>(`/api/categories/suggest?description=${encodeURIComponent(desc)}`)
        if (r.category_id) { setValue('category_id', r.category_id); setSuggested(true) }
      } catch { /* la sugerencia es un extra: si falla, se elige a mano */ }
    }, 500)
    return () => clearTimeout(id)
  }, [desc, catVal, setValue])

  const onSubmit: SubmitHandler<TxOutput> = (v) => create.mutate({ ...v, occurred_at: dateToNoonISO(v.occurred_at) }, { onSuccess: () => { rememberUsed(v.account_id, v.category_id); onClose() } })
  const accountOpts = (accounts.data ?? []).map((a) => ({ value: String(a.id), label: a.name }))
  const categoryOpts = (categories.data ?? []).map((c) => ({ value: String(c.id), label: c.name }))

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="pui-form" noValidate>
      <div className="y-form__amount">
        <Field label="Monto" error={errors.amount?.message}><TextInput big inputMode="decimal" placeholder="0" autoComplete="off" {...register('amount')} /></Field>
        <Field label="Moneda"><Controller name="currency" control={control} render={({ field }) => <Select value={field.value} onValueChange={field.onChange} options={CURRENCY_OPTS} ariaLabel="Moneda" />} /></Field>
      </div>
      <Field label="Descripción" error={errors.description?.message}><TextInput placeholder={tipo === 'gasto' ? 'Verdulería' : 'Sueldo'} {...register('description')} /></Field>
      <div className="pui-form__row">
        <Field label="Cuenta" error={errors.account_id?.message}>
          <Controller name="account_id" control={control} render={({ field }) => <Select value={field.value ? String(field.value) : undefined} onValueChange={(v) => field.onChange(Number(v))} options={accountOpts} placeholder="Elegí una cuenta" ariaLabel="Cuenta" />} />
        </Field>
        <Field label="Categoría" optional hint={suggested && catVal ? 'La sugerimos nosotros, podés cambiarla' : undefined}>
          <Controller name="category_id" control={control} render={({ field }) => <Select value={field.value ? String(field.value) : undefined} onValueChange={(v) => { field.onChange(Number(v)); setSuggested(false) }} options={categoryOpts} placeholder="Sin categoría" ariaLabel="Categoría" />} />
        </Field>
      </div>
      <Field label="Fecha" error={errors.occurred_at?.message}><TextInput type="date" {...register('occurred_at')} /></Field>
      <PrimaryButton type="submit" loading={create.isPending}>{tipo === 'gasto' ? 'Guardar gasto' : 'Guardar ingreso'}</PrimaryButton>
    </form>
  )
}

function TransferForm({ onClose }: { onClose: () => void }) {
  const accounts = useAccounts()
  const transfer = useTransferMutation()
  const { register, handleSubmit, control, watch, formState: { errors } } = useForm<TransferInput, unknown, TransferOutput>({
    resolver: zodResolver(transferSchema),
    defaultValues: { occurred_at: todayISODate() },
  })
  const from = watch('from_account_id')
  const to = watch('to_account_id')
  const opts = (accounts.data ?? []).map((a) => ({ value: String(a.id), label: a.name }))
  const onSubmit: SubmitHandler<TransferOutput> = (v) => transfer.mutate(
    { from_account_id: Number(v.from_account_id), to_account_id: Number(v.to_account_id), amount: v.amount, occurred_at: dateToNoonISO(v.occurred_at) },
    { onSuccess: onClose },
  )

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="pui-form" noValidate>
      <Field label="Monto" error={errors.amount?.message}><TextInput big inputMode="decimal" placeholder="0" autoComplete="off" {...register('amount')} /></Field>
      <div className="pui-form__row">
        <Field label="Desde" error={errors.from_account_id?.message}>
          <Controller name="from_account_id" control={control} render={({ field }) => <Select value={field.value} onValueChange={field.onChange} options={opts.filter((o) => o.value !== to)} placeholder="Elegí una cuenta" ariaLabel="Cuenta de origen" />} />
        </Field>
        <Field label="Hacia" error={errors.to_account_id?.message}>
          <Controller name="to_account_id" control={control} render={({ field }) => <Select value={field.value} onValueChange={field.onChange} options={opts.filter((o) => o.value !== from)} placeholder="Elegí una cuenta" ariaLabel="Cuenta de destino" />} />
        </Field>
      </div>
      <Field label="Fecha" error={errors.occurred_at?.message}><TextInput type="date" {...register('occurred_at')} /></Field>
      <PrimaryButton type="submit" loading={transfer.isPending}>Guardar transferencia</PrimaryButton>
    </form>
  )
}

// Cada alta vive en su componente: la hoja solo consulta y guarda lo que se eligió.
function NuevaTarea({ onClose }: { onClose: () => void }) {
  const { create } = useTareasMutations()
  return <TareaForm loading={create.isPending} onSubmit={(b) => create.mutate(b, { onSuccess: onClose })} />
}
function NuevaNota({ onClose }: { onClose: () => void }) {
  const { create } = useNotasMutations()
  return <NotaForm loading={create.isPending} onSubmit={(b) => create.mutate(b, { onSuccess: onClose })} />
}
function NuevoEvento({ onClose }: { onClose: () => void }) {
  const { create } = useEventosMutations()
  const shareEv = useShareMutation('eventos')
  const { data: me } = useMe()
  const others = me?.others ?? []
  const partner = others.length === 1 ? others[0].name : others.length ? 'tu hogar' : null
  return <EventoForm partnerLabel={partner} loading={create.isPending} onSubmit={({ share, ...b }) => create.mutate(b, { onSuccess: (res) => { if (share && res?.id) shareEv.mutate({ id: res.id, shared: 1 }); onClose() } })} />
}
function NuevoRecordatorio({ onClose }: { onClose: () => void }) {
  const { create } = useRecordatoriosMutations()
  const { data: eventos } = useEventos(false)
  return <RecordatorioForm events={eventos ?? []} loading={create.isPending} onSubmit={(b) => create.mutate(b, { onSuccess: onClose })} />
}

function AddBody({ initialType, onClose }: { initialType: AddType; onClose: () => void }) {
  const [type, setType] = useState<QuickType>(initialType === 'ingreso' ? 'gasto' : initialType)
  return (
    <div className="pui-form">
      <ChipRow label="Qué querés agregar" scroll>{QUICK_TYPES.map((t) => <Chip key={t.value} active={type === t.value} onClick={() => setType(t.value)}>{t.label}</Chip>)}</ChipRow>
      {type === 'gasto' && <PlataForm onClose={onClose} initial={initialType === 'ingreso' ? 'ingreso' : 'gasto'} />}
      {type === 'tarea' && <NuevaTarea onClose={onClose} />}
      {type === 'nota' && <NuevaNota onClose={onClose} />}
      {type === 'evento' && <NuevoEvento onClose={onClose} />}
      {type === 'recordatorio' && <NuevoRecordatorio onClose={onClose} />}
    </div>
  )
}

export default function QuickAddSheet({ open, onClose, initialType = 'gasto' }: { open: boolean; onClose: () => void; initialType?: AddType }) {
  return <Sheet open={open} onClose={onClose} title="Agregar">{open && <AddBody key={initialType} initialType={initialType} onClose={onClose} />}</Sheet>
}
