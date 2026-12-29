import { useEffect, useRef, useState } from 'react'
import Sheet from './ui/Sheet'
import Select from './ui/Select'
import Icon from './ui/Icon'
import Button from './ui/Button'
import EmptyState from './ui/EmptyState'
import { useAccounts } from '../hooks/useAccounts'
import { useCategories } from '../hooks/useCategories'
import { useQuickExpense } from '../hooks/useTransactions'
import { parseAmount } from '../lib/parseAmount'
import { todayISODate, dateToNoonISO } from '../lib/format'
import { lastAccount, lastCategory, rememberUsed } from '../lib/lastUsed'

const NO_CAT = 'none' // Radix Select no admite value=''
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', 'del']

// "1234,5" -> "1.234,5"
function displayAmount(raw: string): string {
  const [int, dec] = raw.split(',')
  return (int || '0').replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (dec === undefined ? '' : `,${dec}`)
}

function nextAmount(cur: string, key: string): string {
  if (key === 'del') return cur.slice(0, -1)
  if (key === ',') return cur.includes(',') ? cur : `${cur || '0'},`
  if ((cur.split(',')[1]?.length ?? 0) >= 2) return cur // dos decimales
  if (cur.replace(',', '').length >= 12) return cur
  return cur === '0' ? key : cur + key
}

// Cargar un gasto en segundos: monto, y listo. Cuenta y categoría arrancan con las últimas usadas.
export default function KeypadExpenseSheet({ open, onClose, onChangeType }: { open: boolean; onClose: () => void; onChangeType: () => void }) {
  return <Sheet open={open} onClose={onClose} title="Nuevo gasto">{open && <KeypadBody onClose={onClose} onChangeType={onChangeType} />}</Sheet>
}

function KeypadBody({ onClose, onChangeType }: { onClose: () => void; onChangeType: () => void }) {
  const accounts = useAccounts()
  const categories = useCategories()
  const quick = useQuickExpense()
  const [raw, setRaw] = useState('')
  const [pickedAccount, setAccount] = useState<number>()
  const [pickedCategory, setCategory] = useState<number | null>() // null = sin categoría, a propósito
  const accountId = pickedAccount ?? lastAccount(accounts.data ?? [])
  const categoryId = pickedCategory === undefined ? lastCategory(categories.data ?? []) : pickedCategory ?? undefined

  const value = parseAmount(raw)
  const canSave = value > 0 && !!accountId && !quick.isPending
  const save = () => {
    if (!canSave) return
    quick.mutate(
      { type: 'gasto', amount: value, currency: 'ARS', account_id: accountId, category_id: categoryId, occurred_at: dateToNoonISO(todayISODate()) },
      { onSuccess: () => { rememberUsed(accountId, categoryId); onClose() } },
    )
  }

  // En la computadora también se escribe con el teclado.
  const saveRef = useRef(save)
  useEffect(() => { saveRef.current = save })
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      if (e.metaKey || e.ctrlKey || e.altKey || el?.closest('[role="listbox"],[role="combobox"]')) return
      const key = e.key === 'Backspace' ? 'del' : e.key === '.' ? ',' : e.key
      if (KEYS.includes(key)) { e.preventDefault(); setRaw((c) => nextAmount(c, key)) }
      else if (e.key === 'Enter' && !el?.closest('button,a')) { e.preventDefault(); saveRef.current() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  if (accounts.data?.length === 0) {
    return (
      <EmptyState small icon="ti-building-bank" title="Primero sumá una cuenta" action={<Button variant="primary" to="/cuentas" onClick={onClose}>Ir a Cuentas</Button>}>
        Efectivo, un banco o una billetera: de ahí sale la plata.
      </EmptyState>
    )
  }

  return (
    <div className="y-keypad">
      <p className="y-keypad__amount" aria-live="polite" data-empty={!raw || undefined} style={{ '--pui-len': displayAmount(raw).length } as React.CSSProperties}>
        <span>$</span>{displayAmount(raw)}
      </p>
      <div className="y-keypad__pick">
        <Select variant="pill" value={accountId ? String(accountId) : undefined} onValueChange={(v) => setAccount(Number(v))} placeholder="Cuenta" ariaLabel="Cuenta"
          options={(accounts.data ?? []).map((a) => ({ value: String(a.id), label: a.name }))} />
        <Select variant="pill" value={categoryId ? String(categoryId) : NO_CAT} onValueChange={(v) => setCategory(v === NO_CAT ? null : Number(v))} ariaLabel="Categoría"
          options={[{ value: NO_CAT, label: 'Sin categoría' }, ...(categories.data ?? []).map((c) => ({ value: String(c.id), label: c.name }))]} />
      </div>
      <div className="pui-pad">
        {KEYS.map((k) => (
          <button key={k} type="button" className="pui-pad__key" aria-label={k === 'del' ? 'Borrar' : k === ',' ? 'Coma' : k} onClick={() => setRaw((c) => nextAmount(c, k))}>
            {k === 'del' ? <Icon name="ti-backspace" /> : k}
          </button>
        ))}
      </div>
      <div className="y-submit">
        <Button variant="primary" size="lg" block onClick={save} loading={quick.isPending} disabled={!(value > 0) || !accountId}>Guardar gasto</Button>
        <Button variant="ghost" block onClick={onChangeType}>Agregar detalle u otra cosa</Button>
      </div>
    </div>
  )
}
