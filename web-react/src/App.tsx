import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'sonner'
import AppLayout from './components/nav/AppLayout'
import Login from './routes/Login'
import Hoy from './routes/Hoy'
import Inicio from './routes/Inicio'
import Movimientos from './routes/Movimientos'
import Tarjetas from './routes/Tarjetas'
import TarjetaDetalle from './routes/TarjetaDetalle'
import Cuentas from './routes/Cuentas'
import Categorias from './routes/Categorias'
import Presupuestos from './routes/Presupuestos'
import Tendencias from './routes/Tendencias'
import Resumenes, { ResumenDetalle } from './routes/Resumenes'
import Metas from './routes/Metas'
import Yo from './routes/Yo'
import Recurrentes from './routes/Recurrentes'
import Tareas from './routes/Tareas'
import Notas from './routes/Notas'
import Habitos from './routes/Habitos'
import Listas from './routes/Listas'
import Agenda from './routes/Agenda'
import Buscar from './routes/Buscar'
import Admin from './routes/Admin'

export default function App() {
  return (
    <>
    <Toaster position="bottom-center" offset="calc(var(--y-toast-bottom) + .75rem)" mobileOffset={{ bottom: 'calc(var(--y-toast-bottom) + .75rem)', left: '.75rem', right: '.75rem' }}
      toastOptions={{ unstyled: true, classNames: { toast: 'pui-toast y-toast', content: 'pui-toast__text', actionButton: 'pui-toast__action', error: 'pui-toast--danger' } }} />
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<AppLayout />}>
        <Route path="/" element={<Hoy />} />
        <Route path="/finanzas" element={<Inicio />} />
        <Route path="/movimientos" element={<Movimientos />} />
        <Route path="/tarjetas" element={<Tarjetas />} />
        <Route path="/tarjetas/:id" element={<TarjetaDetalle />} />
        <Route path="/cuentas" element={<Cuentas />} />
        <Route path="/categorias" element={<Categorias />} />
        <Route path="/presupuestos" element={<Presupuestos />} />
        <Route path="/tendencias" element={<Tendencias />} />
        <Route path="/resumenes" element={<Resumenes />} />
        <Route path="/resumenes/:year/:month" element={<ResumenDetalle />} />
        <Route path="/metas" element={<Metas />} />
        <Route path="/yo" element={<Yo />} />
        <Route path="/perfil" element={<Navigate to="/yo" replace />} />
        <Route path="/recurrentes" element={<Recurrentes />} />
        <Route path="/tareas" element={<Tareas />} />
        <Route path="/notas" element={<Notas />} />
        <Route path="/habitos" element={<Habitos />} />
        <Route path="/listas" element={<Listas />} />
        <Route path="/agenda" element={<Agenda />} />
        <Route path="/buscar" element={<Buscar />} />
        <Route path="/admin" element={<Admin />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </>
  )
}
