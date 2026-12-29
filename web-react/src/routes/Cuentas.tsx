import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { apiPost } from '../lib/api'
import { notifyOk, notifyErr } from '../lib/notify'
import { useAccountsWithBalances, useAccountMutations, useArchivedAccounts } from '../hooks/useAccounts'
import { useRecurring } from '../hooks/useRecurring'
import { type Account } from '../lib/types'
import { ACCOUNT_TYPES } from '../lib/accountTypes'
import { arsBalance, enCuotas, deudaTotal, foreignBalances } from '../lib/cards'
import { Money } from '../lib/privacy'
import { Page, PageHeader, Section } from '../components/ui/Page'
import { List, Row } from '../components/ui/List'
import { IconTile } from '../components/ui/Avatar'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import ActionMenu from '../components/ui/ActionMenu'
import { CuentasSkeleton } from '../components/ui/skeletons'
import EmptyState, { ErrorState } from '../components/ui/EmptyState'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import AccountForm from '../components/AccountForm'
import AdjustBalanceModal from '../components/AdjustBalanceModal'

const AFFECTED = ['transactions', 'accounts', 'accounts-balances', 'overview2', 'recurring', 'vencimientos']

export default function Cuentas() {
  const { data, isLoading, isError, refetch } = useAccountsWithBalances()
  const recurring = useRecurring(true)
  const { remove, update } = useAccountMutations()
  const archived = useArchivedAccounts(true)
  const [showArchived, setShowArchived] = useState(false)
  const qc = useQueryClient()

  const [createOpen, setCreateOpen] = useState(false)
  const [editAccount, setEditAccount] = useState<Account | null>(null)
  const [deleteAccount, setDeleteAccount] = useState<Account | null>(null)
  const [adjustAccount, setAdjustAccount] = useState<Account | null>(null)
  const [shareAccount, setShareAccount] = useState<Account | null>(null)

  const toggleShared = async (a: Account) => {
    const shared = !a.shared
    try {
      await apiPost('/api/share', { entity: 'accounts', id: a.id, shared: shared ? 1 : 0 })
      for (const key of AFFECTED) qc.invalidateQueries({ queryKey: [key] })
      notifyOk(shared ? 'Cuenta compartida' : 'Ahora la cuenta es privada')
    } catch (e) { notifyErr(e) }
  }

  if (isLoading) return <CuentasSkeleton />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  const all = data ?? []
  const own = all.filter((a) => a.type !== 'credito')
  const credit = all.filter((a) => a.type === 'credito')

  const row = (a: Account) => {
    const type = ACCOUNT_TYPES[a.type]
    const isCredit = a.type === 'credito'
    const balances = a.balances ?? []
    return (
      <Row key={a.id} leading={<IconTile icon={type?.icon ?? 'ti-wallet'} />} title={a.name}
        sub={<>{type?.label ?? a.type}{a.shared ? <Badge icon="ti-users">Compartida</Badge> : <Badge icon="ti-lock">Privada</Badge>}</>}
        value={isCredit ? <Money value={deudaTotal(a.id, a, recurring.data)} /> : balances.length === 0 ? <span className="is-muted">Sin movimientos</span>
          : <span className="y-balances">{balances.map((b) => <span key={b.currency} className={b.balance < 0 ? 'is-negative' : undefined}><Money value={b.balance} currency={b.currency} /></span>)}</span>}
        valueSub={isCredit ? 'Deuda' : undefined}
        trailing={<ActionMenu label={a.name} actions={[
          { icon: 'ti-scale', label: 'Ajustar saldo', onSelect: () => setAdjustAccount(a) },
          { icon: a.shared ? 'ti-lock' : 'ti-users', label: a.shared ? 'Hacer privada' : 'Compartir', onSelect: () => setShareAccount(a) },
          { icon: 'ti-edit', label: 'Editar', onSelect: () => setEditAccount(a) },
          { icon: 'ti-trash', label: 'Borrar', danger: true, onSelect: () => setDeleteAccount(a) },
        ]} />}>
        {isCredit && (
          <span className="pui-row__sub">
            <span>{'Consumos '}<Money value={Math.abs(arsBalance(a))} />{' · En cuotas '}<Money value={enCuotas(a.id, recurring.data)} />{foreignBalances(a).map((b) => <span key={b.currency}>{' · '}<Money value={Math.abs(b.balance)} currency={b.currency} /></span>)}</span>
          </span>
        )}
      </Row>
    )
  }

  return (
    <Page>
      <PageHeader title="Cuentas" back="/finanzas"
        subtitle={own.length > 0 && <><Money value={own.reduce((s, a) => s + arsBalance(a), 0)} /> disponible en pesos</>}
        actions={<Button icon="ti-plus" onClick={() => setCreateOpen(true)}>Nueva</Button>} />

      {all.length === 0 && <EmptyState icon="ti-wallet" title="Todavía no tenés cuentas">Sumá tu efectivo, tu banco o tu billetera para ver cuánta plata tenés.</EmptyState>}
      {own.length > 0 && <Section title="Tu plata"><List>{own.map(row)}</List></Section>}
      {credit.length > 0 && <Section title="Tarjetas de crédito"><List>{credit.map(row)}</List></Section>}

      {(archived.data?.length ?? 0) > 0 && (
        <Section title="Archivadas" count={archived.data!.length} action={<Button variant="ghost" size="sm" aria-expanded={showArchived} onClick={() => setShowArchived((s) => !s)}>{showArchived ? 'Ocultar' : 'Ver'}</Button>}>
          {showArchived && (
            <List>
              {archived.data!.map((a) => (
                <Row key={a.id} leading={<IconTile icon={ACCOUNT_TYPES[a.type]?.icon ?? 'ti-wallet'} />} title={a.name} sub={ACCOUNT_TYPES[a.type]?.label}
                  trailing={<Button size="sm" onClick={() => update.mutate({ id: a.id, active: 1 })}>Restaurar</Button>} />
              ))}
            </List>
          )}
        </Section>
      )}

      {all.length > 0 && <p className="y-footnote">Las cuentas privadas no aparecen en el resumen compartido, pero sí cuentan en tu patrimonio.</p>}

      <AccountForm open={createOpen} onClose={() => setCreateOpen(false)} />
      <AccountForm key={editAccount ? `acc-${editAccount.id}` : 'acc-edit'} account={editAccount} open={editAccount !== null} onClose={() => setEditAccount(null)} />
      <ConfirmDialog open={deleteAccount !== null} onOpenChange={(o) => { if (!o) setDeleteAccount(null) }}
        title={`¿Borrar ${deleteAccount?.name ?? 'esta cuenta'}?`} description="Si tiene movimientos, queda archivada y la podés restaurar."
        onConfirm={() => { if (deleteAccount) remove.mutate(deleteAccount.id); setDeleteAccount(null) }} />
      <ConfirmDialog open={shareAccount !== null} onOpenChange={(o) => { if (!o) setShareAccount(null) }} tone="primary"
        title={shareAccount?.shared ? `¿Hacer privada ${shareAccount.name}?` : `¿Compartir ${shareAccount?.name ?? ''}?`}
        description={shareAccount?.shared ? 'Tu hogar deja de ver esta cuenta y sus movimientos.' : 'Tu hogar va a ver esta cuenta y todos sus movimientos.'}
        confirmLabel={shareAccount?.shared ? 'Hacer privada' : 'Compartir'}
        onConfirm={() => { if (shareAccount) toggleShared(shareAccount); setShareAccount(null) }} />
      {adjustAccount && <AdjustBalanceModal key={adjustAccount.id} account={adjustAccount} open onClose={() => setAdjustAccount(null)} />}
    </Page>
  )
}
