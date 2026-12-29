import { useMemo } from 'react';
import { Cookie, FileText, Handshake, LifeBuoy, MapPin, ShieldCheck } from 'lucide-react';
import { live, usePillars, useProjects, useServices, useSettings } from './lib/content';
import { bySector, sectorScreen } from './lib/sectors';
import { mediaUrl } from './lib/media';
import { getToken } from './lib/api';
import { SUGGESTIONS, useSearchItems } from './lib/siteSearch';
import { megaMenu } from './components/MegaMenu';
import { useServicesMenu, useStudioMenu, useWorkMenu } from './lib/menus';

const LOGO = '/logos/OKJT-Logos/OKJTechLogo-White_Transparent-480.webp';
const PLACEHOLDER = '/brand/placeholder.svg';
const FAVICON = '/logos/OKJT-Logos/OKJTech-icon-180.png';

/** The bar's three menus: every page belongs to one (Kevin, 29 December 2026: "too many" links). */
const MENUS = {
  services: megaMenu({ id: 'services-menu', label: 'Services', buttonLabel: 'show all services', useMenu: useServicesMenu }),
  work: megaMenu({ id: 'work-menu', label: 'Work', buttonLabel: 'show the work', useMenu: useWorkMenu }),
  studio: megaMenu({ id: 'studio-menu', label: 'Studio', buttonLabel: 'show the studio’s pages', useMenu: useStudioMenu }),
};

/** Settings that hold each named place's picture or clip on the pages. */
const PLACES = {
  footer: 'bg_home_cta',
  'home-approach': 'bg_home_value_proposition',
  'home-stats': 'bg_home_stats',
  'home-services': 'bg_home_services',
  'about-mission': 'bg_about_mission',
  'about-values': 'bg_about_values',
  'about-team': 'bg_about_team',
  'contact-form': 'bg_contact_form',
  'impact-testimonials': 'bg_client_impact_testimonials',
};

/** A service category as an address-safe id: 'UI/UX Design' → 'ui-ux-design'. */
export const categorySlug = (text) => String(text || 'other').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const DESCRIPTION = 'Platforms for hospitals, law firms, builders, events and online businesses, planned, built and run by one team in Nairobi, Kenya.';

/** `keywords`: other words for the page, for the bar's search. */
const page = (title, description = DESCRIPTION, keywords) => ({ title: `${title} | OKJTech`, description, keywords });

/** Titles for pages made from data: the record's own title is set by the page once it loads. */
const DETAIL = [
  [/^\/services\/[^/]+$/, 'Service'],
  [/^\/insights\/[^/]+$/, 'Insight'],
  [/^\/projects\/(?!flagship$)[^/]+$/, 'Project'],
  [/^\/our-approach\/[^/]+$/, 'Approach'],
  // A site check report is shared by link but kept out of search results.
  [/^\/tools\/site-check\/[^/]+$/, 'Site check report', { indexable: false }],
];

/**
 * OKJTech's public pages (@okjt/site): the words, links and pictures the
 * kit's layout shows. Built from the CMS settings, so what the dashboard
 * changes shows here. Colours and fonts are in okjt.config.js.
 */
export function useSiteConfig() {
  const { setting } = useSettings();
  const { data: services } = useServices();
  const { data: pillars } = usePillars();
  const { data: projects } = useProjects();

  return useMemo(() => {
    // Photos of the home page's tabbed sections (FeatureExplorer's `group-<id>`):
    // each pillar's image, and each service category's first image (or the
    // category's background from Site settings).
    const groupPhotos = {};
    for (const p of live(pillars)) groupPhotos[`group-pillar-${p.slug}`] = p.image || null;
    for (const svc of live(services)) {
      const key = `group-cat-${categorySlug(svc.category)}`;
      groupPhotos[key] ||= svc.image || setting(`bg_services_${categorySlug(svc.category).replace(/-/g, '_')}`) || null;
    }
    for (const group of bySector(live(projects).filter((p) => p.type !== 'flagship'))) groupPhotos[`group-sector-${group.id}`] = sectorScreen(group);
    const logo = mediaUrl(setting('logo_dark', LOGO));
    // The dark mark for the cream top bar; the light one over photos and the footer.
    const logoOnCream = mediaUrl(setting('logo_light', '/logos/OKJT-Logos/OKJTechLogo-Black_Transparent.png'));
    const serviceLinks = live(services).slice(0, 6).map((s) => ({ to: `/services/${s.slug}`, label: s.title }));
    return {
      brand: { name: 'OKJTech', logo: { light: logo, dark: logoOnCream } },
      // Links and tabs slide a touch sideways with a dot on hover, instead of a
      // background that ignores the rounded shapes around them.
      linkHover: 'dot',

      nav: [
        { to: '/services', label: 'Services', mega: MENUS.services, within: ['/tools'] },
        { to: '/projects', label: 'Work', mega: MENUS.work, within: ['/client-impact'] },
        { to: '/about', label: 'Studio', mega: MENUS.studio, within: ['/how-we-work', '/integrations', '/kit', '/our-approach', '/book'] },
      ],

      // The bar's search: the pages under `seo`, and everything in the CMS.
      search: { useItems: useSearchItems, suggestions: SUGGESTIONS, help: { to: '/contact', label: 'Ask Us Instead' } },

      // The "account" corner of the bar: Insights and the call to action for
      // visitors, the dashboard for someone signed in to it.
      useAccount: () => ({ signedIn: Boolean(getToken()) }),
      accountLinks: {
        signIn: { to: '/insights', label: 'Insights' },
        signUp: { to: '/contact', label: 'Start a Project' },
        home: { to: '/admin', label: 'Dashboard' },
      },

      // A record without a picture gets the brand's dark placeholder.
      usePhotos: () => ({ url: (key) => (key ? mediaUrl(key) : PLACEHOLDER), alt: () => '' }),
      usePlaces: () => (place) => (PLACES[place] ? setting(PLACES[place]) || null : groupPhotos[place] ?? null),
      media: {},

      footer: {
        about: setting('company_tagline', 'The systems organisations run on. Platforms for hospitals, law firms, builders, events and online businesses, planned, built and run by one team in Nairobi.'),
        columns: [
          { title: 'Services', links: serviceLinks.length ? serviceLinks : [{ to: '/services', label: 'All Services' }] },
          { title: 'Studio', links: [
            { to: '/about', label: 'About' },
            { to: '/how-we-work', label: 'How We Work' },
            { to: '/projects', label: 'Projects' },
            { to: '/integrations', label: 'Integrations' },
            { to: '/kit', label: 'The OKJT Kit' },
            { to: '/our-approach', label: 'Our Approach' },
            { to: '/client-impact', label: 'Client Impact' },
            { to: '/insights', label: 'Insights' },
            { to: '/tools/site-check', label: 'Free Site Check' },
            { to: '/tools/estimate', label: 'Cost Estimator' },
            { to: '/tools/launch-checklist', label: 'Launch Checklist' },
            { to: '/contact', label: 'Contact' },
          ] },
          { title: 'Legal', links: [
            { to: '/privacy', label: 'Privacy Policy' },
            { to: '/terms', label: 'Terms of Service' },
            { to: '/cookies', label: 'Cookie Policy' },
          ] },
        ],
        promises: [
          { icon: MapPin, text: 'Designed and built in Nairobi' },
          { icon: Handshake, text: 'One team from brief to launch' },
          { icon: LifeBuoy, text: 'Supported after launch' },
        ],
        cta: {
          place: 'footer',
          eyebrow: setting('cta_badge', 'Get in touch'),
          title: setting('cta_title', 'Have a platform in mind?'),
          text: setting('cta_subtitle', 'Share a short brief. It will be mapped against the people the platform needs to serve, scoped into clear stages and returned with a realistic path to launch.'),
          primary: { to: '/contact', label: 'Start a Project' },
          secondary: { to: '/projects', label: 'View the Work' },
        },
        watermark: 'okjtech.',
        copyright: 'OKJTechnologies',
        madeBy: { label: 'Designed and built in Nairobi by', name: 'OKJTechnologies', href: '/about', logo: '/logos/OKJT-Logos/OKJTechLogo-White_Transparent-480.webp' },
      },

      legal: {
        documents: [
          { to: '/privacy', label: 'Privacy Policy', icon: ShieldCheck },
          { to: '/terms', label: 'Terms of Service', icon: FileText },
          { to: '/cookies', label: 'Cookie Policy', icon: Cookie },
        ],
        contact: `Questions about these documents: ${setting('contact_email', 'hello@okjtech.co.ke')}.`,
        lastUpdated: setting('legal_last_updated', '2026-03-01'),
        seeAlso: [
          { to: '/privacy', label: 'Privacy Policy' },
          { to: '/terms', label: 'Terms of Service' },
          { to: '/cookies', label: 'Cookie Policy' },
        ],
      },

      seo: {
        origin: 'https://okjtech.co.ke',
        siteName: 'OKJTech',
        locale: 'en_KE',
        defaultTitle: 'OKJTech — The Systems Organisations Run On',
        defaultDescription: DESCRIPTION,
        pages: {
          '/': { title: 'OKJTech — The Systems Organisations Run On', description: DESCRIPTION },
          '/about': page('About', 'A web engineering studio in Nairobi taking platforms from first idea to a live, supported system.'),
          '/services': page('Services', 'Web application engineering, e-commerce, dashboards, interface design and technical strategy.'),
          '/projects': page('Projects', 'Web platforms for health, law, construction, events, commerce and nonprofits, built end to end.'),
          '/projects/flagship': page('Flagship projects', 'Products developed and owned by OKJTechnologies.'),
          '/our-approach': page('Our Approach', 'Six principles guide every project, from the first sketch to a platform that keeps growing.'),
          '/client-impact': page('Client Impact', 'Platforms in daily use by clinics, law firms, workshops, event companies and nonprofits.'),
          '/insights': page('Insights', 'Notes on building web platforms that people rely on.'),
          '/contact': page('Contact', 'Describe the platform, the people it should serve and the timeline.', 'email phone whatsapp address enquiry hire'),
          '/tools/estimate': page('Project cost estimator', 'A price range, a timeline and a scope outline for your web platform in two minutes, in US dollars.', 'pricing prices budget quote quotation'),
          '/tools/launch-checklist': page('Launch checklist for African markets', 'Data protection, M-Pesa and card payments, slow phones and networks, WhatsApp and going live: a practical checklist before you launch.'),
          '/tools/site-check': page('Website health check', 'Free check of any web page: whether Google can crawl and index it, its tags, link previews and speed.'),
          '/how-we-work': page('How we work', 'Clear stages, one fixed price in US dollars, four payment milestones by Wise or PayPal, and support after launch.', 'process contract nda maintenance hosting'),
          '/integrations': page('Integrations', 'M-Pesa payments, quotes and invoices, card payments, SMS and sign-in, built once and shared by every platform OKJTech builds.'),
          '/kit': page('The OKJT Kit', 'The site, dashboard and server pieces every OKJTech platform starts with, what they are made with, and the projects that run on them.', 'components design system library packages technology stack react laravel npm open source'),
          '/book': page('Book a call', 'Pick a time for a short video call about your project, in your own time zone.'),
          '/privacy': page('Privacy Policy'),
          '/terms': page('Terms of Service'),
          '/cookies': page('Cookie Policy'),
        },
        resolve: (path) => {
          const match = DETAIL.find(([pattern]) => pattern.test(path));
          return match ? { ...page(match[1]), ...match[2] } : undefined;
        },
      },
    };
  }, [setting, services, pillars, projects]);
}
