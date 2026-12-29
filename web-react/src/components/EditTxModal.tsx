import { type SubmitHandler, useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Sheet from './ui/Sheet'
import Select from './ui/Select'
import Segmented from './ui/Segmented'
import Field from './form/Field'
import TextInput from './form/TextInput'
import PrimaryButton from './form/PrimaryButton'
import { useAccounts } from '../hooks/useAccounts'
import { useCategories } from '../hooks/useCategories'
import { useTxMutations } from '../hooks/useTransactions'
import { type Transaction } from '../lib/types'
import { parseAmount } from '../lib/parseAmount'
import { dateToNoonISO } from '../lib/format'

const schema = z.object({
  type: z.enum(['gasto', 'ingreso']),
  amount: z.preprocess((v) => parseAmount(String(v)), z.number({ error: 'Poné un monto válido' }).positive('El monto tiene que ser mayor a cero')),
  description: z.string().min(1, 'Falta la descripción'),
  account_id: z.coerce.number().int(),
  category_id: z.coerce.number().int().optional(),
  occurred_at: z.string().min(1, 'Falta la fecha'),
})
type FormInput = z.input<typeof schema>
type FormOutput = z.output<typeof schema>

export default function EditTxModal({ tx, open, onClose }: { tx: Transaction | null; open: boolean; onClose: () => void }) {
  const accounts = useAccounts()
  const categories = useCategories()
  const { update } = useTxMutations()

  const { register, handleSubmit, control, formState: { errors } } = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(schema),
    values: tx ? {
      type: tx.type,
      amount: String(tx.amount).replace('.', ','),
      description: tx.description,
      account_id: String(tx.account_id),
      category_id: tx.category_id ? String(tx.category_id) : undefined,
      occurred_at: tx.occurred_at.slice(0, 10),
    } : undefined,
  })

  const onSubmit: SubmitHandler<FormOutput> = (v) => {
    if (tx) update.mutate({ id: tx.id, ...v, occurred_at: dateToNoonISO(v.occurred_at) }, { onSuccess: onClose })
  }

  return (
    <Sheet open={open} onClose={onClose} title="Editar movimiento">
      <form onSubmit={handleSubmit(onSubmit)} className="pui-form" noValidate>
        <Controller name="type" control={control} render={({ field }) => (
          <Segmented label="Tipo" value={field.value} onChange={field.onChange} options={[{ value: 'gasto', label: 'Gasto' }, { value: 'ingreso', label: 'Ingreso' }]} />
        )} />
        <Field label="Monto" error={errors.amount?.message}><TextInput big inputMode="decimal" {...register('amount')} /></Field>
        <Field label="Descripción" error={errors.description?.message}><TextInput {...register('description')} /></Field>
        <Field label="Cuenta" error={errors.account_id?.message}>
          <Controller name="account_id" control={control} render={({ field }) => (
            <Select value={field.value ? String(field.value) : undefined} onValueChange={(v) => field.onChange(Number(v))}
              options={(accounts.data ?? []).map((a) => ({ value: String(a.id), label: a.name }))} placeholder="Elegí una cuenta" ariaLabel="Cuenta" />
          )} />
        </Field>
        <Field label="Categoría" optional>
          <Controller name="category_id" control={control} render={({ field }) => (
            <Select value={field.value ? String(field.value) : undefined} onValueChange={(v) => field.onChange(Number(v))}
              options={(categories.data ?? []).map((c) => ({ value: String(c.id), label: c.name }))} placeholder="Sin categoría" ariaLabel="Categoría" />
          )} />
        </Field>
        <Field label="Fecha" error={errors.occurred_at?.message}><TextInput type="date" {...register('occurred_at')} /></Field>
        <PrimaryButton type="submit" loading={update.isPending}>Guardar cambios</PrimaryButton>
      </form>
    </Sheet>
  )
}
