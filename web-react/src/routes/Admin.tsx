import { useState } from 'react'
import { useMe } from '../hooks/useMe'
import { useAdminOverview, useAdminUsers, useAdminUserMutations, useAdminReferrals, useAdminHouseholds } from '../hooks/useAdmin'
import { type AdminUser } from '../lib/types'
import { planLabel } from '../lib/format'
import { Page, PageHeader, Section } from '../components/ui/Page'
import { Avatar, IconTile } from '../components/ui/Avatar'
import { List, Row } from '../components/ui/List'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Notice from '../components/ui/Notice'
import Progress from '../components/ui/Progress'
import StatNumber from '../components/ui/StatNumber'
import Select from '../components/ui/Select'
import ActionMenu from '../components/ui/ActionMenu'
import CopyField from '../components/ui/CopyField'
import Sheet from '../components/ui/Sheet'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import EmptyState, { ErrorState } from '../components/ui/EmptyState'
import Field from '../components/form/Field'
import TextInput from '../components/form/TextInput'
import PrimaryButton from '../components/form/PrimaryButton'
import { ListSkeleton, MovimientosSkeleton } from '../components/ui/skeletons'

// Los costos de IA son en dólares y de centavos: por debajo de 1 van con 4 decimales.
const fmtUsd = (n: number) => `US$ ${(n || 0).toLocaleString('es-AR', n >= 1 || !n ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { minimumFractionDigits: 4, maximumFractionDigits: 4 })}`
const fmtInt = (n: number) => (n || 0).toLocaleString('es-AR')

function shortModel(m: string): string {
  const [, family, major, minor] = /(haiku|sonnet|opus|fable)-(\d+)(?:-(\d{1,2})(?!\d))?/.exec(m) ?? []
  return family ? `${family[0].toUpperCase()}${family.slice(1)} ${major}${minor ? `.${minor}` : ''}` : m
}

export default function Admin() {
  const { data: me } = useMe()
  const ov = useAdminOverview()

  if (me && me.is_admin === false) {
    return (
      <Page>
        <PageHeader title="Administración" back="/yo" />
        <EmptyState icon="ti-shield-lock" title="Esta parte es solo para administradores" />
      </Page>
    )
  }
  if (ov.isLoading) return <MovimientosSkeleton />

  // Solo confiamos en la respuesta si tiene la forma esperada.
  const o = ov.data && typeof ov.data === 'object' && (ov.data as { caps?: unknown }).caps ? ov.data : undefined
  if (!o) return <Page><PageHeader title="Administración" back="/yo" /><ErrorState onRetry={() => ov.refetch()} /></Page>
  const capUsed = o.caps.daily_global_usd > 0 ? (o.cost_today / o.caps.daily_global_usd) * 100 : 0

  return (
    <Page wide>
      <PageHeader title="Administración" back="/yo" />
      <div className="pui-stack">
        {!o.usage_ready && <Notice tone="warn" icon="ti-alert-circle">Todavía no hay datos de uso: se registran a medida que el bot recibe mensajes.</Notice>}

        <div className="pui-stats">
          <StatNumber label="Costo de hoy">{fmtUsd(o.cost_today)}</StatNumber>
          <StatNumber label="Costo del mes">{fmtUsd(o.cost_month)}</StatNumber>
          <StatNumber label={`Mensajes de hoy, ${fmtInt(o.calls_today)} llamadas`}>{fmtInt(o.msgs_today)}</StatNumber>
          <StatNumber label={`Usuarios activos, de ${fmtInt(o.users_total)}`}>{fmtInt(o.users_active)}</StatNumber>
        </div>

        <div className="y-cols">
          <div className="pui-stack">
            <Section title="Tope de gasto por día">
              <Card>
                <p><span className="pui-money pui-money--lg">{fmtUsd(o.cost_today)}</span> <span className="y-muted">de {fmtUsd(o.caps.daily_global_usd)}</span></p>
                <Progress value={capUsed} tone={capUsed >= 100 ? 'danger' : capUsed >= 85 ? 'warn' : undefined} label="Uso del tope diario" />
                <p className="y-muted y-gap">Al llegar al tope, el bot pausa hasta mañana. El plan gratis tiene {o.caps.free_daily_msgs} mensajes por día.</p>
              </Card>
            </Section>
            <Usuarios systemCost={o.cost_month_system} />
          </div>
          <div className="pui-stack">
            {o.by_model.length > 0 && (
              <Section title="Uso por modelo este mes">
                <List>
                  {o.by_model.map((m) => <Row key={m.model} title={shortModel(m.model)} value={fmtUsd(m.cost_usd)} sub={`${fmtInt(m.calls)} llamadas, ${fmtInt(m.input_tokens)} tokens de entrada y ${fmtInt(m.output_tokens)} de salida`} />)}
                </List>
              </Section>
            )}
            <Hogares />
            <Referidos />
          </div>
        </div>
      </div>
    </Page>
  )
}

function Usuarios({ systemCost }: { systemCost: number }) {
  const us = useAdminUsers()
  const { update } = useAdminUserMutations()
  const [rename, setRename] = useState<AdminUser | null>(null)
  const [deactivate, setDeactivate] = useState<AdminUser | null>(null)
  const plans = (us.data?.plans ?? ['free', 'pareja', 'pro']).map((p) => ({ value: p, label: planLabel(p) }))

  return (
    <Section title="Usuarios" count={us.data?.users?.length}>
      {us.isLoading ? <ListSkeleton rows={3} /> : us.isError ? <ErrorState onRetry={() => us.refetch()} /> : (
        <List>
          {us.data?.users?.map((u) => (
            <Row key={u.id} dimmed={!u.active} leading={<Avatar name={u.name} />} title={<>{u.name}{u.is_admin && <> <Badge tone="accent">Admin</Badge></>}{!u.active && <> <Badge>Inactivo</Badge></>}</>}
              sub={`@${u.username}`} value={fmtUsd(u.cost_month)} valueSub={`${fmtInt(u.msgs_today)} mensajes hoy`}
              trailing={<ActionMenu label={u.name} actions={[
                { icon: 'ti-edit', label: 'Cambiar nombre', onSelect: () => setRename(u) },
                u.active ? { icon: 'ti-user-off', label: 'Desactivar', danger: true, onSelect: () => setDeactivate(u) }
                  : { icon: 'ti-user-check', label: 'Reactivar', onSelect: () => update.mutate({ id: u.id, active: true }) },
              ]} />}>
              <Select variant="pill" ariaLabel={`Plan de ${u.name}`} value={u.plan} onValueChange={(plan) => update.mutate({ id: u.id, plan })} options={plans} />
            </Row>
          ))}
          {systemCost > 0 && <Row leading={<IconTile icon="ti-settings" />} title="Sistema" sub="Búsqueda de precios y resumen diario" value={fmtUsd(systemCost)} valueSub="Este mes" />}
        </List>
      )}
      <Sheet open={!!rename} onClose={() => setRename(null)} title="Cambiar nombre">
        {rename && <RenameForm initial={rename.name} loading={update.isPending} onSubmit={(name) => update.mutate({ id: rename.id, name }, { onSuccess: () => setRename(null) })} />}
      </Sheet>
      <ConfirmDialog open={!!deactivate} onOpenChange={(open) => { if (!open) setDeactivate(null) }} title={`¿Desactivar a ${deactivate?.name ?? ''}?`} confirmLabel="Desactivar"
        description="No va a poder usar el bot ni la app hasta que lo reactives. No se borra nada."
        onConfirm={() => { if (deactivate) update.mutate({ id: deactivate.id, active: false }); setDeactivate(null) }} />
    </Section>
  )
}

function RenameForm({ initial, loading, onSubmit }: { initial: string; loading: boolean; onSubmit: (name: string) => void }) {
  const [name, setName] = useState(initial)
  const [error, setError] = useState('')
  return (
    <form className="pui-form" noValidate onSubmit={(e) => { e.preventDefault(); if (name.trim()) onSubmit(name.trim()); else setError('Poné un nombre') }}>
      <Field label="Nombre" error={error}><TextInput value={name} onChange={(e) => { setName(e.target.value); setError('') }} /></Field>
      <PrimaryButton type="submit" loading={loading}>Guardar nombre</PrimaryButton>
    </form>
  )
}

function Hogares() {
  const hh = useAdminHouseholds()
  const list = hh.data?.households ?? []
  return (
    <Section title="Hogares" count={hh.data ? list.length : undefined}>
      {hh.isLoading ? <ListSkeleton rows={2} /> : hh.isError ? <ErrorState onRetry={() => hh.refetch()} /> : (
        <List>
          {list.map((h) => (
            <Row key={h.household_id} leading={<Avatar name={h.members[0]?.name} />}
              title={h.members.map((m) => m.name).join(', ') || `Hogar ${h.household_id}`}
              sub={h.daily_msgs >= 100000 ? 'Mensajes sin límite' : `${fmtInt(h.daily_msgs)} mensajes por día`}
              value={`${h.size} de ${h.cap}`} valueSub={planLabel(h.plan)} />
          ))}
        </List>
      )}
    </Section>
  )
}

function Referidos() {
  const { data: me } = useMe()
  const refs = useAdminReferrals()
  const users = refs.data?.users ?? []
  const mine = users.find((u) => u.id === me?.id)
  return (
    <Section title="Invitaciones">
      {refs.isLoading ? <ListSkeleton rows={2} /> : refs.isError ? <ErrorState onRetry={() => refs.refetch()} /> : (
        <div className="pui-stack">
          {refs.data && !refs.data.ready && <Notice tone="warn" icon="ti-alert-circle">Reiniciá el bot para que genere los códigos de invitación.</Notice>}
          {mine && (
            <Card tone="fog" className="y-invite">
              {mine.invite_link_wa && <div><p className="pui-label-group">Tu enlace por WhatsApp</p><CopyField text={mine.invite_link_wa} /></div>}
              {mine.invite_link && <div><p className="pui-label-group">Tu enlace por Telegram</p><CopyField text={mine.invite_link} /></div>}
              {!mine.invite_link_wa && !mine.invite_link && <p>Tu código es <strong>{mine.referral_code ?? 'todavía no hay'}</strong>. Para tener enlaces, configurá <code className="pui-code">BOT_USERNAME</code> o <code className="pui-code">WHATSAPP_NUMBER</code> en el servidor.</p>}
            </Card>
          )}
          <List>
            {users.map((u) => <Row key={u.id} title={u.name} sub={u.referred_by_name ? `Por invitación de ${u.referred_by_name}` : undefined} valueSub={u.invited_count > 0 ? `Invitó a ${u.invited_count}` : 'Sin invitados'} />)}
          </List>
        </div>
      )}
    </Section>
  )
}
