import { createContext, useContext } from 'react';

const DashboardContext = createContext(null);

/** What a dashboard gets without settings: no default side panel, nothing to refresh. */
const DEFAULT_ROLES = [
  { value: 'owner', label: 'Owner', description: 'Everything, including people and roles' },
  { value: 'editor', label: 'Editor', description: 'Changes what is in the dashboard' },
  { value: 'viewer', label: 'Viewer', description: 'Can look around but not change anything' },
];

const DEFAULTS = {
  home: { label: 'Dashboard', path: '/' },
  useDefaultPanel: () => null,
  useAfterChange: () => undefined,
  api: null,
  modules: [],
  roles: DEFAULT_ROLES,
  roleLabel: (role) => DEFAULT_ROLES.find((r) => r.value === role)?.label || role,
  anonymousName: 'Someone',
  removeCollaborator: null,
  tutorialSteps: [],
  iconFor: () => null,
  componentDefaults: {},
};

/** The shell's defaults: drawn from the theme, nothing project-specific. */
const DEFAULT_SHELL = {
  logo: { src: '', alt: '', to: '/' },
  nav: [],
  tabBar: false,
  pageSkeleton: false,
  quickLinks: [],
  accountLinks: [],
  background: 'linear-gradient(180deg, var(--color-paper) 0%, var(--color-tint) 100%)',
  sidebarBackground: 'linear-gradient(180deg, var(--color-body) 0%, var(--color-ink) 100%)',
  sidebarScrollbar: 'var(--color-soft) var(--color-body)',
  headerBackground: 'color-mix(in srgb, var(--color-paper) 95%, transparent)',
  headerBorder: '1px solid color-mix(in srgb, var(--color-accent) 10%, transparent)',
  badgeClass: 'bg-accent-soft text-body',
  Banner: null,
  Notifications: null,
  AccountMenu: null,
  // The frame's shape and look (defaults: Naoa's).
  sidebarWidth: 280,
  collapsible: false,
  railWidth: 80,
  currentDot: true,
  frame: 'solid',
  navGroups: 'open',
  sidebarClass: '',
  logoBoxClass: 'p-4',
  logoClass: 'h-10 w-auto',
  railLogoClass: 'h-9 w-12 object-contain',
  navTitleClass: 'px-3 mb-1 text-[length:max(12px,var(--okjt-min-text,0px))] leading-[0.625lh] font-bold text-white/50',
  navItemClass: 'px-3 py-2 rounded-lg',
  navActiveClass: 'text-accent-dark bg-white shadow-sm',
  navIdleClass: 'text-white/75 hover:text-accent-dark hover:bg-white',
  navLabelClass: 'font-medium truncate',
  navClass: 'py-2 px-3',
  headerClass: 'px-3 sm:px-6',
  headerStartClass: 'gap-2 sm:gap-4 min-w-0 flex-1',
  headerEndClass: 'gap-1 sm:gap-2 shrink-0',
  menuButtonClass: 'hover:bg-contrast/5',
  MenuIcon: null,
  menuNewsDot: true,
  mainClass: 'p-4 sm:p-6',
  headerButtonClass: 'text-soft hover:bg-accent/10 hover:text-accent',
  headerActions: ['online', 'share', 'history', 'tour'],
  HeaderStart: null,
  Search: null,
  search: false,
  HistoryDrawer: null,
  ShareModal: null,
};

/** With `frame: 'glass'`: the theme's own words on the sidebar, the current page in the card headings' pill. */
const GLASS_FRAME = {
  sidebarWidth: 264,
  sidebarScrollbar: 'color-mix(in srgb, var(--color-contrast) 20%, transparent) transparent',
  badgeClass: 'bg-accent/15 text-accent-dark',
  logoBoxClass: 'px-5 py-5',
  navClass: 'pb-3 px-2.5',
  navTitleClass: 'px-3.5 mb-1 text-xs font-semibold text-soft',
  navItemClass: 'border border-transparent px-3.5 py-2 rounded-[1.125rem]',
  navActiveClass: 'border-contrast/20 bg-contrast/5 font-semibold text-ink',
  navIdleClass: 'text-body hover:bg-contrast/5 hover:text-ink',
  navLabelClass: 'truncate',
  headerClass: 'px-3 sm:px-6 lg:mx-6 lg:px-4',
};

/**
 * The project's dashboard settings:
 *
 *   home              the first breadcrumb on every page: { label, path }
 *   useDefaultPanel() the side panel for pages without their own (a panel
 *                     config, see AdminSidePanel), or null for none
 *   useAfterChange()  a function to call after any successful save (e.g. to
 *                     refresh who-changed-what), or undefined
 *
 * For working together (presence, history, sharing — the okjt/laravel-kit API):
 *
 *   api               the app's API client (axios-like: get, post, patch,
 *                     delete), already sending the workspace header; its calls
 *                     resolve to the response body ({ success, data, message })
 *   modules           the dashboard's pages: [{ key, path, label }]
 *   roles, roleLabel  the roles people can be given: [{ value, label, description }]
 *   anonymousName     who made a change nobody signed in made ("Someone")
 *   removeCollaborator(person)  takes someone's access away; defaults to
 *                     DELETE /collaborators/{id}
 *
 * For the shell (DashboardShell):
 *
 *   shell.logo        { src, alt, to, darkSrc? } at the top of the sidebar; `darkSrc`
 *                     in its place in dark mode, for a glass sidebar
 *   shell.frame       'solid' (sidebarBackground, headerBackground), or 'glass': the
 *                     sidebar and, on wide screens, the header are glass cards like the
 *                     page's, the sidebar with the theme's drawing at its foot. It brings
 *                     its own nav classes, so set none of those below with it. A headerClass
 *                     of your own needs an lg:mx-* that matches mainClass's padding
 *   shell.navGroups   'open', or 'collapse': each titled group folds to one line, one
 *                     open at a time (the current page's); a group may have an `icon`
 *   shell.nav         sidebar groups: [{ title?, items: [{ path, icon, label, id, badge? }] }].
 *                     `badge` is a count of the project's own (unread messages), shown
 *                     without the collaboration API, and in place of its count
 *   shell.currentDot  the dot on the sidebar's current item (true)
 *   shell.quickLinks  header shortcuts: [{ path, icon, label, id }]
 *   shell.accountLinks  the account menu's pages: [{ path, icon, label, id, keywords? }],
 *                     only those this person may open. The menu gets them as
 *                     `links`, and shell.search finds them.
 *   shell.tabBar      a tab bar at the bottom on phones, tabs picked from shell.nav
 *                     by path: { tabs: [path | { path, label?, primary? }], menu?,
 *                     label?, className? } (off: false). See DashboardTabBar.
 *   shell.pageSkeleton  while a page loads (a lazy route), a skeleton shaped like it
 *                     inside the shell: true, or { patterns: [[regex, variant]],
 *                     fallback?, grace? } (off: false). See PageSkeleton.
 *   shell.Banner, shell.Notifications, shell.AccountMenu   the project's own
 *                     components for the strip under the header, the bell,
 *                     and the account menu (it gets `compactLinks` and `links`)
 *   shell.background, sidebarBackground, sidebarScrollbar, headerBackground,
 *   headerBorder, badgeClass   CSS for the frame (theme-based by default)
 *   shell.sidebarWidth  the sidebar's width in px (280)
 *   shell.collapsible   on wide screens the menu button folds the sidebar to a
 *                     rail of icons (shell.railWidth px, 80); remembered
 *   shell.sidebarClass, logoBoxClass, logoClass, railLogoClass, navTitleClass,
 *   navClass, navItemClass, navActiveClass, navIdleClass, navLabelClass,
 *   headerClass, headerStartClass, headerEndClass,
 *   menuButtonClass, headerButtonClass, mainClass   classes for the sidebar,
 *                     its logo, group titles and pages, the header and its
 *                     buttons, and the content area
 *   shell.MenuIcon    the menu button's icon
 *   shell.menuNewsDot a dot on the menu button when other pages have changes (true)
 *   shell.headerActions  the header's buttons, in order: 'online' (who's
 *                     online), 'share', 'history', 'tour', or the project's
 *                     own components (leave one out to hide it)
 *   shell.HeaderStart  the project's own pieces after the page title (e.g. a
 *                     workspace switcher)
 *   shell.search      a search in the header, before who's online: true for the
 *                     dashboard's pages, or { find, all, suggestions, … } for the
 *                     project's records too (off: false). See DashboardSearch.
 *   shell.Search      the project's own search in its place, a component
 *   shell.HistoryDrawer, shell.ShareModal   the project's own version history
 *                     and share panels ({ open, onClose }) in place of the
 *                     kit's (which need okjt/laravel-kit's API)
 *   tutorialSteps     the guided tour (see AdminTutorial)
 *   iconFor(name)     a project's icons by name: components that take an
 *                     `icon` accept a component or a name, resolved here
 *                     (e.g. Font Awesome class names)
 *   componentDefaults the project's default props per component, e.g.
 *                     { EmptyState: { variant: 'card' } }; a page's own
 *                     props win
 */
export function DashboardProvider({ dashboard, children }) {
  return <DashboardContext.Provider value={dashboard}>{children}</DashboardContext.Provider>;
}

/** A component's props with the project's defaults (componentDefaults) under them. */
export function useComponentDefaults(name, props) {
  const { componentDefaults } = useDashboard();
  const defaults = componentDefaults?.[name];
  return defaults ? { ...defaults, ...props } : props;
}

/** The dashboard settings, with the defaults filled in. */
export function useDashboard() {
  const settings = useContext(DashboardContext);
  return { ...DEFAULTS, ...settings, shell: { ...DEFAULT_SHELL, ...(settings?.shell?.frame === 'glass' && GLASS_FRAME), ...settings?.shell, logo: { ...DEFAULT_SHELL.logo, ...settings?.shell?.logo } } };
}
