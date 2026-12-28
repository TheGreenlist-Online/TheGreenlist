import { ReactNode } from 'react'
import { BrandContent } from '@/components/design-system/BrandContent'
import { SiteHeader } from '@/components/SiteHeader'

/**
 * The persistent application shell: header stack, content, footer.
 *
 * The frame is a server component. The header and visual route wrapper are
 * client boundaries; `children` and `footer` stay
 * server-rendered and out of the client bundle on every route.
 */
export function SiteFrame({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="site-frame">
      <SiteHeader />
      <div id="main-content" className="site-frame__content" tabIndex={-1}>
        <BrandContent>{children}</BrandContent>
      </div>
      {footer}
    </div>
  )
}
