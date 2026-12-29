import { useHousehold } from '../hooks/useHousehold'
import { Section } from './ui/Page'
import Card from './ui/Card'
import Badge from './ui/Badge'
import Button from './ui/Button'
import CopyField from './ui/CopyField'
import { Avatar } from './ui/Avatar'
import { List, Row } from './ui/List'
import { planLabel } from '../lib/format'

const MESSAGE = 'Te invito a compartir todo en Yumi: listas, gastos y agenda. Tocá este enlace y mandá el mensaje que aparece:'

// Quiénes están en el hogar y cómo sumar a alguien. El enlace lo tiene que abrir la
// persona invitada (le abre el chat de Yumi con su código), por eso acá se comparte.
export default function HouseholdCard() {
  const { data: h } = useHousehold()
  if (!h) return null
  const link = h.whatsapp || h.telegram || ''
  const canShare = typeof navigator.share === 'function'
  const share = () => { navigator.share({ title: 'Sumate a mi hogar en Yumi', text: MESSAGE, url: link }).catch(() => { /* canceló */ }) }

  return (
    <Section title="Tu hogar" action={<Badge>{`Plan ${planLabel(h.plan)}`}</Badge>}>
      <List>{h.members.map((m) => <Row key={m.id} leading={<Avatar name={m.name} color={m.color} />} title={m.name} sub={m.is_me ? 'Vos' : undefined} />)}</List>
      <Card tone="fog" className="y-invite">
        {h.cap <= 1
          ? <p>Tu plan es para una persona. Con uno de pareja o familia comparten listas, gastos y agenda.</p>
          : h.slots <= 0
            ? <p>Ya son {h.current} de {h.cap}: el hogar está completo.</p>
            : (
              <>
                <div>
                  <p className="pui-title pui-title--xs">Sumá a alguien</p>
                  <p className="y-muted">{h.slots === 1 ? 'Queda un lugar' : `Quedan ${h.slots} lugares`}. Mandale el enlace: cuando lo abra y envíe el mensaje, ya comparten todo.</p>
                </div>
                {link && <CopyField text={link} />}
                {link && (
                  <div className="pui-actions">
                    <Button icon="ti-brand-whatsapp" href={`https://wa.me/?text=${encodeURIComponent(`${MESSAGE} ${link}`)}`} target="_blank" rel="noreferrer">WhatsApp</Button>
                    {h.telegram && <Button icon="ti-brand-telegram" href={`https://t.me/share/url?url=${encodeURIComponent(h.telegram)}&text=${encodeURIComponent(MESSAGE)}`} target="_blank" rel="noreferrer">Telegram</Button>}
                    {canShare && <Button icon="ti-share" onClick={share}>Otra app</Button>}
                  </div>
                )}
              </>
            )}
      </Card>
    </Section>
  )
}
