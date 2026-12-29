import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi, expect, test, afterEach, beforeEach } from 'vitest'
import { renderWithProviders } from '../test/utils'
import Login from './Login'

const assign = vi.fn()
beforeEach(() => { vi.stubGlobal('location', { assign, pathname: '/app/login', search: '' }) })
afterEach(() => vi.restoreAllMocks())

/** El servidor: estado de Patio y todo lo demás responde bien. */
function serve(patio: object) {
  const fetchMock = vi.fn(async (url: string) => new Response(JSON.stringify(url === '/api/patio/estado' ? patio : { ok: true }), { status: 200 }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

test('login OK redirige a /app/', async () => {
  serve({ enabled: false, pending: null })
  renderWithProviders(<Login />)
  await userEvent.type(screen.getByLabelText('Usuario'), 'emir')
  await userEvent.type(screen.getByLabelText('Contraseña'), 'secret')
  await userEvent.click(screen.getByRole('button', { name: /entrar/i }))
  expect(assign).toHaveBeenCalledWith('/app/')
})

test('con Patio encendido ofrece entrar con la cuenta Patio', async () => {
  serve({ enabled: true, pending: null })
  renderWithProviders(<Login />)
  expect(await screen.findByRole('link', { name: 'Entrar con Patio' })).toHaveAttribute('href', '/api/patio/login')
})

test('la primera vez pide el usuario de Yumi y lo une', async () => {
  const fetchMock = serve({ enabled: true, pending: 'ana@example.com' })
  renderWithProviders(<Login />)
  expect(await screen.findByText('ana@example.com')).toBeInTheDocument()
  await userEvent.type(screen.getByLabelText('Usuario'), 'ana')
  await userEvent.type(screen.getByLabelText('Contraseña'), 'secret')
  await userEvent.click(screen.getByRole('button', { name: 'Unir y entrar' }))
  expect(fetchMock).toHaveBeenCalledWith('/api/patio/unir', expect.anything())
  expect(assign).toHaveBeenCalledWith('/app/')
})

test('si Patio falla, lo dice', () => {
  vi.stubGlobal('location', { assign, pathname: '/app/login', search: '?patio=vencido' })
  serve({ enabled: true, pending: null })
  renderWithProviders(<Login />)
  expect(screen.getByText(/venció/)).toBeInTheDocument()
})
