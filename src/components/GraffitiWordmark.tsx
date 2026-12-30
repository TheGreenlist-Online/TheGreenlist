import { BrandWordmark } from '@/components/design-system/BrandWordmark'

/** Compatibility component: never reconstruct or recolor the approved artwork. */
export function GraffitiWordmark({ id }: { id?: string }) {
  return <div id={id}><BrandWordmark variant="hero" /></div>
}
