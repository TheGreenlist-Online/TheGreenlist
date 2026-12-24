import Link from 'next/link'
import { PageShell } from '@/components/PageShell'
import { PageIntro } from '@/components/PageIntro'
import { POLICY_EFFECTIVE_DATE } from '@/lib/legal/config'
import type { LegalDocumentDef } from '@/lib/legal/documents'

export function LegalDocument({ doc }: { doc: LegalDocumentDef }) {
  return (
    <PageShell width="reading">
      <PageIntro
        eyebrow="Legal"
        title={doc.title}
        lede={doc.lede}
        meta={
          <span>
            <strong>Document</strong> {doc.documentId} · <strong>Version</strong> {doc.version} · <strong>Effective</strong>{' '}
            {POLICY_EFFECTIVE_DATE}
          </span>
        }
      />
      {doc.actions?.length ? (
        <nav aria-label="Related forms" className="mt-2 flex flex-wrap gap-3">
          {doc.actions.map((a) => (
            <Link key={a.href} href={a.href} className="gl-link">
              {a.label}
            </Link>
          ))}
        </nav>
      ) : null}
      <article className="gl-prose mt-6">
        {doc.sections.map((s) => (
          <section key={s.heading} className="mt-8 first:mt-0">
            <h2>{s.heading}</h2>
            {s.paras?.map((p, i) => <p key={i}>{p}</p>)}
            {s.items?.length ? (
              <ul>
                {s.items.map((it, i) => (
                  <li key={i}>{it}</li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}
      </article>
      <p className="gl-help mt-10">
        Related: <Link className="gl-link" href="/legal">all legal documents</Link>. This document describes how The Green List operates;
        it does not create rights beyond those provided by law and these terms.
      </p>
    </PageShell>
  )
}
