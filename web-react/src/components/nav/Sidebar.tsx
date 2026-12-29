import { Link, NavLink } from 'react-router-dom'
import { SIDEBAR_GROUPS, SIDEBAR_TOP, type NavItem } from './navItems'
import { useMe } from '../../hooks/useMe'
import Button from '../ui/Button'
import Icon from '../ui/Icon'
import { Avatar } from '../ui/Avatar'
import Logo from './Logo'

export default function Sidebar({ onAdd }: { onAdd: () => void }) {
  const { data: me } = useMe()
  const partner = me?.others?.[0]?.name
  return (
    <aside className="pui-side">
      <Link to="/" className="pui-brand" aria-label="Yumi, ir al inicio"><Logo /></Link>
      <div className="y-side__add"><Button variant="primary" icon="ti-plus" block onClick={onAdd}>Agregar</Button></div>
      <nav className="pui-side__scroll" aria-label="Navegación principal">
        <Items items={SIDEBAR_TOP} label="Principal" />
        {SIDEBAR_GROUPS.map((g) => <Group key={g.title} title={g.title} items={g.items} />)}
        {me?.is_admin && <Group title="Administración" items={[{ to: '/admin', label: 'Panel', icon: 'ti-shield-lock' }]} />}
      </nav>
      <div className="pui-side__foot">
        <NavLink to="/yo" className="pui-account">
          <Avatar name={me?.name} />
          <span className="pui-account__body"><span className="pui-account__name">{me?.name ?? 'Tu cuenta'}</span><span className="pui-account__sub">{partner ? `Con ${partner}` : 'Perfil y ajustes'}</span></span>
          <Icon name="ti-chevron-right" />
        </NavLink>
      </div>
    </aside>
  )
}

function Group({ title, items }: { title: string; items: NavItem[] }) {
  return <><h2 className="pui-nav__label">{title}</h2><Items items={items} label={title} /></>
}

function Items({ items, label }: { items: NavItem[]; label: string }) {
  return (
    <ul className="pui-nav" aria-label={label}>
      {items.map((i) => (
        <li key={i.to}><NavLink to={i.to} end={i.to === '/'} className="pui-navitem"><Icon name={i.icon} /><span className="pui-navitem__label">{i.label}</span></NavLink></li>
      ))}
    </ul>
  )
}
