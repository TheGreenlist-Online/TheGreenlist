import Image from 'next/image'

type BrandWordmarkProps = {
  variant?: 'header' | 'hero' | 'footer'
  decorative?: boolean
}

/** Official unaltered, lossless web export from the approved brand kit. */
export function BrandWordmark({ variant = 'header', decorative = false }: BrandWordmarkProps) {
  return (
    <Image
      src="/brand/greenlist-logo-640.webp"
      alt={decorative ? '' : 'The Green List'}
      width={640}
      height={320}
      unoptimized
      loading={variant === 'footer' ? 'lazy' : 'eager'}
      className={`brand-wordmark brand-wordmark--${variant}`}
    />
  )
}
