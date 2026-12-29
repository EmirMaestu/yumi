import { useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAccountMutations } from '../hooks/useAccounts'
import { type Account } from '../lib/types'
import { ACCOUNT_TYPES } from '../lib/accountTypes'
import Sheet from './ui/Sheet'
import Select from './ui/Select'
import Field from './form/Field'
import TextInput from './form/TextInput'
import PrimaryButton from './form/PrimaryButton'

const day = z.number({ error: 'Entre 1 y 31' }).int().min(1, 'Entre 1 y 31').max(31, 'Entre 1 y 31').optional()
const schema = z.object({
  name: z.string().trim().min(1, 'Ponele un nombre'),
  type: z.enum(['efectivo', 'billetera', 'debito', 'credito', 'banco', 'dolares', 'cripto', 'inversion']),
  closing_day: day,
  due_day: day,
  credit_limit: z.number({ error: 'Poné un monto válido' }).nonnegative('No puede ser negativo').optional(),
})
type FormValues = z.infer<typeof schema>

const TYPE_OPTS = Object.entries(ACCOUNT_TYPES).map(([value, t]) => ({ value, label: t.label }))
const optNum = (v: unknown) => (v === '' || v == null ? undefined : Number(v))

export default function AccountForm({ account, open, onClose, defaultType = 'banco' }: {
  account?: Account | null; open: boolean; onClose: () => void; defaultType?: Account['type']
}) {
  const { create, update } = useAccountMutations()
  const isEdit = !!account
  const { register, handleSubmit, control, watch, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', type: defaultType, closing_day: 1, due_day: 1 },
  })

  useEffect(() => {
    if (!open) return
    reset(account
      ? { name: account.name, type: account.type, closing_day: account.closing_day ?? 1, due_day: account.due_day ?? 1, credit_limit: account.credit_limit ?? undefined }
      : { name: '', type: defaultType, closing_day: 1, due_day: 1, credit_limit: undefined })
  }, [open, account, defaultType, reset])

  const isCredit = watch('type') === 'credito'
  const noun = defaultType === 'credito' ? 'tarjeta' : 'cuenta'

  const submit = (v: FormValues) => {
    const body: Partial<Account> = { name: v.name, type: v.type }
    if (isCredit) Object.assign(body, { closing_day: v.closing_day, due_day: v.due_day, credit_limit: v.credit_limit ?? null })
    if (account) update.mutate({ id: account.id, ...body }, { onSuccess: onClose })
    else create.mutate(body, { onSuccess: onClose })
  }

  return (
    <Sheet open={open} onClose={onClose} title={isEdit ? `Editar ${noun}` : `Nueva ${noun}`}>
      <form onSubmit={handleSubmit(submit)} className="pui-form" noValidate>
        <Field label="Nombre" error={errors.name?.message}><TextInput {...register('name')} placeholder={isCredit ? 'Visa Galicia' : 'Mercado Pago'} /></Field>
        <Field label="Tipo">
          <Controller name="type" control={control} render={({ field }) => <Select value={field.value} onValueChange={field.onChange} options={TYPE_OPTS} ariaLabel="Tipo de cuenta" />} />
        </Field>
        {isCredit && (
          <>
            <div className="y-form__pair">
              <Field label="Día de cierre" error={errors.closing_day?.message}><TextInput type="number" inputMode="numeric" min={1} max={31} {...register('closing_day', { setValueAs: optNum })} /></Field>
              <Field label="Día de vencimiento" error={errors.due_day?.message}><TextInput type="number" inputMode="numeric" min={1} max={31} {...register('due_day', { setValueAs: optNum })} /></Field>
            </div>
            <Field label="Límite de crédito" optional hint="Sirve para ver cuánto te queda disponible" error={errors.credit_limit?.message}>
              <TextInput type="number" inputMode="decimal" step="0.01" placeholder="2000000" {...register('credit_limit', { setValueAs: optNum })} />
            </Field>
          </>
        )}
        <PrimaryButton type="submit" loading={create.isPending || update.isPending}>{isEdit ? 'Guardar cambios' : `Crear ${noun}`}</PrimaryButton>
      </form>
    </Sheet>
  )
}
