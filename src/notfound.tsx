import '@fontsource-variable/albert-sans'
import '@fontsource-variable/besley'
import './index.css'

import { MotionConfig } from 'framer-motion'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { NotFound } from './pages/NotFound'

/** Entry of 404.html: Vercel serves it, with status 404, for every path that does not exist. */
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <NotFound />
      </BrowserRouter>
    </MotionConfig>
  </StrictMode>,
)
