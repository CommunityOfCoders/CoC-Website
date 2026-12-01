import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import './phone.css'
import './phoneFx/phoneFx.css'
import './landscape.css'

// landing on the homepage: start pitch black for the opening (Hero plays it)
const landingHome = window.location.hash === '' || window.location.hash === '#'
if (landingHome && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('intro')
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
