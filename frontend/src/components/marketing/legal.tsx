import Link from 'next/link';
const privacy = [
  [
    'What we collect',
    'We process your name, email address, password hash, verification status, preferences and plan. Sessions include device, IP and timing information. We also process contact messages and information you add to your business profile, clients and invoices, including addresses, tax details, signatures and logos.',
  ],
  [
    'How we use it',
    'We use these records to provide account access, calculate totals, enforce plan limits, generate PDFs, respond to questions and protect the service. A short-lived access token resides in memory. An HttpOnly cookie restores your session.',
  ],
  [
    'Storage and service providers',
    'The configured service uses MongoDB Atlas for records and private image files and Brevo to deliver account and contact emails. PDFs are generated on request. Operational monitoring may process error metadata. Paid checkout is disabled and this site does not collect payment card details.',
  ],
  [
    'Retention and your choices',
    'Trash recovery lasts 30 days. Expired drafts are scheduled for removal. Finalized documents can remain on hold after recovery ends. Account deletion requests deactivate access and revoke sessions. Final erasure and backup timelines await policy approval. Export your account data in Settings before requesting deletion.',
  ],
  [
    'Privacy requests',
    'You can update account details, manage sessions or contact us to request access, correction or deletion. Do not include sensitive invoice contents in a message.',
  ],
];
const terms = [
  [
    'Your account',
    'Use an email address you control. Keep your credentials private, monitor active sessions and report unauthorized access. You are responsible for activity on your account.',
  ],
  [
    'Your documents',
    'You retain your content and authorize its processing to provide this service. Only upload business data, client details, logos and signatures you have permission to use. Do not misuse the service or attempt to access another account.',
  ],
  [
    'Check before publishing',
    'You are responsible for amounts, tax rates, currency selection, recipient details, record keeping and compliance. Tax is manual. The service does not provide accounting or legal advice. A visual signature does not certify identity or collect recipient consent.',
  ],
  [
    'Publication and recovery',
    'Publishing assigns a number and locks the document. You deliver the PDF yourself. Keep independent copies of records you need. Restore from trash within 30 days. Finalized records may remain on retention hold.',
  ],
  [
    'Plans and access',
    'Free plan limits apply at publication. Pro checkout is disabled. The service may change during testing. We may suspend access for misuse. Account deletion requests deactivate access pending the applicable retention process.',
  ],
];
export function Legal({ policy = false }: { policy?: boolean }) {
  return (
    <article className="rail copy">
      <div className="max-w-3xl mx-auto py-10">
        <small>Draft · Pending legal review</small>
        <h1 className="page-title mt-4">{policy ? 'Privacy Policy' : 'Terms of Service'}</h1>
        {(policy ? privacy : terms).map(([head, body]) => (
          <section className="mt-10" key={head}>
            <h2 style={{ fontSize: 26 }}>{head}</h2>
            <p>{body}</p>
          </section>
        ))}
        <Link href="/contact" className="textlink">
          Contact InvoiceSide
        </Link>
      </div>
    </article>
  );
}
