export interface NavItem { to: string; label: string; icon: string }
export interface NavGroup { title: string; items: NavItem[] }

// Barra inferior (celular): dos destinos, "Agregar" al medio, uno más y "Más".
export const BOTTOM_NAV: NavItem[] = [
  { to: '/', label: 'Inicio', icon: 'ti-home' },
  { to: '/finanzas', label: 'Plata', icon: 'ti-wallet' },
  { to: '/agenda', label: 'Agenda', icon: 'ti-calendar' },
]

const DIA: NavItem[] = [
  { to: '/agenda', label: 'Agenda', icon: 'ti-calendar' },
  { to: '/tareas', label: 'Tareas', icon: 'ti-checkbox' },
  { to: '/listas', label: 'Listas', icon: 'ti-shopping-cart' },
  { to: '/habitos', label: 'Hábitos', icon: 'ti-flame' },
  { to: '/notas', label: 'Notas', icon: 'ti-note' },
]

export const PLATA: NavItem[] = [
  { to: '/movimientos', label: 'Movimientos', icon: 'ti-arrows-left-right' },
  { to: '/tarjetas', label: 'Tarjetas', icon: 'ti-credit-card' },
  { to: '/cuentas', label: 'Cuentas', icon: 'ti-building-bank' },
  { to: '/presupuestos', label: 'Presupuestos', icon: 'ti-target' },
  { to: '/metas', label: 'Metas', icon: 'ti-flag' },
  { to: '/recurrentes', label: 'Recurrentes', icon: 'ti-repeat' },
  { to: '/tendencias', label: 'Tendencias', icon: 'ti-chart-line' },
  { to: '/resumenes', label: 'Resúmenes', icon: 'ti-file-text' },
  { to: '/categorias', label: 'Categorías', icon: 'ti-tags' },
]

export const SIDEBAR_TOP: NavItem[] = [
  { to: '/', label: 'Inicio', icon: 'ti-home' },
  { to: '/finanzas', label: 'Resumen de plata', icon: 'ti-wallet' },
]
export const SIDEBAR_GROUPS: NavGroup[] = [
  { title: 'Tu día', items: DIA },
  { title: 'Tu plata', items: PLATA },
]
