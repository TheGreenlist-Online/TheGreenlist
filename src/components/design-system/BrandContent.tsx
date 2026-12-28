'use client'

import type { ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { brandSection } from '@/lib/brand-identity'

/** A visual-only wrapper around server-rendered route content. */
export function BrandContent({ children }: { children: ReactNode }) {
  return <div className="brand-content" data-brand-section={brandSection(usePathname())}>{children}</div>
}
