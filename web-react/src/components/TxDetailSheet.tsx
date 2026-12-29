import Sheet from './ui/Sheet'
import Select from './ui/Select'
import Button from './ui/Button'
import Badge from './ui/Badge'
import Field from './form/Field'
import { useCategories } from '../hooks/useCategories'
import { useTxMutations } from '../hooks/useTransactions'
import { Money } from '../lib/privacy'
import { dateToNoonISO, todayISODate } from '../lib/format'
import { fmtFullDate, parseUtc } from '../lib/dates'
import { type Transaction } from '../lib/types'

const KIND_LABEL: Record<string, string> = { transfer: 'Transferencia', card_payment: 'Pago de tarjeta', adjustment: 'Ajuste de saldo' }

export default function TxDetailSheet({ tx, open, onClose, onEdit, onDelete }: {
  tx: Transaction | null; open: boolean; onClose: () => void; onEdit: (tx: Transaction) => void; onDelete: (tx: Transaction) => void
}) {
  const categories = useCategories()
  const { update, create } = useTxMutations()
  if (!tx) return null

  const isSpecial = !!tx.kind && tx.kind !== 'normal'
  const duplicate = () => create.mutate({
    type: tx.type, amount: tx.amount, currency: tx.currency, account_id: tx.account_id,
    category_id: tx.category_id ?? undefined, description: tx.description, occurred_at: dateToNoonISO(todayISODate()),
  }, { onSuccess: onClose })

  const history = [
    tx.created_at && `Cargado el ${fmtFullDate(parseUtc(tx.created_at))}${tx.owner_name ? ` por ${tx.owner_name}` : ''}`,
    tx.updated_at && `editado el ${fmtFullDate(parseUtc(tx.updated_at))}`,
  ].filter(Boolean).join(', ')

  return (
    <Sheet open={open} onClose={onClose} title={tx.description || (tx.type === 'ingreso' ? 'Ingreso' : 'Gasto')}>
      <div className="pui-stack">
        <div>
          <div className={`pui-money pui-money--hero${tx.type === 'ingreso' && !isSpecial ? ' is-positive' : ''}`}>{tx.type === 'ingreso' && !isSpecial && '+'}<Money value={tx.amount} currency={tx.currency} /></div>
          {isSpecial && <Badge>{KIND_LABEL[tx.kind!] ?? tx.kind}</Badge>}
        </div>
        <dl className="pui-dl">
          <div><dt>Tipo</dt><dd>{tx.type === 'ingreso' ? 'Ingreso' : 'Gasto'}</dd></div>
          <div><dt>Cuenta</dt><dd>{tx.acc_name ?? tx.account_name ?? 'Sin cuenta'}</dd></div>
          <div><dt>Fecha</dt><dd>{fmtFullDate(tx.occurred_at)}</dd></div>
        </dl>
        {!isSpecial && (
          <Field label="Categoría">
            <Select value={tx.category_id ? String(tx.category_id) : undefined}
              onValueChange={(v) => update.mutate({ id: tx.id, category_id: Number(v) }, { onSuccess: onClose })}
              options={(categories.data ?? []).map((c) => ({ value: String(c.id), label: c.name }))} placeholder="Sin categoría" ariaLabel="Categoría" />
          </Field>
        )}
        {history && <p className="y-footnote">{history}</p>}
        <div className="y-actions">
          {!isSpecial && <Button icon="ti-edit" onClick={() => { onEdit(tx); onClose() }}>Editar</Button>}
          {!isSpecial && <Button icon="ti-copy" loading={create.isPending} onClick={duplicate}>Duplicar</Button>}
          <Button variant="danger-soft" icon="ti-trash" onClick={() => { onDelete(tx); onClose() }}>Borrar</Button>
        </div>
      </div>
    </Sheet>
  )
}
