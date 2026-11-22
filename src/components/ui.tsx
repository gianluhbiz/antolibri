import type { ImgHTMLAttributes } from 'react'
import type { Photo } from '../data/photos'

export function Arrow({ className = '' }: { className?: string }) {
  return (
    <svg className={`m-arrow shrink-0 ${className}`} width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2 8h11M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
    </svg>
  )
}

type PhotoImgProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'width' | 'height' | 'alt'> & {
  photo: Photo
  sizes: string
  eager?: boolean
}

/** A stand-in photograph: lazy, sized, with its source marked for the checker. */
export function PhotoImg({ photo, sizes, eager = false, ...rest }: PhotoImgProps) {
  return (
    <img
      src={photo.src}
      srcSet={photo.srcSet}
      sizes={sizes}
      width={photo.width}
      height={photo.height}
      alt={photo.alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      data-source="stand-in"
      data-subject="bookshop"
      {...rest}
    />
  )
}
