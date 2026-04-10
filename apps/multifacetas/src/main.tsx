import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

const portalHomeUrl =
  (import.meta.env.VITE_PORTAL_HOME_URL as string | undefined) ??
  (import.meta.env.DEV ? 'http://localhost:5173' : '/')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <>
      <a className="portal-back-link" href={portalHomeUrl}>
        Volver al panel
      </a>
      <App />
    </>
  </StrictMode>,
)
