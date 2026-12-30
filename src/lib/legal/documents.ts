import { LEGAL, POLICY_EFFECTIVE_DATE, POLICY_VERSIONS } from './config'

export type LegalSection = {
  heading: string
  paras?: string[]
  items?: string[]
}

export type LegalDocumentDef = {
  slug: string
  title: string
  documentId: string
  lede: string
  version: string
  sections: LegalSection[]
  /** Intake forms relevant to this document, rendered as actions. */
  actions?: { label: string; href: string }[]
}

const E = LEGAL.emails
const OP = LEGAL.operatorName
const AGE = LEGAL.minimumAge

const terms: LegalDocumentDef = {
  slug: 'terms',
  title: 'Terms of Service',
  documentId: 'GL-DOC-TERMS',
  version: POLICY_VERSIONS.terms,
  lede: `These terms govern access to and use of ${LEGAL.siteName}. By using the site you agree to them. If you do not agree, do not use the site.`,
  actions: [{ label: 'Report abuse or a rule violation', href: '/legal/submit?type=abuse_report' }],
  sections: [
    { heading: '1. Who we are', paras: [`${LEGAL.siteName} (${LEGAL.siteUrl}) is operated by ${OP} ("we", "us"). It is a public-interest transparency platform that publishes regulator-sourced license information, reviewed laboratory documentation, reviewed report outcomes, educational resources, and discussion attached to those records.`] },
    { heading: '2. Not a marketplace', paras: ['The Green List does not sell, distribute, ship, deliver, order, reserve, price, or facilitate the sale or transfer of cannabis or any other product. No listing, record, profile, badge, or discussion is an offer to sell or a solicitation to buy. You may not use the site to arrange, negotiate, advertise, or complete any transaction involving cannabis.'] },
    { heading: '3. Eligibility and age', paras: [`You must be at least ${AGE} years old, or the minimum legal age for cannabis in your jurisdiction if higher, to use the site. Account holders must confirm their age when accepting these terms. We may suspend any account we reasonably believe belongs to someone under the minimum age and delete its data.`, 'You are responsible for complying with the laws of the place where you access the site. Information about one jurisdiction is not legal advice about another.'] },
    { heading: '4. Accounts', paras: ['Accounts are issued by invitation. Roles such as business representative, reviewer, or administrator are assigned only after verification. You are responsible for activity under your account, must keep your credentials confidential, and must tell us promptly at ' + E.security + ' if you suspect unauthorized access. You may not share, sell, or transfer an account.', 'Account holders accept the current Terms of Service and Privacy Policy. When either changes materially we record a new version and ask you to accept it before continuing to submit content.'] },
    { heading: '5. Records are informational', paras: ['Records reflect source documents, regulator data, and reviewed submissions as of the date shown. They may be incomplete, out of date, or wrong. A record, verification label, or laboratory document is not a certification that any product, business, or batch is safe, legal, potent, compliant, or fit for any purpose. Nothing on the site is medical, legal, or financial advice. See the Medical and Informational Disclaimer.'] },
    { heading: '6. Your submissions', paras: ['Submissions include reports, laboratory documents (COAs), evidence, business documents, discussion posts, corrections, and replies. You keep ownership of what you submit. You grant us a worldwide, non-exclusive, royalty-free licence to host, store, reproduce, review, redact, transcribe, and, where our review process approves publication, publish and display the submission or excerpts of it in connection with operating the platform. This licence ends when the content is removed, except for copies retained under the Data Retention schedule or required by law.', 'You confirm that you have the right to submit the material, that it is accurate to the best of your knowledge, and that submitting it does not breach any law, contract, or confidentiality obligation. Do not submit material you do not have the right to share.', 'Reports and laboratory documents are private on receipt. Receipt is not publication. Publication requires separate human review and, for COAs, a separate publication approval.'] },
    { heading: '7. Rules of conduct', paras: ['Your use of the site is subject to the Acceptable Use Policy and the Community and Moderation Standards, which form part of these terms.'] },
    { heading: '8. Moderation and enforcement', paras: ['We may review, label, restrict, redact, decline to publish, or remove content, and may warn, restrict, suspend, or terminate accounts, under the enforcement ladder in the Community and Moderation Standards. Severe violations (threats, doxxing, child safety, unlawful commerce) may result in immediate termination. Decisions affecting you can be appealed through the moderation appeal form.'] },
    { heading: '9. Intellectual property', paras: [`The site design, text written by us, and compilations of records are owned by ${OP} or its licensors. Public-record data remains subject to the terms of its original source. You may quote and link to records for non-commercial, journalistic, research, or personal purposes with attribution. Automated bulk collection that degrades the service, or reuse that misrepresents a record, is not permitted.`, 'We respond to copyright notices under our Copyright (DMCA) Policy and terminate repeat infringers in appropriate circumstances.'] },
    { heading: '10. Third-party sources and links', paras: ['Records link to regulators, laboratories, outlets, and other third parties. We do not control and are not responsible for third-party content, availability, or practices.'] },
    { heading: '11. Disclaimers', paras: ['THE SITE AND ALL RECORDS ARE PROVIDED "AS IS" AND "AS AVAILABLE". TO THE FULLEST EXTENT PERMITTED BY LAW, WE DISCLAIM ALL WARRANTIES, EXPRESS OR IMPLIED, INCLUDING WARRANTIES OF ACCURACY, COMPLETENESS, MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT. WE DO NOT WARRANT THAT THE SITE WILL BE UNINTERRUPTED OR ERROR-FREE.'] },
    { heading: '12. Limitation of liability', paras: [`TO THE FULLEST EXTENT PERMITTED BY LAW, ${OP.toUpperCase()} WILL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR FOR LOSS OF PROFITS, DATA, OR GOODWILL, ARISING FROM YOUR USE OF OR RELIANCE ON THE SITE. OUR TOTAL LIABILITY FOR ANY CLAIM RELATING TO THE SITE WILL NOT EXCEED ONE HUNDRED U.S. DOLLARS (US$100). Some jurisdictions do not allow these limitations, so they may not apply to you in full.`] },
    { heading: '13. Indemnity', paras: [`You agree to indemnify and hold harmless ${OP} from claims, losses, and costs (including reasonable legal fees) arising from content you submit, your breach of these terms, or your violation of law or the rights of others.`] },
    { heading: '14. Termination', paras: ['You may stop using the site and request account closure at any time from Settings. We may suspend or end access under section 8. Sections 5, 6 (licence for retained copies), 9, and 11 to 16 survive termination.'] },
    { heading: '15. Governing law and disputes', paras: [`These terms are governed by the laws of the State of ${LEGAL.governingState} and applicable U.S. federal law, without regard to conflict-of-law rules. Before filing any claim, you agree to contact ${E.legal} and try in good faith to resolve the dispute informally for at least 30 days. Courts located in ${LEGAL.governingState} have jurisdiction, except where the law of your residence gives you a non-waivable right to sue elsewhere.`] },
    { heading: '16. Changes and contact', paras: [`We may update these terms. Material changes receive a new version date and, for account holders, a re-acceptance prompt. Continued use after the effective date means you accept the update. Effective ${POLICY_EFFECTIVE_DATE}, version ${POLICY_VERSIONS.terms}. Legal notices: ${E.legal}; postal: ${LEGAL.postalAddress}.`] },
  ],
}

const privacy: LegalDocumentDef = {
  slug: 'privacy',
  title: 'Privacy Policy',
  documentId: 'GL-DOC-PRIVACY',
  version: POLICY_VERSIONS.privacy,
  lede: 'What personal information The Green List collects, why, which service providers receive it, how long it is kept, and how to exercise your rights.',
  actions: [{ label: 'Submit a privacy request', href: '/legal/submit?type=privacy_request' }],
  sections: [
    { heading: '1. Controller and contact', paras: [`${OP} operates ${LEGAL.siteUrl} and is responsible for personal information processed through it. Privacy questions and requests: ${E.privacy}, or the privacy request form. Postal: ${LEGAL.postalAddress}.`] },
    { heading: '2. Information we collect', items: [
      'Account data: email address, display name, role, authentication identifiers, sign-in timestamps, and security settings. Passwords are handled by our authentication provider and are never visible to us.',
      'Policy acceptance records: the policy versions you accepted, your age confirmation, and the time of acceptance.',
      'Submissions: reports, evidence, laboratory documents (COAs) and their file hashes, business documents, discussion posts, corrections, replies, and appeals, including any personal information you choose to include.',
      'Intake forms: name, email, optional phone and organisation, and message content for contact, legal, privacy, copyright, security, accessibility, abuse, and appeal requests, plus a case reference number.',
      'Technical data: IP address and user agent in server and security logs, used for abuse prevention and rate limiting; anonymous performance metrics (see Cookies and Tracking).',
      'Preferences: display preferences such as appearance, stored in your browser.',
    ] },
    { heading: '3. Information we do not collect', paras: ['We do not process payments, sell products, or collect payment card data. We do not knowingly collect information from anyone under 21. We do not currently operate journal, effects-survey, or personality-profile features that collect consumer health data; if introduced, they will require a separate, specific, opt-in consent and a dedicated consumer health data privacy policy before any collection, including where required by Nevada law (NRS 603A, consumer health data provisions) and Washington\'s My Health My Data Act.'] },
    { heading: '4. How we use information', items: [
      'Operate accounts, authenticate users, and enforce role-based access.',
      'Receive, review, and where approved publish reports, records, and discussion.',
      'Respond to contact, legal, privacy, copyright, security, and accessibility requests, and keep case records of them.',
      'Detect and prevent fraud, abuse, spam, and security incidents.',
      'Meet legal obligations, including responding to valid legal process and keeping records of copyright notices.',
      'Measure site performance in aggregate.',
    ] },
    { heading: '5. Service providers that receive information', paras: ['We share personal information only with providers that process it on our behalf to run the service, under their own security and contractual commitments:'], items: [
      'Supabase (database, authentication, file storage): all account data, submissions, uploaded files, intake case records, and acceptance records. Stored in access-controlled tables and private storage buckets with row-level security.',
      'Vercel (hosting and Speed Insights): request data, including IP address and user agent, needed to serve pages; anonymous page-performance metrics without cookies or cross-site identifiers.',
      'GoHighLevel (contact relationship management): name, email, optional phone and organisation, inquiry category, and a message preview for routed contact and intake requests, so staff can respond. Sensitive fields are removed before transmission.',
      'n8n (workflow automation): event notifications about intake and moderation workflow steps; we design these to carry identifiers and categories rather than full submission content.',
      'OpenAI (optional AI assistance): text of records or submissions sent server-side for summaries or reviewer guidance when that feature is enabled. We do not send account credentials, and API data is not used by OpenAI to train models under its API terms. See the AI Processing Disclosure.',
    ] },
    { heading: '6. Disclosure, sale, and sharing', paras: ['We do not sell personal information, do not share it for cross-context behavioural advertising, and do not use targeted advertising. Published records may contain information you chose to submit for publication after review. We may disclose information when required by law or valid legal process, to protect the safety of any person, to investigate fraud or security issues, or as part of a merger or transfer of the service (subject to this policy). Copyright notices may be forwarded to the person whose content was affected and may be shared with the Lumen database with personal contact details removed.', 'Nevada residents: we do not sell covered information as defined in NRS 603A.320. You may still submit a request directing us not to sell; we will confirm it within 60 days.'] },
    { heading: '7. Data retention', paras: ['We keep information only as long as needed for the purposes above. Current schedule:'], items: [
      'Account data: while the account is open; deleted or de-identified within 30 days after an approved closure, except as below.',
      'Policy acceptance records: life of the account plus 3 years, as evidence of agreement.',
      'Unpublished reports and private COA sources: while under review, then up to 24 months after the review is closed, unless needed for a dispute or legal hold.',
      'Published records: retained as part of the public record; personal information is redacted where it is not necessary to the finding.',
      'Intake case records (contact, privacy, abuse, accessibility, security): 24 months after the case closes.',
      'Copyright notices, counter-notices, and repeat-infringer records: 3 years after the case closes.',
      'Server and security logs: up to 90 days.',
      'Backups: rolled off by our providers on their backup cycle, normally within 30 days of deletion from live systems.',
    ] },
    { heading: '8. Your rights and how to use them', paras: ['Depending on where you live, you may have the right to access, correct, delete, or receive a copy of your personal information, to opt out of sale or targeted advertising (which we do not do), and to appeal our decision on a request. We extend these rights to all users regardless of state.', 'Signed-in users can download a data export and request account closure from Settings. Anyone can use the privacy request form or email ' + E.privacy + '. We verify requests by confirming control of the account email, respond within 45 days (extendable once by 45 days with notice), and do not discriminate against anyone for exercising a right. If we deny a request, you may appeal by replying to our decision; if the appeal is denied you may contact your state attorney general.', 'We honour Global Privacy Control signals as an opt-out of sale and sharing.'] },
    { heading: '9. Security', paras: ['We use encryption in transit, access-controlled private storage, row-level security, server-only credentials, rate limiting, and audit logging. No system is perfectly secure. If a breach of your personal information occurs, we will notify you and regulators as required by law, including NRS 603A.220. Report vulnerabilities through the Responsible Disclosure Policy.'] },
    { heading: '10. Children', paras: [`The site is restricted to people ${AGE} and older and is not directed to children. We do not knowingly collect information from anyone under ${AGE}; if we learn that we have, we delete it.`] },
    { heading: '11. International users', paras: ['The site is operated from and data is stored in the United States. If you access it from elsewhere, your information is transferred to and processed in the United States.'] },
    { heading: '12. Changes', paras: [`We will post updates here with a new version date and ask account holders to re-accept material changes. Effective ${POLICY_EFFECTIVE_DATE}, version ${POLICY_VERSIONS.privacy}.`] },
  ],
}

const dmca: LegalDocumentDef = {
  slug: 'dmca',
  title: 'Copyright (DMCA) Policy',
  documentId: 'GL-DOC-DMCA',
  version: POLICY_VERSIONS.dmca,
  lede: 'How copyright owners can report infringing material, how affected users can file a counter-notice, and how repeat infringers are handled, under 17 U.S.C. § 512.',
  actions: [
    { label: 'File a takedown notice', href: '/legal/submit?type=dmca_notice' },
    { label: 'File a counter-notice', href: '/legal/submit?type=dmca_counter' },
  ],
  sections: [
    { heading: 'Designated agent', paras: [`Copyright notices must be sent to our designated agent: ${LEGAL.dmcaAgent.name}, ${OP}. Email: ${E.copyright}. Postal: ${LEGAL.postalAddress}.${LEGAL.dmcaAgent.registration ? ` U.S. Copyright Office DMCA Designated Agent Directory registration: ${LEGAL.dmcaAgent.registration}.` : ''} Notices may also be filed using the takedown form. Only copyright notices go to this agent; other requests sent there will not receive a response.`] },
    { heading: 'Takedown notice requirements', paras: ['To be effective under 17 U.S.C. § 512(c)(3), your notice must be in writing and include:'], items: [
      'A physical or electronic signature of a person authorised to act on behalf of the copyright owner.',
      'Identification of the copyrighted work claimed to be infringed (or a representative list if multiple works).',
      'Identification of the material claimed to be infringing and information reasonably sufficient to locate it, such as the exact URL on our site.',
      'Your name, mailing address, telephone number, and email address.',
      'A statement that you have a good faith belief that use of the material in the manner complained of is not authorised by the copyright owner, its agent, or the law.',
      'A statement that the information in the notice is accurate, and, under penalty of perjury, that you are authorised to act on behalf of the copyright owner.',
    ] },
    { heading: 'Before you file', paras: ['Consider whether the use may be fair use, such as quotation for reporting, commentary, or public accountability. Under 17 U.S.C. § 512(f), anyone who knowingly materially misrepresents that material is infringing, or that it was removed by mistake, may be liable for damages, including costs and attorneys\' fees.'] },
    { heading: 'What we do with a notice', items: [
      'Log the notice with a case reference and review it for the required elements. Incomplete notices receive a request for the missing information.',
      'Expeditiously remove or disable access to material identified in a substantially compliant notice.',
      'Notify the person who posted the material, provide a copy of the notice (we may redact your personal contact details where not needed), and explain how to file a counter-notice.',
      'Keep a record of the notice and action taken.',
    ] },
    { heading: 'Counter-notice requirements', paras: ['If your material was removed and you believe it was removed by mistake or misidentification, you may send a counter-notice under 17 U.S.C. § 512(g)(3) containing:'], items: [
      'Your physical or electronic signature.',
      'Identification of the material that was removed or disabled and the location (URL) where it appeared before removal.',
      'A statement under penalty of perjury that you have a good faith belief the material was removed or disabled as a result of mistake or misidentification.',
      'Your name, address, and telephone number, and a statement that you consent to the jurisdiction of the Federal District Court for the judicial district in which your address is located (or, if your address is outside the United States, any judicial district in which the service provider may be found), and that you will accept service of process from the person who provided the original notice or that person\'s agent.',
    ] },
    { heading: 'What we do with a counter-notice', paras: ['We forward a valid counter-notice to the original complainant and inform them that we will restore the material in 10 business days. We restore it no less than 10 and no more than 14 business days after receiving the counter-notice, unless our designated agent first receives notice that the complainant has filed an action seeking a court order to restrain the alleged infringement.'] },
    { heading: 'Repeat infringer policy', paras: ['We terminate, in appropriate circumstances, the accounts of users who are repeat infringers. An account that is the subject of three valid, uncontested takedown notices within any 12-month period will be terminated; we may terminate sooner for flagrant infringement. Notices successfully countered or withdrawn are not counted. Terminated users may not open new accounts.'] },
    { heading: 'Uploads', paras: ['Laboratory documents and evidence are private on receipt and are reviewed before any publication. Do not upload material you are not entitled to share. Laboratory reports are published only with source attribution and only after separate publication approval.'] },
  ],
}

const aup: LegalDocumentDef = {
  slug: 'acceptable-use',
  title: 'Acceptable Use Policy',
  documentId: 'GL-DOC-AUP',
  version: POLICY_VERSIONS.aup,
  lede: 'What you may not do on or with The Green List. This policy is part of the Terms of Service and also reflects the acceptable use rules of our hosting and infrastructure providers.',
  actions: [{ label: 'Report a violation', href: '/legal/submit?type=abuse_report' }],
  sections: [
    { heading: 'Prohibited commerce', items: [
      'Offering, requesting, advertising, pricing, or arranging the sale, purchase, trade, gift-for-payment, delivery, or shipment of cannabis or any controlled substance.',
      'Posting contact details, menus, discount codes, or links whose purpose is to complete a cannabis transaction.',
      'Paid placement, paid verification, or undisclosed sponsorship of any kind.',
    ] },
    { heading: 'Prohibited content', items: [
      'Doxxing: publishing private personal information such as home addresses, personal phone numbers, government ID numbers, medical information, or private images without consent.',
      'Threats, incitement of violence, harassment, stalking, or targeted abuse of any person, including business staff and reviewers.',
      'Hate speech or content that attacks people on the basis of protected characteristics.',
      'Allegations of crime or misconduct presented as established fact without supporting evidence. Use the report process instead.',
      'Knowingly false or defamatory statements, forged or altered laboratory documents, or impersonation of a person, business, regulator, or laboratory.',
      'Material that infringes copyright, trademark, or other rights, or that you are not entitled to share.',
      'Any sexual content involving minors, which we report to the National Center for Missing & Exploited Children, and any content that sexualises or targets minors.',
      'Claims that a product is safe, certified, or treats, cures, or prevents any disease.',
      'Malware, phishing, spam, or deceptive links.',
    ] },
    { heading: 'Prohibited technical conduct', items: [
      'Accessing accounts, data, storage, or admin functions you are not authorised to use, or attempting to bypass access controls, row-level security, quotas, or rate limits.',
      'Automated bulk collection that degrades performance, or any denial-of-service activity.',
      'Probing or testing for vulnerabilities outside the Responsible Disclosure Policy.',
      'Creating multiple accounts to evade enforcement or manipulate records or discussion.',
    ] },
    { heading: 'Enforcement', paras: ['Violations are handled under the Community and Moderation Standards. Unlawful activity may be reported to the appropriate authorities.'] },
  ],
}

const disclaimer: LegalDocumentDef = {
  slug: 'disclaimer',
  title: 'Medical and Informational Disclaimer',
  documentId: 'GL-DOC-DISCLAIMER',
  version: '2026-12-24',
  lede: 'The Green List publishes records and education. It does not give medical advice, does not certify products, and is not a substitute for a licensed professional or regulator.',
  sections: [
    { heading: 'Not medical advice', paras: ['Content on the site, including Learn resources, AI-generated summaries, laboratory documents, and discussion, is for general information only. It is not medical advice, diagnosis, or treatment. Talk to a qualified healthcare provider before using cannabis, especially if you are pregnant or breastfeeding, take medication, or have a medical condition. In an emergency call 911. For poisoning or overdose concerns call Poison Control at 1-800-222-1222.'] },
    { heading: 'No safety certification', paras: ['A record, verification label, or published COA reports what a source document says. It does not mean we tested the product, that the document is authentic, that the product matches the document, or that the product is safe, legal, or compliant. Laboratory results apply only to the batch and sample tested.'] },
    { heading: 'Not legal advice', paras: ['Cannabis remains illegal under U.S. federal law and laws vary by state and locality. Records describe the jurisdiction they concern. Check current law with the relevant regulator or a licensed attorney.'] },
    { heading: 'Accuracy', paras: ['Records may be incomplete or out of date. Each record shows its sources and review status. If you believe a record is wrong, use the corrections process.'] },
    { heading: 'Responsible use', paras: ['Do not drive or operate machinery under the influence. Keep cannabis away from children and pets. Use only where lawful and only if you are of legal age.'] },
  ],
}

const community: LegalDocumentDef = {
  slug: 'community-standards',
  title: 'Community and Moderation Standards',
  documentId: 'GL-DOC-MODERATION',
  version: '2026-12-24',
  lede: 'How we review submissions and discussion, what the enforcement ladder is, and how to appeal a decision.',
  actions: [
    { label: 'Report abuse or harassment', href: '/legal/submit?type=abuse_report' },
    { label: 'Appeal a moderation decision', href: '/legal/submit?type=moderation_appeal' },
  ],
  sections: [
    { heading: 'Principles', items: [
      'Evidence first: allegations are published only as reviewed, source-backed findings.',
      'Due process: businesses and people named in records can reply and request corrections.',
      'Human decisions: AI may assist reviewers but never makes a final enforcement or publication decision.',
      'Privacy: we redact personal information that is not necessary to a finding.',
    ] },
    { heading: 'Review states', paras: ['Reports move through Pending, Under Review, Verified or Unverified, Escalated, and Resolved. Receipt is not publication. Each state change is logged with the reviewer and rationale.'] },
    { heading: 'Enforcement ladder', items: [
      '1. Content label or edit request.',
      '2. Content removal and written warning.',
      '3. Temporary posting restriction (7 to 30 days).',
      '4. Account suspension.',
      '5. Permanent termination.',
      'Severe violations, including threats, doxxing, child safety violations, facilitating cannabis transactions, or forged documents, may skip directly to suspension or termination and may be referred to authorities.',
    ] },
    { heading: 'Notice to you', paras: ['When we act on your content or account we tell you what was affected, which rule applied, and how to appeal, unless doing so would compromise safety, an investigation, or a legal requirement.'] },
    { heading: 'Appeals', paras: ['You can appeal within 30 days using the moderation appeal form and your decision reference. A different reviewer from the original decision handles the appeal, and we aim to respond within 14 days. The appeal decision is final on the platform.'] },
    { heading: 'Reporting', paras: ['Report harassment, doxxing, impersonation, or other violations with the abuse report form. Reports are private. Do not post evidence of abuse publicly.'] },
  ],
}

const cookies: LegalDocumentDef = {
  slug: 'cookies',
  title: 'Cookie and Tracking Disclosure',
  documentId: 'GL-DOC-COOKIES',
  version: '2026-12-24',
  lede: 'The Green List uses only the storage it needs to run. There are no advertising cookies, cross-site trackers, or third-party analytics profiles.',
  sections: [
    { heading: 'Strictly necessary', items: [
      'Authentication cookies set by our authentication provider (Supabase) to keep you signed in and protect against session theft. Present only when you sign in; cleared on sign-out or expiry.',
      'Security and rate-limiting signals processed by our host (Vercel) to protect the service.',
    ] },
    { heading: 'Preferences', items: ['Appearance and display preferences stored in your browser\'s local storage. They stay on your device and are not sent to us.'] },
    { heading: 'Performance measurement', items: ['Vercel Speed Insights measures page-load performance. It does not set cookies, does not use cross-site identifiers, and reports aggregate metrics.'] },
    { heading: 'What we do not use', paras: ['No advertising cookies, social-media pixels, session recording, fingerprinting, or data brokers. We honour Global Privacy Control signals. Because we use only necessary storage, we do not show a cookie consent banner; if that changes, we will ask for consent before setting any non-essential cookie.'] },
  ],
}

const security: LegalDocumentDef = {
  slug: 'security',
  title: 'Responsible Disclosure Policy',
  documentId: 'GL-DOC-SECURITY',
  version: '2026-12-24',
  lede: 'How to report a security vulnerability, what is in scope, and our commitment not to pursue good-faith researchers.',
  actions: [{ label: 'Report a vulnerability', href: '/legal/submit?type=security_report' }],
  sections: [
    { heading: 'How to report', paras: [`Use the vulnerability report form or email ${E.security}. Include the affected URL or component, steps to reproduce, impact, and how to reach you securely. We acknowledge reports within 3 business days and keep you updated until resolution.`] },
    { heading: 'Scope', items: [`${LEGAL.siteUrl} and its subdomains, and the public APIs under /api.`, 'Out of scope: third-party providers\' own infrastructure (report to them directly), social engineering of staff, physical attacks, and volumetric denial of service.'] },
    { heading: 'Rules for testing', items: [
      'Only test against your own accounts. Do not access, modify, or retain other people\'s data; if you encounter it, stop and report.',
      'Do not degrade service, run automated scanners at high volume, or upload malware.',
      'Give us reasonable time to fix the issue before any public disclosure; we target 90 days.',
    ] },
    { heading: 'Safe harbour', paras: ['If you follow this policy in good faith, we will consider your research authorised, will not pursue or support legal action against you for it, and will work with you to understand and fix the issue. We do not currently offer monetary rewards. A machine-readable contact is published at /.well-known/security.txt.'] },
  ],
}

const accessibility: LegalDocumentDef = {
  slug: 'accessibility',
  title: 'Accessibility Statement',
  documentId: 'GL-DOC-A11Y',
  version: '2026-12-24',
  lede: 'Public records should be usable by everyone. We aim to conform to the Web Content Accessibility Guidelines (WCAG) 2.1 Level AA.',
  actions: [{ label: 'Report an accessibility barrier', href: '/legal/submit?type=accessibility' }],
  sections: [
    { heading: 'Our commitment', items: ['Semantic, keyboard-operable pages with visible focus.', 'Sufficient colour contrast and text that resizes without loss of content.', 'Text alternatives for meaningful images and labelled form fields.', 'Records and documents available without the immersive Town view, which is optional.'] },
    { heading: 'Known limitations', items: ['Some third-party source documents, such as scanned laboratory PDFs, may not be accessible. Ask us and we will provide the information in an accessible format where we can.', 'The immersive Town view relies on visual navigation; every record it shows is also available in the standard pages.'] },
    { heading: 'Feedback', paras: [`Report a barrier with the accessibility form or email ${E.accessibility}. We aim to respond within 5 business days and to provide the information you need in an alternative format in the meantime.`] },
  ],
}

const ai: LegalDocumentDef = {
  slug: 'ai',
  title: 'AI Processing and Limitations Disclosure',
  documentId: 'GL-DOC-AI',
  version: '2026-12-24',
  lede: 'Where The Green List uses AI, what data it sees, and what it is never allowed to decide.',
  sections: [
    { heading: 'Where AI is used', items: ['Drafting plain-language summaries of public records and source documents.', 'Assisting reviewers with triage, such as flagging possible personal information or missing evidence.', 'Answering general questions in help features, where enabled.'] },
    { heading: 'What AI does not do', items: ['It does not verify, approve, publish, or reject reports, COAs, or business records.', 'It does not make moderation or enforcement decisions about accounts.', 'It does not certify product safety or authenticity.', 'Every publication and enforcement decision is made by a human reviewer.'] },
    { heading: 'Data sent to the AI provider', paras: ['Processing runs server-side through OpenAI\'s API. We send only the text needed for the task, do not send passwords or authentication tokens, and remove personal contact details from submissions where practical before processing. Under OpenAI\'s API terms, this data is not used to train its models. Private COA source files are not sent to AI processing.'] },
    { heading: 'Limitations', paras: ['AI output can be wrong, incomplete, or out of date. AI-generated text is labelled as such. Rely on the cited source documents, not the summary, and report errors through the corrections process.'] },
  ],
}

const reply: LegalDocumentDef = {
  slug: 'right-of-reply',
  title: 'Business Right of Reply and Corrections',
  documentId: 'GL-DOC-REPLY',
  version: '2026-12-24',
  lede: 'Any business or person named in a record can respond to it, submit evidence, and request a correction.',
  actions: [
    { label: 'Request a correction or dispute a record', href: '/legal/submit?type=correction' },
    { label: 'Submit a business right of reply', href: '/legal/submit?type=right_of_reply' },
    { label: 'Business ownership attestation', href: '/legal/submit?type=business_attestation' },
  ],
  sections: [
    { heading: 'Right of reply', paras: ['Before publishing a verified finding about a named licensed business, we make reasonable efforts to contact it and give it at least 5 business days to respond. A submitted reply is reviewed and, unless it violates the Acceptable Use Policy, published alongside the record with the date received. A reply is not an admission and is not edited except for redaction of personal information.'] },
    { heading: 'Corrections and disputes', paras: ['Anyone may request a correction. Tell us the record, what is wrong, and the evidence. We aim to acknowledge within 5 business days. Corrections are made openly: the record shows what changed and when. While a dispute is reviewed, the record may carry a "Disputed" label.'] },
    { heading: 'Business ownership attestation', paras: ['To manage a business profile or reply on a business\'s behalf, a representative attests to their authority and provides the state license number and supporting documentation. Claims are verified against regulator records by a human reviewer before any role is granted. False attestations lead to termination and may be referred to the licensing regulator. Verification never involves payment and never changes a record\'s findings.'] },
  ],
}

export const LEGAL_DOCUMENTS: Record<string, LegalDocumentDef> = Object.fromEntries(
  [terms, privacy, dmca, aup, disclaimer, community, cookies, security, accessibility, ai, reply].map((d) => [d.slug, d]),
)
