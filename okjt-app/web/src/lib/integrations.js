/**
 * The integrations OKJTech builds, in the same shape as a case study so the
 * list and single pages can follow the projects' format. Facts only: what the
 * kit does (packages/laravel-kit), and where it runs. Projects are named only
 * where they are OKJTech's own products; a client is described without its
 * name until it approves the wording.
 *
 * status: 'kit' (in the OKJT kit, shared by every project on it), 'live'
 * (running in a project, not yet in the kit), 'planned' (not built; not
 * listed until it is).
 */
export const STATUS = { kit: 'In the OKJT kit', live: 'Live in a project', planned: 'Planned' };

export const INTEGRATIONS = [
  {
    slug: 'mpesa',
    status: 'kit',
    category: 'Payments',
    title: 'M-Pesa payments and reconciliation',
    tagline: 'A payment prompt on the customer’s phone, with the money going straight to the business’s own paybill or till.',
    figure: 'Paid direct',
    figureLabel: 'to the business',
    overview: 'Customers pay by confirming an M-Pesa prompt on their phone (STK push through Safaricom’s Daraja API). The money goes to the business’s own paybill or till; it never passes through OKJTech.',
    opportunity: 'Most customers in Kenya pay by M-Pesa. Asking them to type a paybill and account number, then checking each payment against a statement by hand, is slow and easy to get wrong.',
    steps: [
      { title: 'A prompt with its own callback address', text: 'Each payment gets a one-off address for Safaricom’s answer, so nobody can post a fake confirmation.' },
      { title: 'Checked before it counts', text: 'The answer must match the payment and its exact amount. A wrong amount is recorded as failed, never as paid.' },
      { title: 'Reconciled every minute', text: 'If Safaricom’s answer never arrives, the payment is looked up and settled anyway, or timed out.' },
      { title: 'The business’s own keys', text: 'Each business enters its Daraja keys in its dashboard. They are stored encrypted and never shown again.' },
    ],
    technologies: ['M-Pesa', 'Safaricom Daraja API', 'Laravel', 'PHP', 'PHPUnit'],
    runsIn: ['Naoa: couples pay each wedding vendor’s own paybill', 'Tena: subscriptions and extras', 'An agricultural nursery’s quotes and shop'],
    projects: ['naoa', 'tena'],
  },
  {
    slug: 'commerce',
    status: 'kit',
    category: 'Payments',
    title: 'Quotes, invoices and receipts',
    tagline: 'A quote priced from the business’s own products, a link to pay it by M-Pesa, and the invoice issued the moment the money arrives.',
    figure: '1 step',
    figureLabel: 'for staff: check and send',
    overview: 'Staff build a quote from the business’s own products and prices, send it by email and SMS with a link to pay by M-Pesa, and the invoice is issued and emailed as soon as the payment is confirmed.',
    opportunity: 'Bulk buyers ask for a quote before they pay. Typing quotes by hand, chasing payment and then writing an invoice takes staff hours and leaves room for mistakes in prices and tax.',
    steps: [
      { title: 'Quotes from preset prices', text: 'Fixed prices or ranges by quantity, adjusted by staff before the quote goes out by email and SMS.' },
      { title: 'A PDF with a pay link', text: 'Each quote has its own page and PDF, with a QR code that opens the pay link. A reminder goes out the day before it expires.' },
      { title: 'VAT only where it applies', text: 'Added only when the business is VAT-registered and the quote asks for it, with zero-rated and exempt lines.' },
      { title: 'One invoice per payment', text: 'Numbered by year and issued once, even if the payment is confirmed twice. A second payment is flagged for a refund.' },
    ],
    technologies: ['Laravel', 'PHP', 'M-Pesa', 'Dompdf', 'PHPUnit'],
    runsIn: ['An agricultural nursery’s quote-to-payment flow'],
    projects: [],
  },
  {
    slug: 'paystack',
    status: 'kit',
    category: 'Payments',
    title: 'Paystack and card payments',
    tagline: 'Card and mobile-money checkout through Paystack, for plans and subscriptions as well as one-off payments.',
    figure: 'Exactly once',
    figureLabel: 'each payment applied',
    overview: 'Checkout through Paystack for cards and mobile money, tied to plans with limits, so a project can charge for what its customers use.',
    opportunity: 'Software sold by subscription needs card payments as well as M-Pesa, and a plan that switches on reliably when the payment lands, without double charges or missed upgrades.',
    steps: [
      { title: 'Checkout, verify, webhook', text: 'The customer pays on Paystack’s page; the payment is verified, and Paystack’s notice confirms it.' },
      { title: 'Signed webhooks', text: 'Paystack’s notices are checked against their signature before anything changes.' },
      { title: 'Applied exactly once', text: 'Each payment switches a plan on once, however many times it is reported.' },
      { title: 'Plans with limits', text: 'Each account has a plan and limits, checked before anything the plan counts is added; a trial while billing is off.' },
    ],
    technologies: ['Paystack', 'Laravel', 'PHP', 'PHPUnit'],
    runsIn: ['Plans and limits for projects on the kit'],
    projects: [],
  },
  {
    slug: 'sms',
    status: 'kit',
    category: 'Messaging',
    title: 'SMS through Africa’s Talking',
    tagline: 'Text messages for people who may not read email: acknowledgements, quotes with a link to pay, and alerts for staff.',
    figure: '3 tries',
    figureLabel: 'before a text is given up',
    overview: 'Text messages sent through Africa’s Talking from the business’s own sender name, queued in the background so a slow network never holds up an order.',
    opportunity: 'Not everyone reads email, but almost everyone reads a text. Customers expect a message when they order or pay, and staff need to hear about new orders wherever they are.',
    steps: [
      { title: 'Sent in the background', text: 'After the order or quote is saved, with three tries if the network fails.' },
      { title: 'Numbers checked first', text: 'Kenyan numbers in any usual form; other countries with their country code.' },
      { title: 'Every message logged', text: 'Sent, failed with the reason, or skipped while switched off, kept for a year and listed on the privacy page.' },
      { title: 'Off until switched on', text: 'Nothing is sent until the business switches it on and its keys are set; a health check says where it stands.' },
    ],
    technologies: ['Africa’s Talking', 'Laravel', 'PHP', 'Laravel queues', 'PHPUnit'],
    runsIn: ['An agricultural nursery: quote acknowledgements, pay links and team alerts'],
    projects: [],
  },
  {
    slug: 'whatsapp',
    status: 'kit',
    category: 'Messaging',
    title: 'WhatsApp messages',
    tagline: 'Updates and alerts on WhatsApp, sent from the business’s own number through Meta’s Cloud API.',
    figure: 'Your number',
    figureLabel: 'your WhatsApp Business account',
    overview: 'WhatsApp template messages from the business’s own WhatsApp Business account, through Meta’s Cloud API, logged alongside texts.',
    opportunity: 'Many customers already talk to businesses on WhatsApp. Order alerts and updates there are read quickly, but Meta only delivers business messages through templates it has approved.',
    steps: [
      { title: 'Your own WhatsApp Business account', text: 'Messages come from your number; we set it up with you and submit the message templates to Meta.' },
      { title: 'Logged, then sent', text: 'Until Meta approves the templates, messages are recorded instead of sent, so nothing is lost while you wait.' },
      { title: 'Templates by name', text: 'The site refers to its own names for each message, mapped to the names Meta approved, so a renamed template is a settings change.' },
      { title: 'Safe parameters', text: 'New lines, tabs and long runs of spaces are removed from each value, as Meta requires.' },
    ],
    technologies: ['WhatsApp Business API', 'Meta Cloud API', 'Laravel', 'PHP', 'PHPUnit'],
    runsIn: ['An agricultural nursery’s team alerts, waiting for Meta’s template approval'],
    projects: [],
  },
  {
    slug: 'realtime',
    status: 'kit',
    category: 'Dashboards',
    title: 'Realtime dashboards',
    tagline: 'Dashboards that show who else is working and what has changed, so a team works from the same picture.',
    figure: '20 s',
    figureLabel: 'between updates',
    overview: 'Every dashboard built on the kit shows who else is online and on which page, counts the changes others have made, and keeps every version so it can be restored.',
    opportunity: 'When several people manage the same records, they overwrite each other’s work or miss changes. A team needs to see who is in, what changed, and a way back.',
    steps: [
      { title: 'Who is here', text: 'Other people online and the page each one is on, refreshed every 20 seconds and paused while the tab is hidden.' },
      { title: 'What changed', text: 'A count, per page, of changes made by others since you last opened it.' },
      { title: 'Every version kept', text: 'Each change is recorded with who made it and when, and an earlier version can be restored.' },
    ],
    technologies: ['React', 'Laravel', 'PHP', 'PHPUnit'],
    runsIn: ['Every dashboard built on the kit'],
    projects: [],
  },
  {
    slug: 'sign-in',
    status: 'kit',
    category: 'Accounts',
    title: 'Google sign-in and passkeys',
    tagline: 'Signing in with a Google account or a passkey on the phone, as well as a password with an optional second step.',
    figure: '3 ways',
    figureLabel: 'to sign in',
    overview: 'People sign in with Google, a passkey, or a password followed by a code from an authenticator app when two-step verification is on.',
    opportunity: 'Passwords are forgotten and reused. Offering Google and passkeys makes signing in faster and safer, while a password with a second step stays available for everyone else.',
    steps: [
      { title: 'Google sign-in', text: 'The app receives a one-time code, never a token, in its address. A first sign-in creates a verified account.' },
      { title: 'Passkeys', text: 'Sign in with the phone’s fingerprint, face or PIN, with no password to remember.' },
      { title: 'Two-step verification', text: 'A password, then a code from an authenticator app, for those who turn it on.' },
    ],
    technologies: ['Laravel Socialite', 'Laravel Passkeys', 'Laravel Sanctum', 'Google2FA', 'PHP'],
    runsIn: ['Available to every project built on the kit'],
    projects: [],
  },
  {
    slug: 'etims',
    status: 'planned',
    category: 'Tax',
    title: 'KRA eTIMS invoicing',
    tagline: 'Paid invoices sent to the Kenya Revenue Authority’s electronic tax invoice system, with KRA’s control number and QR code on the invoice.',
    overview: 'Invoices already keep a place for the KRA control number and QR code. Built once KRA approves the connection.',
    technologies: [],
    runsIn: [],
    projects: [],
  },
];

/** Built and in use: the ones the site lists. */
export const finished = INTEGRATIONS.filter((i) => i.status !== 'planned');

export const integrationBySlug = (slug) => finished.find((i) => i.slug === slug);

/** A picture for an integration: a photo of a product it runs in, if any. */
export const imageFor = (integration, projects = []) => {
  const p = integration.projects.map((slug) => projects.find((x) => x.slug === slug)).find((x) => x && (x.bg_image || x.image));
  return p ? (p.bg_image || p.image) : undefined;
};
