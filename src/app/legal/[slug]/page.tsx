import { notFound } from 'next/navigation'
import { LegalDocument } from '@/components/legal/LegalDocument'
import { LEGAL_DOCUMENTS } from '@/lib/legal/documents'

export const dynamicParams = false

export function generateStaticParams() {
  return Object.keys(LEGAL_DOCUMENTS).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const doc = LEGAL_DOCUMENTS[(await params).slug]
  return doc ? { title: `${doc.title} - The Green List`, description: doc.lede } : {}
}

export default async function LegalDocumentPage({ params }: { params: Promise<{ slug: string }> }) {
  const doc = LEGAL_DOCUMENTS[(await params).slug]
  if (!doc) notFound()
  return <LegalDocument doc={doc} />
}
