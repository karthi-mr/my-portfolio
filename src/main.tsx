import { StrictMode, type ReactElement } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'

const root: HTMLElement = document.getElementById('root')!
const site: ReactElement = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)

// Pages made by the build already contain their content: React takes it over instead of drawing it again.
// data-path says which page the file is for (404.html has none: it is sent for every unknown address).
if (root.dataset.path === window.location.pathname) hydrateRoot(root, site)
else createRoot(root).render(site)
