import { useState } from 'react'
import Sheet from './ui/Sheet'
import Select from './ui/Select'
import Field from './form/Field'
import TextInput from './form/TextInput'
import PrimaryButton from './form/PrimaryButton'
import { useAccountsWithBalances } from '../hooks/useAccounts'
import { useTransferMutation } from '../hooks/useTransactions'
import { parseAmount } from '../lib/parseAmount'
import { todayISODate, dateToNoonISO } from '../lib/format'
import { useMoney } from '../lib/privacy'

// Pago de tarjeta: transferencia desde una cuenta que no es de crédito. Baja la
// deuda de la tarjeta sin contarse como gasto.
export default function PayCardModal({ card, defaultAmount, open, onClose }: { card: { id: number; name: string }; defaultAmount: number; open: boolean; onClose: () => void }) {
  const accounts = useAccountsWithBalances()
  const transfer = useTransferMutation('Pago registrado. Tu deuda se actualizó')
  const money = useMoney()
  const [fromId, setFromId] = useState<string | undefined>()
  const [amount, setAmount] = useState(defaultAmount > 0 ? String(defaultAmount).replace('.', ',') : '')
  const [date, setDate] = useState(todayISODate())
  const [errors, setErrors] = useState<{ from?: string; amount?: string }>({})

  const fromOpts = (accounts.data ?? []).filter((a) => a.type !== 'credito' && a.id !== card.id).map((a) => ({ value: String(a.id), label: a.name }))

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const monto = parseAmount(amount)
    const errs = { from: fromId ? undefined : 'Elegí la cuenta desde la que pagás', amount: monto > 0 ? undefined : 'Poné un monto válido' }
    setErrors(errs)
    if (errs.from || errs.amount) return
    transfer.mutate({ from_account_id: Number(fromId), to_account_id: card.id, amount: monto, occurred_at: dateToNoonISO(date) }, { onSuccess: onClose })
  }

  return (
    <Sheet open={open} onClose={onClose} title={`Pagar ${card.name}`}>
      <form onSubmit={submit} className="pui-form" noValidate>
        <Field label="Monto" error={errors.amount} hint={defaultAmount > 0 ? `Resumen a pagar: ${money(defaultAmount)}` : undefined}>
          <TextInput big inputMode="decimal" value={amount} placeholder="0" onChange={(e) => { setAmount(e.target.value); setErrors((x) => ({ ...x, amount: undefined })) }} />
        </Field>
        <Field label="Pagar desde" error={errors.from}>
          <Select value={fromId} onValueChange={(v) => { setFromId(v); setErrors((x) => ({ ...x, from: undefined })) }} options={fromOpts} placeholder="Elegí una cuenta" ariaLabel="Cuenta de origen" />
        </Field>
        <Field label="Fecha"><TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
        <PrimaryButton type="submit" loading={transfer.isPending} >Registrar pago</PrimaryButton>
      </form>
    </Sheet>
  )
}
