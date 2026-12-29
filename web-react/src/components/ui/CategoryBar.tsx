import { Link } from 'react-router-dom'
import { Money } from '../../lib/privacy'
import Progress from './Progress'

// Con `to`, lleva a los movimientos de esa categoría.
export default function CategoryBar({ label, total, max, to }: { label: string; total: number; max: number; to?: string }) {
  const inner = (
    <>
      <span className="y-catbar__line"><span>{label}</span><span className="pui-num"><Money value={total} /></span></span>
      <Progress value={max > 0 ? (total / max) * 100 : 0} label={`${label} en relación a la categoría con más gasto`} tone="ink" />
    </>
  )
  return to ? <Link to={to} className="y-catbar">{inner}</Link> : <div className="y-catbar">{inner}</div>
}
