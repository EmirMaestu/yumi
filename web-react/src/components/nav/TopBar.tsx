import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ScopeToggle from './ScopeToggle'
import { usePrivacy } from '../../lib/privacy'
import IconButton from '../ui/IconButton'
import Icon from '../ui/Icon'
import Logo from './Logo'

function EyeButton() {
  const { hidden, toggle } = usePrivacy()
  return <IconButton icon={hidden ? 'ti-eye-off' : 'ti-eye'} label={hidden ? 'Mostrar montos' : 'Ocultar montos'} onClick={toggle} />
}

// Celular y tablet: barra fija arriba.
export function MobileTopBar() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 4)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])
  return (
    <header className="pui-topbar" data-scrolled={scrolled}>
      <Link to="/" className="pui-brand" aria-label="Yumi, ir al inicio"><Logo /></Link>
      <div className="pui-topbar__end">
        <ScopeToggle />
        <EyeButton />
        <Link to="/buscar" aria-label="Buscar" title="Buscar" className="pui-iconbtn"><Icon name="ti-search" /></Link>
      </div>
    </header>
  )
}

// Escritorio: buscar, de quién son los datos y ocultar montos, arriba del contenido.
export function DesktopTools() {
  return (
    <div className="y-tools">
      <Link to="/buscar" className="y-tools__search"><Icon name="ti-search" />Buscar en todo</Link>
      <ScopeToggle />
      <EyeButton />
    </div>
  )
}
