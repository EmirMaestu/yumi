import { type ReactNode } from 'react'
import { type Transaction } from '../lib/types'
import { Money } from '../lib/privacy'
import { IconTile } from './ui/Avatar'
import { Row } from './ui/List'

// Un movimiento, igual en todas las pantallas. extra = lo que sigue a la categoría.
export default function TxRow({ tx, extra, onClick, to, before, trailing }: { tx: Transaction; extra?: string; onClick?: () => void; to?: string; before?: ReactNode; trailing?: ReactNode }) {
  const transfer = tx.kind === 'transfer' || tx.kind === 'card_payment'
  const kind = tx.kind === 'card_payment' ? 'Pago de tarjeta' : tx.kind === 'transfer' ? 'Transferencia' : tx.kind === 'adjustment' ? 'Ajuste' : tx.cat_name ?? 'Sin categoría'
  const income = tx.type === 'ingreso' && !transfer
  return (
    <Row before={before} trailing={trailing} onClick={onClick} to={to}
      leading={transfer ? <IconTile icon="ti-arrows-left-right" />
        : tx.cat_icon ? <IconTile emoji={tx.cat_icon} icon="ti-tag" color={tx.cat_color} />
          : <IconTile icon={tx.type === 'ingreso' ? 'ti-arrow-down' : 'ti-receipt'} color={tx.cat_color} />}
      title={tx.description || (tx.type === 'ingreso' ? 'Ingreso' : 'Gasto')}
      sub={[kind, extra].filter(Boolean).join(' · ')}
      value={<span className={income ? 'is-positive' : transfer ? 'is-muted' : undefined}>{transfer ? '' : income ? '+' : ''}<Money value={Math.abs(tx.amount)} currency={tx.currency} /></span>}
    />
  )
}
