import { Activity, CreditCard, KeyRound, Landmark, MessageCircle, MessageSquareText, ReceiptText, ShieldCheck, Smartphone } from 'lucide-react';
import JourneyPage from '../components/Journey';
import { live, useProjects, useSettings } from '../lib/content';
import { DEFAULT_HERO } from '../lib/defaults';
import { picturesOf } from '../lib/studio';

/**
 * Where each integration stands. "In the OKJT kit": shared by every project
 * built on the kit. "Live": running in a project, not yet in the kit.
 * "Planned": scheduled, not built; it stays planned until it ships.
 */
const STATUS = { kit: 'In the OKJT kit', live: 'Live', planned: 'Planned' };

/**
 * One entry per integration. Only what is built or scheduled; projects are
 * named only where they are OKJTech's own products, or described without a
 * name until the client approves it.
 */
export const INTEGRATIONS = [
  {
    id: 'mpesa',
    icon: Smartphone,
    status: 'kit',
    title: 'M-Pesa payments and reconciliation',
    intro: 'A payment prompt on the customer’s phone (STK push through Safaricom’s Daraja API). The money goes straight to the business’s own paybill or till; it never passes through us.',
    steps: [
      { title: 'A prompt with its own callback address', text: 'Each payment gets a one-off address for Safaricom’s answer, so nobody can post a fake confirmation.' },
      { title: 'Checked before it counts', text: 'The answer must match the payment and its exact amount. A wrong amount is recorded as failed, never as paid.' },
      { title: 'Reconciled every minute', text: 'If Safaricom’s answer never arrives, the payment is looked up and settled anyway, or timed out.' },
    ],
    details: ['Naoa: couples pay each wedding vendor’s own paybill', 'Tena: subscriptions and extras', 'An agricultural nursery’s quotes, being rolled out'],
  },
  {
    id: 'commerce',
    icon: ReceiptText,
    status: 'kit',
    title: 'Quotes, invoices and receipts',
    intro: 'A quote priced from the business’s own products, a link to pay it by M-Pesa, and the invoice issued the moment the money arrives.',
    steps: [
      { title: 'Quotes from preset prices', text: 'Fixed prices or ranges by quantity, adjusted by staff before the quote goes out by email and SMS.' },
      { title: 'VAT only where it applies', text: 'Added only when the business is VAT-registered and the quote asks for it, with zero-rated and exempt lines.' },
      { title: 'One invoice per payment', text: 'Numbered by year and issued once, even if the payment is confirmed twice. A second payment is flagged for a refund.' },
    ],
    details: ['An agricultural nursery’s quote-to-payment flow, being rolled out'],
  },
  {
    id: 'etims',
    icon: Landmark,
    status: 'planned',
    title: 'KRA eTIMS invoicing',
    intro: 'Paid invoices sent to the Kenya Revenue Authority’s electronic tax invoice system, with KRA’s control number and QR code printed on the invoice.',
    details: ['Invoices already keep a place for the KRA control number and QR code', 'Built once KRA approves the connection'],
    detailsLabel: 'Where it stands',
  },
  {
    id: 'paystack',
    icon: CreditCard,
    status: 'kit',
    title: 'Paystack and card payments',
    intro: 'Card and mobile-money checkout through Paystack, for plans and subscriptions as well as one-off payments.',
    steps: [
      { title: 'Signed webhooks', text: 'Paystack’s notices are checked against their signature before anything changes.' },
      { title: 'Applied exactly once', text: 'Each payment switches a plan on once, however many times it is reported.' },
    ],
    details: ['Plans and limits for projects on the kit'],
  },
  {
    id: 'sms',
    icon: MessageSquareText,
    status: 'kit',
    title: 'SMS through Africa’s Talking',
    intro: 'Text messages for people who may not read email: acknowledgements, quotes with a link to pay, and alerts for staff.',
    details: ['An agricultural nursery: quote acknowledgements, pay links and team alerts'],
    steps: [
      { title: 'Sent in the background', text: 'Three tries if the network fails, after the order or quote is saved.' },
      { title: 'Every message logged', text: 'Sent, failed with the reason, or skipped while switched off, kept for a year.' },
    ],
  },
  {
    id: 'whatsapp',
    icon: MessageCircle,
    status: 'kit',
    title: 'WhatsApp messages',
    intro: 'Updates and alerts on WhatsApp, where many customers already talk to the business, sent from the business’s own WhatsApp number through Meta’s Cloud API.',
    steps: [
      { title: 'Your own WhatsApp Business account', text: 'Messages come from your number; we set it up with you and submit the message templates to Meta.' },
      { title: 'Logged, then sent', text: 'Until Meta approves the templates, messages are recorded instead of sent, so nothing is lost while you wait.' },
    ],
    details: ['An agricultural nursery’s team alerts, waiting for Meta’s template approval'],
  },
  {
    id: 'realtime',
    icon: Activity,
    status: 'kit',
    title: 'Realtime dashboards',
    intro: 'Dashboards that show who else is working and what has changed, so a team works from the same picture.',
    steps: [
      { title: 'Who is here', text: 'Other people online and the page each one is on.' },
      { title: 'What changed', text: 'A count of changes made by others since you last opened a page, with every version kept and restorable.' },
    ],
    details: ['Every dashboard built on the kit'],
  },
  {
    id: 'sign-in',
    icon: KeyRound,
    status: 'kit',
    title: 'Google sign-in and passkeys',
    intro: 'Signing in with a Google account or a passkey on the phone, as well as a password with an optional second step.',
    details: ['Available to every project built on the kit'],
  },
];

/** OKJTech's own products where these run, as photo cards from the projects list. */
const CASES = [
  { slug: 'naoa', title: 'Naoa: paying each vendor directly', text: 'Couples pay every wedding vendor’s own paybill from one place.' },
  { slug: 'tena', title: 'Tena: subscriptions by M-Pesa', text: 'Property managers pay for their plan and extras from their phone.' },
];

/** /integrations: the payment, tax, messaging and sign-in rails OKJTech builds. */
export default function Integrations() {
  const { setting } = useSettings();
  const { data: projects } = useProjects();
  const count = (status) => String(INTEGRATIONS.filter((i) => i.status === status).length);
  const cases = CASES.map((c) => ({ ...c, project: live(projects).find((p) => p.slug === c.slug) })).filter((c) => c.project);

  return (
    <JourneyPage
      hero={{
        media: setting('hero_integrations_media') || setting('hero_services_media') || DEFAULT_HERO,
        eyebrow: 'Integrations',
        title: 'The rails digital <br />services run on.',
        text: 'Payments people already use, tax compliance built in from the start, and messages that reach phones. The same pieces run in every platform the studio builds, tested once and shared.',
        breadcrumbs: [{ to: '/', label: 'Home' }, { label: 'Integrations' }],
        cta: { to: '/contact', label: 'Integrate With Us' },
        secondary: { to: '/tools/estimate', label: 'Estimate the Cost' },
      }}
      glance={[
        ...[['kit', 'in the OKJT kit'], ['live', 'live in projects'], ['planned', 'planned']]
          .filter(([status]) => count(status) > 0)
          .map(([status, label]) => [count(status), label]),
        ['0', 'payments passing through us'],
      ]}
      label="The integrations"
      tabs={{ title: 'Built once, tested, and shared.' }}
      chapters={[
        ...INTEGRATIONS.map(({ status, details, detailsLabel, ...rest }) => ({
          ...rest,
          when: STATUS[status],
          details,
          detailsLabel: detailsLabel || 'Runs in',
        })),
        {
          id: 'how',
          icon: ShieldCheck,
          navLabel: 'How we build them',
          when: 'Every integration',
          title: 'How we build them',
          intro: 'The same rules for every connection to money, tax or messages, so each one behaves the same way and can be checked.',
          steps: [
            { title: 'Behind one interface, with a test double', text: 'Every provider sits behind one interface, with a stand-in for tests, so the whole flow is tested without touching real money.' },
            { title: 'Callbacks verified, and applied once', text: 'A provider’s answer is checked before it counts, and a repeated answer changes nothing.' },
            { title: 'Reconciled when an answer is lost', text: 'Payments whose answer never arrived are looked up on a schedule instead of left hanging.' },
            { title: 'Keys stored encrypted', text: 'Each business enters its own keys in its dashboard; they are encrypted and never shown again.' },
            { title: 'Every change recorded', text: 'Who changed what, and when, with earlier versions kept.' },
          ],
        },
      ]}
      toolkit={cases.length ? {
        eyebrow: 'In use',
        title: 'Where they run.',
        more: 'Read the case study',
        cards: cases.map((c) => ({ to: `/projects/${c.slug}`, image: picturesOf(c.project)[0], tag: 'Payments', title: c.title, text: c.text })),
      } : undefined}
      faqs={[
        { q: 'Does the money pass through OKJTech?', a: 'No. Payments go straight to the business’s own paybill, till or payment account. We build the connection; we never hold the money.' },
        { q: 'Whose API keys are used?', a: 'The business’s own. They are entered in its dashboard, stored encrypted, and can be changed there at any time.' },
        { q: 'Can you connect a service that is not listed?', a: 'Yes. Each new connection is built the same way, behind one interface with tests, and priced in the project’s proposal.' },
      ]}
    />
  );
}
