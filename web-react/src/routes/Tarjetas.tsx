import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useVencimientos } from '../hooks/useVencimientos'
import { useAccountsWithBalances, useAccountMutations } from '../hooks/useAccounts'
import { useRecurring } from '../hooks/useRecurring'
import { Money } from '../lib/privacy'
import { type Account } from '../lib/types'
import { cicloEnCurso, aPagarCard, aPagarTotal } from '../lib/cards'
import { daysUntil, fmtDayMonth } from '../lib/dates'
import { Page, PageHeader } from '../components/ui/Page'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Icon from '../components/ui/Icon'
import Button from '../components/ui/Button'
import { IconTile } from '../components/ui/Avatar'
import ActionMenu from '../components/ui/ActionMenu'
import { TarjetasSkeleton } from '../components/ui/skeletons'
import EmptyState, { ErrorState } from '../components/ui/EmptyState'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import AccountForm from '../components/AccountForm'

export default function Tarjetas() {
  const venc = useVencimientos()
  const accounts = useAccountsWithBalances()
  const recurring = useRecurring(true)
  const { remove } = useAccountMutations()
  const [createOpen, setCreateOpen] = useState(false)
  const [editCard, setEditCard] = useState<Account | null>(null)
  const [deleteCard, setDeleteCard] = useState<Account | null>(null)

  if (accounts.isLoading) return <TarjetasSkeleton />
  if (accounts.isError) return <ErrorState onRetry={() => accounts.refetch()} />
  const cards = accounts.data?.filter((a) => a.type === 'credito') ?? []
  const total = aPagarTotal(venc.data)

  return (
    <Page>
      <PageHeader title="Tarjetas" back="/finanzas" subtitle={total > 0 ? <><Money value={total} /> a pagar entre todas</> : undefined}
        actions={<Button icon="ti-plus" onClick={() => setCreateOpen(true)}>Nueva</Button>} />

      {cards.length === 0 && <EmptyState icon="ti-credit-card" title="Todavía no cargaste tarjetas">Sumá una con su día de cierre y de vencimiento, y Yumi te dice cuánto vas a pagar.</EmptyState>}

      <div className="y-cardgrid">
        {cards.map((card) => {
          const v = venc.data?.find((x) => x.account_id === card.id)
          const aPagar = aPagarCard(v)                              // ciclo cerrado: lo que vence
          const enCurso = cicloEnCurso(card.id, v, recurring.data)  // próximo resumen (proyección)
          const dias = v?.next_closing ? daysUntil(v.next_closing) : null
          return (
            <Card key={card.id} className="y-paycard">
              <div className="y-paycard__head">
                <IconTile icon="ti-credit-card" />
                <h2><Link to={`/tarjetas/${card.id}`} className="y-stretched">{card.name}</Link></h2>
                {dias !== null && dias >= 0 && dias <= 5 && <Badge tone="warn">{dias === 0 ? 'Cierra hoy' : `Cierra en ${dias} día${dias === 1 ? '' : 's'}`}</Badge>}
                <ActionMenu label={card.name} actions={[
                  { icon: 'ti-edit', label: 'Editar', onSelect: () => setEditCard(card) },
                  { icon: 'ti-trash', label: 'Borrar', danger: true, onSelect: () => setDeleteCard(card) },
                ]} />
              </div>
              <span className="pui-stat__label">Resumen a pagar</span>
              {aPagar > 0 ? <span className="pui-money pui-money--lg"><Money value={aPagar} /></span> : <span className="y-paycard__clear"><Icon name="ti-confetti" />Sin resumen pendiente</span>}
              <p className="y-muted">
                Próximo resumen{v?.next_closing ? ` (cierra ${fmtDayMonth(v.next_closing)})` : ''}: <Money value={enCurso} />
                {!v && ' · cargá cierre y vencimiento'}
              </p>
            </Card>
          )
        })}
      </div>

      <AccountForm open={createOpen} onClose={() => setCreateOpen(false)} defaultType="credito" />
      <AccountForm key={editCard ? `card-${editCard.id}` : 'card-edit'} account={editCard} open={editCard !== null} onClose={() => setEditCard(null)} defaultType="credito" />
      <ConfirmDialog open={deleteCard !== null} onOpenChange={(o) => { if (!o) setDeleteCard(null) }}
        title={`¿Borrar ${deleteCard?.name ?? 'esta tarjeta'}?`} description="Si tiene movimientos, queda archivada y la podés restaurar desde Cuentas."
        onConfirm={() => { if (deleteCard) remove.mutate(deleteCard.id); setDeleteCard(null) }} />
    </Page>
  )
}
