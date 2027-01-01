import { redirect } from 'next/navigation'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { getSupabaseUrl } from '@/lib/supabase/env'
import OwnerMfa from './owner-mfa'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'Owner security',
  robots: { index: false, follow: false },
}

export default async function OwnerSecurityPage() {
  // Enrollment is intentionally staging-only until the owner has verified the
  // flow and the production authorization rollout receives explicit approval.
  if (process.env.VERCEL_ENV === 'production' ||
      getSupabaseUrl() !== 'https://otmaxtjstvbfckpgbwdi.supabase.co') {
    redirect('/dashboard')
  }
  const supabase = await createSupabaseServerClient()
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) redirect('/auth/signin?callbackUrl=/auth/owner-security')
  const { data: owner, error } = await supabase.rpc('is_platform_owner')
  if (error || owner !== true) redirect('/dashboard')
  return <OwnerMfa ownerId={user.id} />
}
