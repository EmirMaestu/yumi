import { Link } from 'react-router-dom'
import Icon from './Icon'

// Acción circular con su palabra debajo: lo que más se hace desde un inicio.
export default function QuickAction({ icon, label, to, onClick, primary }: { icon: string; label: string; to?: string; onClick?: () => void; primary?: boolean }) {
  const cls = `pui-action${primary ? ' pui-action--primary' : ''}`
  const inner = <><span className="pui-action__icon"><Icon name={icon} /></span>{label}</>
  return to ? <Link to={to} className={cls}>{inner}</Link> : <button type="button" className={cls} onClick={onClick}>{inner}</button>
}
