import '@fontsource-variable/albert-sans'
import '@fontsource-variable/besley'
import './remixicon.css'
import './index.css'

import { MotionConfig } from 'framer-motion'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router'
import { ListProvider } from './components/ListProvider'
import { Credits } from './pages/Credits'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { Privacy } from './pages/Privacy'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <ListProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/crediti" element={<Credits />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </ListProvider>
    </MotionConfig>
  </StrictMode>,
)
