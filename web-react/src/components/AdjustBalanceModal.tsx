import { useState } from 'react'
import Sheet from './ui/Sheet'
import Select from './ui/Select'
import Field from './form/Field'
import TextInput from './form/TextInput'
import PrimaryButton from './form/PrimaryButton'
import { useTxMutations } from '../hooks/useTransactions'
import { parseAmount } from '../lib/parseAmount'
import { useMoney } from '../lib/privacy'
import { type Balance, type Currency } from '../lib/types'
import { nowLocalInput } from '../lib/dates'

export default function AdjustBalanceModal({ account, open, onClose }: { account: { id: number; name: string; balances?: Balance[] }; open: boolean; onClose: () => void }) {
  const money = useMoney()
  const balances = account.balances ?? []
  const [currency, setCurrency] = useState<Currency>(balances[0]?.currency ?? 'ARS')
  const [newBalance, setNewBalance] = useState('')
  const [error, setError] = useState('')
  const { create } = useTxMutations()
  const current = balances.find((b) => b.currency === currency)?.balance ?? 0

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const nuevo = parseAmount(newBalance)
    if (isNaN(nuevo)) { setError('Poné un monto válido'); return }
    const diff = Math.round((nuevo - current) * 100) / 100
    if (diff === 0) { onClose(); return }
    create.mutate({
      type: diff > 0 ? 'ingreso' : 'gasto', amount: Math.abs(diff), currency, account_id: account.id,
      description: 'Ajuste de saldo', kind: 'adjustment', occurred_at: nowLocalInput(),
    }, { onSuccess: onClose })
  }

  return (
    <Sheet open={open} onClose={onClose} title={`Ajustar saldo de ${account.name}`}>
      <form onSubmit={submit} className="pui-form" noValidate>
        {balances.length > 1 && (
          <Field label="Moneda">
            <Select value={currency} onValueChange={(v) => { setCurrency(v as Currency); setNewBalance('') }} options={balances.map((b) => ({ value: b.currency, label: b.currency }))} ariaLabel="Moneda" />
          </Field>
        )}
        <Field label="Saldo real" error={error} hint={`Hoy Yumi tiene ${money(current, currency)}. El ajuste no cuenta como gasto ni como ingreso.`}>
          <TextInput big inputMode="decimal" value={newBalance} onChange={(e) => { setNewBalance(e.target.value); setError('') }} placeholder="0" />
        </Field>
        <PrimaryButton type="submit" loading={create.isPending}>Ajustar saldo</PrimaryButton>
      </form>
    </Sheet>
  )
}
