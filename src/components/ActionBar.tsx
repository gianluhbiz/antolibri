import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { MAIN_ACTION } from '../data/site'
import { goTo } from '../lib/list'
import { Arrow } from './ui'

/**
 * The phone bar: the main action, once the hero's button has scrolled away,
 * and never on a screen that already shows the search.
 */
export function ActionBar() {
  const [heroBtn, setHeroBtn] = useState(true)
  const [catalogue, setCatalogue] = useState(false)
  const [footer, setFooter] = useState(false)

  useEffect(() => {
    const watch = (selector: string, set: (v: boolean) => void) => {
      const el = document.querySelector(selector)
      if (!el) return () => {}
      const io = new IntersectionObserver(([entry]) => set(entry.isIntersecting), { threshold: 0 })
      io.observe(el)
      return () => io.disconnect()
    }
    const stops = [
      watch('#top [data-main-action]', setHeroBtn),
      watch('#catalogo form', setCatalogue),
      watch('footer.closing .btn', setFooter),
    ]
    return () => stops.forEach((s) => s())
  }, [])

  const show = !heroBtn && !catalogue && !footer

  return (
    <AnimatePresence>
      {show && (
        <motion.nav
          aria-label="Azione rapida"
          className="actionbar fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper px-6 pb-[calc(14px+env(safe-area-inset-bottom))] pt-3.5 md:hidden"
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ duration: 0.24, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <button type="button" className="btn w-full" onClick={() => goTo('#catalogo', '#catalogo-q')}>
            {MAIN_ACTION}
            <Arrow />
          </button>
        </motion.nav>
      )}
    </AnimatePresence>
  )
}
