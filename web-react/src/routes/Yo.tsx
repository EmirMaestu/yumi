import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useMe } from '../hooks/useMe'
import { apiPost } from '../lib/api'
import { Page, PageHeader, Section } from '../components/ui/Page'
import { Avatar, IconTile } from '../components/ui/Avatar'
import { List, Row } from '../components/ui/List'
import Switch from '../components/ui/Switch'
import ThemeToggle from '../components/ThemeToggle'
import NotifToggle from '../components/NotifToggle'
import CalendarSubscribe from '../components/CalendarSubscribe'
import HouseholdCard from '../components/HouseholdCard'

async function logout() {
  try { await fetch('/logout', { credentials: 'include' }) } catch { /* igual lo mandamos al ingreso */ }
  location.assign('/app/login')
}

export default function Yo() {
  const { data: me } = useMe()
  const qc = useQueryClient()
  const shareAll = !!me?.share_all
  // Cambia lo que ve cada uno en todas las pantallas: se refresca todo.
  const toggleShare = useMutation({
    mutationFn: (on: boolean) => apiPost('/api/settings/share_all', { value: on ? 1 : 0 }),
    onSuccess: () => qc.invalidateQueries(),
  })

  return (
    <Page>
      <PageHeader title="Tu cuenta" />
      <div className="pui-stack">
        <div className="y-profile">
          <Avatar name={me?.name} size="xl" />
          <div><p className="pui-title">{me?.name ?? ' '}</p>{me?.username && <p className="y-muted">@{me.username}</p>}</div>
        </div>

        <HouseholdCard />

        <Section title="Privacidad">
          <List>
            <Row leading={<IconTile icon="ti-lock" />} title="Compartir todo con tu hogar"
              sub={shareAll ? 'Ven tus cuentas, gastos, tareas, listas, notas y agenda' : 'Lo tuyo es privado, salvo lo que compartas a mano'}
              trailing={<Switch label="Compartir todo con tu hogar" checked={shareAll} disabled={toggleShare.isPending || !me} onChange={(on) => toggleShare.mutate(on)} />} />
          </List>
        </Section>

        <Section title="La app">
          <List>
            <ThemeToggle />
            <NotifToggle />
            <CalendarSubscribe />
          </List>
        </Section>

        <Section title="Tus datos y sesión">
          <List>
            {me?.is_admin && <Row to="/admin" leading={<IconTile icon="ti-shield-lock" />} title="Administración" chevron />}
            <Row href="/api/export.csv" download leading={<IconTile icon="ti-download" />} title="Bajar tus movimientos" sub="Un CSV para abrir en Excel o Google Sheets" />
            <Row href="/legacy/" leading={<IconTile icon="ti-external-link" />} title="Abrir la versión anterior" />
            <Row onClick={logout} leading={<IconTile icon="ti-logout" tone="danger" />} title="Cerrar sesión" />
          </List>
        </Section>
      </div>
    </Page>
  )
}
