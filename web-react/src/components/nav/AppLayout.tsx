import { type ReactNode, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { DesktopTools, MobileTopBar } from './TopBar'
import BottomNav from './BottomNav'
import Sidebar from './Sidebar'
import MoreSheet from './MoreSheet'
import QuickAddSheet, { type AddType } from '../QuickAddSheet'
import KeypadExpenseSheet from '../KeypadExpenseSheet'

// Contexto para que las pantallas (ej. las acciones rápidas del Inicio) abran
// la hoja "Agregar" en el tipo que quieran, o el teclado de gasto rápido.
export interface LayoutCtx { openAdd: (t?: AddType) => void; openExpense: () => void }

export default function AppLayout({ children }: { children?: ReactNode }) {
  const [isDesktop, setIsDesktop] = useState(() => window.innerWidth >= 1024)
  const [addOpen, setAddOpen] = useState(false)
  const [addType, setAddType] = useState<AddType>('gasto')
  const [keypadOpen, setKeypadOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const { pathname } = useLocation()
  const openAdd = (t: AddType = 'gasto') => { setAddType(t); setAddOpen(true) }
  const ctx: LayoutCtx = { openAdd, openExpense: () => setKeypadOpen(true) }

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const fn = () => setIsDesktop(mq.matches)
    mq.addEventListener('change', fn)
    return () => mq.removeEventListener('change', fn)
  }, [])

  // Cada pantalla arranca desde arriba.
  useEffect(() => { window.scrollTo?.(0, 0) }, [pathname])

  return (
    <div className="pui-app">
      <a className="pui-skip" href="#contenido">Ir al contenido</a>
      {isDesktop ? <Sidebar onAdd={() => openAdd()} /> : <MobileTopBar />}
      <main id="contenido" tabIndex={-1} className="pui-main">
        {isDesktop && <DesktopTools />}
        <div key={pathname} className="y-view">{children ?? <Outlet context={ctx} />}</div>
      </main>
      {!isDesktop && <BottomNav onAdd={() => openAdd()} onMore={() => setMoreOpen(true)} />}
      <MoreSheet open={moreOpen} onClose={() => setMoreOpen(false)} />
      <QuickAddSheet open={addOpen} initialType={addType} onClose={() => setAddOpen(false)} />
      <KeypadExpenseSheet open={keypadOpen} onClose={() => setKeypadOpen(false)}
        onChangeType={() => { setKeypadOpen(false); openAdd('gasto') }} />
    </div>
  )
}
