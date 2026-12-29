import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './patio-ui/css/fonts.css'
import './styles/yumi.css'
import { MutationCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import { setUnauthorizedHandler } from './lib/api'
import { notifyErr } from './lib/notify'
import { initTheme } from './lib/theme'
import { PrivacyProvider } from './lib/privacy'
import App from './App'

initTheme()

const queryClient = new QueryClient({
  // Ninguna acción falla en silencio: si no maneja su error, se avisa acá.
  mutationCache: new MutationCache({ onError: (e, _vars, _ctx, m) => { if (!m.options.onError) notifyErr(e) } }),
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
})

setUnauthorizedHandler(() => {
  if (!location.pathname.endsWith('/login')) location.assign('/app/login')
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <PrivacyProvider>
        <BrowserRouter basename="/app">
          <App />
        </BrowserRouter>
      </PrivacyProvider>
    </QueryClientProvider>
  </StrictMode>,
)
