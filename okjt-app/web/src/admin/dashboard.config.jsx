import {
  BarChart3, BookOpen, Calculator, Briefcase, CalendarCheck, Compass, FolderOpen, Gem, Image, Inbox, LayoutDashboard,
  Mail, MessageSquareQuote, Settings, Sparkles, UserCog, Users, UsersRound,
} from 'lucide-react';
import AccountMenu from './AccountMenu';

/** The sidebar: content the site shows, then what visitors send, then setup. */
export const NAV = [
  { items: [{ id: 'overview', path: '/admin', label: 'Overview', icon: LayoutDashboard }] },
  {
    title: 'Content',
    items: [
      { id: 'projects', path: '/admin/projects', label: 'Projects', icon: Briefcase },
      { id: 'services', path: '/admin/services', label: 'Services', icon: Sparkles },
      { id: 'pillars', path: '/admin/pillars', label: 'Approach', icon: Compass },
      { id: 'insights', path: '/admin/insights', label: 'Insights', icon: BookOpen },
      { id: 'testimonials', path: '/admin/testimonials', label: 'Testimonials', icon: MessageSquareQuote },
      { id: 'clients', path: '/admin/clients', label: 'Clients', icon: Gem },
      { id: 'team', path: '/admin/team', label: 'Team', icon: UsersRound },
      { id: 'values', path: '/admin/values', label: 'Values', icon: FolderOpen },
      { id: 'stats', path: '/admin/stats', label: 'Stats', icon: BarChart3 },
    ],
  },
  {
    title: 'Visitors',
    items: [
      { id: 'requests', path: '/admin/requests', label: 'Enquiries', icon: Inbox },
      { id: 'subscribers', path: '/admin/subscribers', label: 'Subscribers', icon: Mail },
      { id: 'rsvps', path: '/admin/rsvps', label: 'RSVPs', icon: CalendarCheck },
    ],
  },
  {
    title: 'Setup',
    items: [
      { id: 'media', path: '/admin/media', label: 'Media Library', icon: Image },
      { id: 'settings', path: '/admin/settings', label: 'Site Settings', icon: Settings },
      { id: 'estimator', path: '/admin/estimator', label: 'Cost Estimator', icon: Calculator },
      { id: 'users', path: '/admin/users', label: 'People', icon: UserCog },
    ],
  },
];

/**
 * The kit's dashboard (DashboardProvider), arranged and dressed as
 * Mkreativity's: blurred glass over the site's dim gold picture, a deep brown
 * sidebar, and every page in one card with its actions on the floating bar. No presence,
 * sharing or version history (they need okjt/laravel-kit's API), so the
 * header shows only the account menu.
 */
export const dashboard = {
  home: { label: 'Overview', path: '/admin' },
  useDefaultPanel: () => null,
  useAfterChange: () => undefined,
  api: null,
  // Phones: the bar's main button keeps its words.
  componentDefaults: { FloatingToolbar: { mainLabel: true } },
  shell: {
    logo: { src: '/logos/OKJT-Logos/OKJTechLogo-White_Transparent-480.webp', alt: 'OKJTech', to: '/admin' },
    nav: NAV,
    quickLinks: [],
    background: 'linear-gradient(180deg, rgb(7 5 4 / 0.62), rgb(7 5 4 / 0.86)), url(/brand/backdrop.webp) center / cover no-repeat fixed',
    sidebarBackground: 'linear-gradient(180deg, var(--color-surface) 0%, var(--color-paper) 100%)',
    sidebarScrollbar: 'var(--color-line-strong) transparent',
    headerBackground: 'color-mix(in srgb, var(--color-paper) 88%, transparent)',
    headerBorder: '1px solid var(--color-line)',
    sidebarClass: 'border-r border-line',
    logoClass: 'h-9 w-auto',
    navTitleClass: 'px-3 mb-1 text-xs font-semibold text-soft',
    // The page you're on: cream with dark brown words.
    navActiveClass: 'bg-[#f3ead5] text-[#1d160d]',
    navIdleClass: 'text-body hover:text-ink hover:bg-tone-100',
    headerButtonClass: 'text-soft hover:bg-accent/10 hover:text-accent',
    headerActions: [],
    menuNewsDot: false,
    collapsible: true,
    AccountMenu,
  },
};
