# @okjt/site

The public pages of an OKJTech project: layout, navigation, footer, SEO, and
the sections pages are built from (photo hero, feature explorer, showcase,
pricing, FAQ, legal documents). Colours and fonts come from `@okjt/ui`'s
theme; words, links, pictures and screens come from the project's `site`
settings.

## Install

```bash
npm i @okjt/site
npm i -D @okjt/ui
```

Peer dependencies: `react`, `react-router-dom`, `framer-motion`, `lucide-react`.

Let Tailwind see the kit's class names, after the theme (see `@okjt/ui`):

```css
@import "tailwindcss";
@import "./okjt-theme.css";
@source "../node_modules/@okjt/site/dist";
```

## Set it up

```jsx
import { SiteProvider } from '@okjt/site';
import { site } from './site.config';

<SiteProvider site={site}>
  <App />
</SiteProvider>
```

```jsx
// src/site.config.jsx
import { ShieldCheck, FileText } from 'lucide-react';
import { useAuth } from './context/AuthContext';

export const site = {
  brand: { name: 'Najenga', logo: { light: '/brand/logo-light.png', dark: '/brand/logo-dark.png' } },

  // `mega: { Menu, MobileList, id, buttonLabel }` on one item opens a large menu under the bar.
  nav: [
    { to: '/', label: 'Home' },
    { to: '/features', label: 'Features' },
    { to: '/#pricing', label: 'Pricing' },
  ],

  // Optional. 'dot': on hover or keyboard focus, links and tabs (the nav, the
  // phone menu, SectionNav, footer links, LegalPage, FeatureExplorer,
  // ShowcaseCarousel) slide a few pixels sideways with a small accent dot on
  // their left, in place of a background that ignores rounded shapes around
  // them. Left out, they look as they always have. Buttons are unchanged.
  // Your own links can match with HoverMark, MARK_HOST and useLinkHover().
  linkHover: 'dot',

  // Optional, for themes with a dark (or light) mode (theme.dark in
  // okjt.config.js, see @okjt/ui). themeToggle: a button in the top bar,
  // beside the account links and the phone menu button; it gets `className`
  // with the bar's colours. useColorMode: lets the kit follow the mode
  // showing (the top bar uses the light logo in dark mode).
  // import { ThemeToggle, useColorMode } from '@okjt/ui';
  themeToggle: ThemeToggle,
  useColorMode,

  // Optional: your own pieces in the top bar, each drawn once at every width:
  // after the logo (a Back link) and at its end (a person's bell and menu).
  // They get `className` too. toggleSiteMenu() works the phone menu from elsewhere.
  // HeaderStart: BackLink,
  // HeaderEnd: AccountTools,

  useAccount: () => ({ signedIn: useAuth().isAuthenticated }),
  accountLinks: {
    signIn: { to: '/sign-in', label: 'Sign in' },
    signUp: { to: '/sign-up', label: 'Get started' },
    home: { to: '/projects', label: 'Your projects' },
  },

  // Photos are keys; these two hooks turn a key into a URL and alt text, and a
  // named place on the pages ("footer", "group-money") into its photo(s).
  usePhotos: () => ({ url: (key, width) => `/photos/${key}${width <= 900 ? '-sm' : ''}.webp`, alt: (key) => ALT[key] }),
  usePlaces: () => (place) => PLACES[place],

  // Product screens and clips: { src, alt, url, video?, phone? }.
  media: { dashboard: { src: '/screens/dashboard.webp', alt: 'The dashboard', url: 'najenga.co.ke/dashboard' } },

  footer: {
    about: 'Najenga keeps every shilling and every site photo of your build in one place.',
    columns: [{ title: 'Product', links: [{ to: '/features', label: 'Features' }, { to: '/sign-in', label: 'Sign in', signedIn: false }] }],
    promises: [{ icon: ShieldCheck, text: 'Your records stay yours' }],
    cta: {
      place: 'footer', eyebrow: 'Start today', title: 'Build with your eyes open.', text: 'Set up a project in a minute.',
      primary: { to: '/sign-up', label: 'Start a project' }, secondary: { to: '/features', label: 'Explore features' },
    },
    watermark: 'najenga.',
    copyright: 'Najenga',
    madeBy: { label: 'Built to last by', name: 'OKJ Technologies', href: 'https://okjtech.co.ke', logo: '/okjt-logo.png' },
  },

  legal: {
    documents: [{ to: '/terms', label: 'Terms of service', icon: FileText }],
    contact: 'Contact OKJ Technologies through okjtech.co.ke.',
    lastUpdated: '2026-10-29',
    seeAlso: [{ to: '/terms', label: 'Terms of service' }],
  },

  seo: {
    origin: 'https://najenga.co.ke',
    siteName: 'Najenga',
    locale: 'en_KE',
    defaultTitle: 'Najenga — building, accounted for',
    defaultDescription: 'Track the costs, receipts and progress of your construction projects.',
    pages: { '/features': { title: 'Features | Najenga', description: '…' } },
    resolve: (path) => undefined, // titles for pages made from data, e.g. /projects/:slug
  },
};
```

Any path not in `seo.pages` (and not resolved) gets the defaults and `noindex`.

## Building blocks

| Export | What it is |
|---|---|
| `SiteLayout` | Nav, page, footer; `overlay` puts the nav over a full-bleed hero, `cta={false}` drops the footer's call to action |
| `SiteNav`, `SiteFooter`, `Seo` | The parts `SiteLayout` uses |
| `SiteSearch` | The top bar's search for the whole site, in `@okjt/ui/search`'s window, switched on by `site.search` (`true`, or `{ useItems, suggestions, help, placeholder, pages }`) |
| `Container`, `Logo`, `PillLink`, `Eyebrow`, `Chip`, `SectionHeading` | Page width, the brand mark, call-to-action links, labels, headings |
| `PhotoHero`, `HeroOrnament` | A full-bleed photo hero with a large light headline |
| `ImageCard` | A large rounded card with a photo behind its words; a link when given `to`; `side="left"` or `"right"` keeps the words to one side, `shade` (`soft`, `medium`, `strong`) sets how dark the photo gets behind them; `seed` (a record's id) draws the record's own pattern when there is no photo |
| `Photo` | A photo filling its parent; a list of keys cross-fades. While loading or if it fails, a warm gradient shows (restyle it with `.okjt-photo`), or the pattern of a `seed` |
| `ShowcaseTabs` | A list on the left, the chosen one on a dark card on the right, with phones or a summary; `fit` keeps the card within the screen |
| `ScrollBody` | The part of a card that scrolls when there is more than fits |
| `DetailDialog` | More about a card: topics on the left, words and a live phone on the right |
| `PhoneFrame` | A phone with anything inside |
| `FolderCard` | A card with a folder flap that slides down over its picture |
| `MediaFrame`, `MediaFill` | A product screen or clip in a browser or phone frame, or bare |
| `FeatureExplorer` | Feature groups as tabs beside a large photo card with a summary, numbers and a screen |
| `FeatureGroup` | One feature group in depth: heading, numbers, photo card and screen, every tool |
| `JourneyGlance`, `JourneyChapter` | A journey's numbers at a glance, and one chapter of it |
| `ShowcaseCarousel` | A stack of screens with arrows and a list |
| `SectionNav`, `SECTION_OFFSET`, `useScrollSpy` | The sticky bar of the page's sections, with "you are here" |
| `FaqSection` | Questions and answers |
| `PricingSection` | Plan cards, already worded by the project |
| `LegalPage` | A legal document with its contents beside it |
| `RollingWord`, `useRolling` | Words that roll through a list in a headline |

Dark public pages: swap the theme's light and dark tokens and set `surface`,
`onInk` and `panel` (see `packages/UPGRADING.md`, site 0.2.0).

Class hooks for a project's CSS: `.okjt-site` (the page behind everything,
e.g. a gradient or texture), `.okjt-card-shade` (the shade over photos on
ImageCard and FeatureExplorer, e.g. darker for contrast), `.okjt-photo`
(a photo's loading or failed state), `.okjt-card` (cards on the page: the
explorer's summary, questions, a legal document, e.g. to give them their own
colours), `.okjt-section-nav` (the sticky bar of sections), `.okjt-site-nav`
with `.okjt-site-nav-over` / `.okjt-site-nav-solid` (the top bar over a hero
or on its own background), `.okjt-pill` and `.okjt-pill-<variant>`
(call-to-action links).

Headings inside the kit's components carry `!` on their font and colour, so a
host app's own global `h1`–`h3` styles don't change them.

## The studio look

`@okjt/site/studio` has a second set of sections for a studio-like site on a dark
theme: a full-screen hero, huge photo cards that stack, turn or slide with the
scroll, and a closing card that grows to fill the screen.

```css
@import "@okjt/site/studio.css";
```

```jsx
import { StackCards, StudioHero } from '@okjt/site/studio';

<StudioHero image="/hero.jpg" eyebrow="Our studio" title="First line" accent="second line." stats={[{ value: 20, suffix: '+', label: 'projects' }]} />
<StackCards eyebrow="Who it’s for" title="Our clients" cards={[{ title: 'Schools', text: '…', image: '/school.jpg' }]} />
```

Large photos (1600 px or more) fill a card; give a screenshot as `frame` instead.
