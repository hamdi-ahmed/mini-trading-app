import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './app/App'
import { AppQueryProvider } from './app/AppQueryProvider'
import { AuthProvider } from './features/auth/AuthProvider'
import { LanguageProvider } from './locales/LanguageProvider'
import './style/index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <BrowserRouter>
        <AuthProvider>
          <AppQueryProvider>
            <App />
          </AppQueryProvider>
        </AuthProvider>
      </BrowserRouter>
    </LanguageProvider>
  </StrictMode>,
)
