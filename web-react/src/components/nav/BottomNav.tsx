import { NavLink } from 'react-router-dom'
import { BOTTOM_NAV, type NavItem } from './navItems'
import Icon from '../ui/Icon'

export default function BottomNav({ onAdd, onMore }: { onAdd: () => void; onMore: () => void }) {
  return (
    <nav className="pui-tabbar" aria-label="Navegación principal">
      {BOTTOM_NAV.slice(0, 2).map((i) => <Item key={i.to} {...i} />)}
      <button type="button" className="pui-tab pui-tab--add" onClick={onAdd} aria-label="Agregar"><span className="pui-tab__icon"><Icon name="ti-plus" /></span></button>
      {BOTTOM_NAV.slice(2).map((i) => <Item key={i.to} {...i} />)}
      <button type="button" className="pui-tab" onClick={onMore}><span className="pui-tab__icon"><Icon name="ti-menu-2" /></span><span className="pui-tab__label">Más</span></button>
    </nav>
  )
}

function Item({ to, label, icon }: NavItem) {
  return <NavLink to={to} end={to === '/'} className="pui-tab"><span className="pui-tab__icon"><Icon name={icon} /></span><span className="pui-tab__label">{label}</span></NavLink>
}
