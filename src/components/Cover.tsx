import { useState } from 'react'
import { SITE } from '../data/site'

/** Cloth colours for the set covers: one per publisher, so a series reads as a series on the shelf. */
const CLOTHS = [
  { bg: '#2a2622', fg: '#f7f3ec', mark: '#ec6906' },
  { bg: '#5a3a24', fg: '#f3e7d6', mark: '#f0a35e' },
  { bg: '#ec6906', fg: '#1d1206', mark: '#1d1206' },
  { bg: '#46573f', fg: '#eef0e6', mark: '#e9c46a' },
  { bg: '#8b3a2b', fg: '#f6e7df', mark: '#f2b38a' },
  { bg: '#c9952b', fg: '#23180a', mark: '#23180a' },
  { bg: '#2f4858', fg: '#eaf0f2', mark: '#f29c50' },
  { bg: '#e3d6bf', fg: '#2a2622', mark: '#a94700' },
] as const

const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s)

function hash(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return Math.abs(h)
}

type CoverProps = {
  src: string | null
  title: string
  author?: string
  publisher?: string
  size?: 'card' | 'large'
}

/**
 * A book cover. BookNet's image server refuses requests from other sites (403), so by default
 * the cover is set in type, in the publisher's cloth colour. SITE.remoteCovers turns the
 * catalogue images back on if BookNet ever allows antolibri.it.
 */
export function Cover({ src, title, author = '', publisher = '', size = 'card' }: CoverProps) {
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)

  if (SITE.remoteCovers && src && !failed) {
    return (
      <img
        src={src}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        onLoad={(e) => {
          const img = e.currentTarget
          if (img.naturalWidth < 20) setFailed(true)
          else setLoaded(true)
        }}
        className={`h-full w-auto max-w-full object-contain shadow-[0_14px_28px_-16px_rgb(42_38_34/0.55)] transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
    )
  }

  const cloth = CLOTHS[hash(`${publisher}|${title}`) % CLOTHS.length]
  const large = size === 'large'
  // set type never overflows the cover: short strings, and the small cover keeps only the title
  const t = cut(title, large ? 90 : 44)
  const a = cut(author.split(',')[0]?.trim() ?? '', 20)
  const pub = cut(publisher, 18)
  return (
    <span
      className={`@container relative flex aspect-[5/7] h-full max-w-full flex-col overflow-hidden text-left shadow-[0_1px_0_rgb(42_38_34/0.12),0_16px_30px_-18px_rgb(42_38_34/0.6)] ${
        large ? 'p-[10%]' : 'p-[9%]'
      }`}
      style={{ background: cloth.bg, color: cloth.fg }}
      aria-hidden="true"
    >
      {/* the spine's fold */}
      <span className="absolute inset-y-0 left-[5%] w-px opacity-25" style={{ background: cloth.fg }} />
      {a && <span className="whitespace-nowrap text-[max(9px,6.4cqw)] font-medium leading-tight opacity-80 @max-[7.5rem]:hidden">{a}</span>}
      <span
        className="mt-[10%] font-display leading-[1.12] tracking-[-0.01em] @max-[7.5rem]:mt-0"
        style={{ fontSize: large ? 'max(15px, 10.5cqw)' : 'max(10px, 9.5cqw)' }}
      >
        {t}
      </span>
      <span className="mt-auto flex items-end justify-between gap-2 pt-[8%]">
        <span className="whitespace-nowrap text-[max(8px,5.6cqw)] leading-tight opacity-75 @max-[7.5rem]:hidden">{pub}</span>
        <span className="h-[3px] w-[14%] shrink-0" style={{ background: cloth.mark }} />
      </span>
    </span>
  )
}
