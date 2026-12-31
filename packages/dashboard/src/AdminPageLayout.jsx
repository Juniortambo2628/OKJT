import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import AdminFloatingToolbar from './AdminFloatingToolbar.js';
import AdminSectionCard from './AdminSectionCard.js';
import useSection from './useSection.js';
import { SidePanelAside, SidePanelMobileBar, useContentButton } from './AdminSidePanel.js';
import { useComponentDefaults, useDashboard } from './DashboardProvider.js';

/**
 * AdminPageLayout — standardized layout shared by every admin dashboard page.
 *
 * Order:
 *   1. Hero section (title, breadcrumb, description)
 *   2. Summary / overview cards (optional)
 *   3. Page content, with the shared side panel on its right (optional)
 *   + the shared floating toolbar (search, filters, page actions)
 *
 * The side panel (see AdminSidePanel) is where pages put their section
 * switcher, tools or secondary lists, so every page has the same shape. On
 * mobile it becomes a sticky chip bar / bottom sheet under the header.
 *
 * Listing pages pass `fill`: on desktop-sized viewports the page then fits the
 * viewport exactly — hero, summary cards and the list's pagination stay put
 * and only the rows inside an AdminListPanel scroll. Smaller screens keep
 * normal page scrolling.
 *
 * @param {ReactNode} hero     - AdminPageHero element
 * @param {ReactNode} summary  - AdminSummaryCards element (optional)
 * @param {ReactNode} children - Main page content
 * @param {Array}     [actions]        - Page actions for the shared toolbar
 * @param {boolean|string|object} [search] - Show the shared search box (see AdminFloatingToolbar)
 * @param {object}    [filters]        - Filter/sort/view config (see AdminToolbarFilters)
 * @param {ReactNode} [toolbarContent] - Custom controls rendered inside the toolbar
 * @param {node}      [status]         - What is happening now, first on the toolbar and never tucked away
 *                                      (a phase and its countdown, "Paused"); `statusLabel` names it on the
 *                                      button that brings a hidden toolbar back. Bold look: inside `toolbar`.
 * @param {object}    [picker]         - What the page is about, chosen from the toolbar (a team, a day):
 *                                      { label, value, options, onChange }. Saves the room a picker
 *                                      above the content takes. Bold look: put it in `toolbar`.
 * @param {boolean}   [toolbarHidden]  - Hide the toolbar (e.g. while a bulk-selection bar is shown)
 * @param {boolean}   [fill]           - Fit the viewport; content scrolls inside AdminListPanel
 * @param {object}    [panel]          - Side panel config (see AdminSidePanel);
 *                                      pages without one get the dashboard's
 *                                      default panel (DashboardProvider), if any.
 *                                      A page panel makes the page fit the viewport
 *                                      like `fill` (the left column scrolls).
 *                                      `contentButton: { label, icon }` puts a panel's `content` behind a
 *                                      toolbar button on small screens, when it has items as well.
 *
 * @param {Array}     [sections]       - The one-card workspace: [{ id, label, icon?, badge?, count?, dot?,
 *                                      group?, description?, title?, actions?, footer?, flush?, render() | content | tabs }].
 *                                      The kit builds the side panel switcher from them and shows the
 *                                      active one in a single AdminSectionCard that fits the viewport
 *                                      (only its body scrolls). A section with `tabs` shows one part at a
 *                                      time (see AdminSectionCard) and keeps its place when you come back. `children` then sit above the card, for
 *                                      context every section needs (a clock, a picker). The active
 *                                      section is kept in ?section= (see useSection). A `panel` given
 *                                      as well adds to the generated one (its content, footer, title),
 *                                      but cannot hide the switcher on phones.
 * @param {string}    [chromeHeight]   - What the shell takes from the window height on a fitted page
 *                                      (header plus the content area's padding). Default: the kit
 *                                      shell's (7rem, bold 12rem). Set it, e.g. through
 *                                      componentDefaults.PageLayout, if your shell's padding differs.
 * @param {string}    [sectionsTitle]  - The switcher's title (default "Sections")
 * @param {object}    [selection]      - The picked row's actions, on the toolbar in place of the page's:
 *                                      { label, actions, onClear } (see AdminRecordTable, useRowSelection)
 * @param {boolean}   [compact]        - The title and the figures share one row from `lg`, and the side
 *                                      panel is narrower, so the content card gets the room. Best with
 *                                      AdminSummaryCards variant="stats".
 * @param {string|false} [sectionParam] - The address parameter (default 'section'; false: none)
 * @param {Function}  [onSectionChange] - Called with the id when the person switches section
 *
 * variant="bold" (or componentDefaults.PageLayout): for dark dashboards. The
 * toolbar is the bold one, given whole as `toolbar` (its props: search,
 * filters, view, actions, selection); a panel with `desktopOnly` has no phone
 * bar; `onClick`, `className` and `bodyClassName` go on the page, and the
 * content column scrolls itself on tall-enough desktops (`fill`: an
 * AdminListPanel scrolls its rows instead). `compact` puts its title and
 * figures in one row too, with a narrower panel.
 */
export default function AdminPageLayout(ownProps) {
  const { variant = 'plain', ...props } = useComponentDefaults('PageLayout', ownProps);
  return variant === 'bold' ? <BoldPageLayout {...props} /> : <PlainPageLayout {...props} />;
}

/**
 * The `sections` option: the side panel switcher built from the sections, and
 * the one card showing the active section. Switching moves focus to the card's
 * heading, so screen reader users hear where they are. Null without sections.
 */
function useSectionsWorkspace({ sections, sectionsTitle, sectionParam = 'section', onSectionChange, panel, compact = false }) {
  const list = sections?.length ? sections : null;
  const [active, select] = useSection(list ? list.map((s) => s.id) : [], { param: sectionParam });
  const heading = useRef(null);
  const switched = useRef(false);
  const [tabOf, setTabOf] = useState({}); // which tab each section is on
  useEffect(() => {
    if (switched.current) heading.current?.focus();
  }, [active]);
  if (!list) return null;

  const section = list.find((s) => s.id === active) || list[0];
  return {
    panel: {
      id: 'sections',
      ...panel,
      title: sectionsTitle || panel?.title || 'Sections',
      // The switcher is the only way to another section, so it always shows on phones
      // (as chips), whatever the panel given with it says.
      mobile: undefined,
      desktopOnly: undefined,
      items: list.map(({ id, label, icon, badge, count, dot, group, description }) => ({
        // Compact: the names only, since the card itself carries the description.
        id, label, icon, badge, count, dot, group, ...(compact ? { nameOnly: true } : { description }),
      })),
      activeId: section.id,
      onChange: (id) => {
        switched.current = true;
        select(id);
        onSectionChange?.(id);
      },
    },
    card: (
      <AdminSectionCard
        key={section.id}
        ref={heading}
        title={section.title || section.label}
        description={section.description}
        actions={section.actions}
        tabs={section.tabs}
        tab={tabOf[section.id] ?? null}
        onTabChange={(id) => setTabOf((now) => ({ ...now, [section.id]: id }))}
        footer={section.footer}
        flush={section.flush}
      >
        {section.render ? section.render() : section.content}
      </AdminSectionCard>
    ),
  };
}

function PlainPageLayout({
  hero,
  summary,
  children,
  actions,
  search,
  filters,
  toolbarContent,
  picker,
  status,
  statusLabel,
  toolbarHidden = false,
  selection,
  compact = false,
  fill = false,
  chromeHeight,
  panel: givenPanel,
  sections,
  sectionsTitle,
  sectionParam,
  onSectionChange,
}) {
  const workspace = useSectionsWorkspace({ sections, sectionsTitle, sectionParam, onSectionChange, panel: givenPanel, compact });
  const pagePanel = workspace ? workspace.panel : givenPanel;
  const defaultPanel = useDashboard().useDefaultPanel();
  const shownPanel = pagePanel || defaultPanel;
  const panel = shownPanel && compact ? { narrow: true, ...shownPanel } : shownPanel;
  const { panel: phonePanel, action: contentAction, sheet } = useContentButton(panel);
  const pageActions = contentAction ? [...(actions || []), contentAction] : actions;
  const showToolbar = !toolbarHidden
    && ((pageActions && pageActions.length > 0) || search || filters || toolbarContent || picker || status || selection);

  const top = compact && summary
    ? (
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
        <div className="min-w-0 lg:max-w-2xl">{hero}</div>
        <div className="shrink-0">{summary}</div>
      </div>
    )
    : <>{hero}{summary}</>;

  const fillBody = 'space-y-6 fit:space-y-0 fit:flex fit:flex-col fit:gap-4 fit:flex-1 fit:min-h-0';
  // A page with its own side panel fits the viewport too, so the panel never
  // makes the page longer; its left column then scrolls on its own.
  const fitPage = fill || !!pagePanel;
  const bodyClass = fill || workspace
    ? fillBody
    : pagePanel
      ? 'space-y-6 fit:overflow-y-auto fit:overscroll-contain fit:min-h-0 fit:pr-1 fit:pb-2'
      : 'space-y-6';

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        /* Extra bottom padding so content never hides behind the fixed
           floating toolbar (bottom-center), especially on mobile.
           A fitted page is the window less the shell around it: the header
           and the content area's padding. 7rem matches the default shell; a
           site with more padding passes chromeHeight (e.g. '9rem'). */
        className={`admin-page-layout space-y-5 pb-28 lg:pb-24 ${
          fitPage
            ? `${chromeHeight ? 'fit:h-[calc(100dvh-var(--okjt-chrome-h))]' : 'fit:h-[calc(100dvh-7rem)]'} fit:flex fit:flex-col fit:overflow-hidden fit:space-y-0 fit:gap-5`
            : ''
        }`}
        data-layout={fitPage ? 'fill' : 'flow'}
        style={chromeHeight ? { '--okjt-chrome-h': chromeHeight } : undefined}
      >
        {fitPage ? <div className="fit:shrink-0 space-y-5">{top}</div> : top}

        {panel && panel.mobile !== false && <SidePanelMobileBar panel={phonePanel} />}

        <div className={`lg:flex lg:gap-5 ${fitPage ? 'fit:flex-1 fit:min-h-0' : ''}`}>
          {/* A size container: card grids inside use @-breakpoints (e.g. @3xl:grid-cols-3),
              so they fit the column left beside the side panel, not the whole screen. */}
          <div className={`@container lg:flex-1 min-w-0 ${bodyClass}`}>
            {workspace ? (
              <>
                {children && <div className="fit:shrink-0 space-y-4">{children}</div>}
                {workspace.card}
              </>
            ) : children}
          </div>
          {panel && <SidePanelAside key={panel.id || panel.title} panel={panel} />}
        </div>
      </motion.div>

      {showToolbar && (
        <AdminFloatingToolbar actions={pageActions} search={search} filters={filters} picker={picker} status={status} statusLabel={statusLabel} selection={selection}>
          {toolbarContent}
        </AdminFloatingToolbar>
      )}
      {sheet}
    </>
  );
}

function BoldPageLayout({ hero, summary = null, toolbar = null, panel: givenPanel, fill: givenFill = false, compact = false, chromeHeight, onClick, className = '', bodyClassName = '', sections, sectionsTitle, sectionParam, onSectionChange, children }) {
  const workspace = useSectionsWorkspace({ sections, sectionsTitle, sectionParam, onSectionChange, panel: givenPanel || undefined, compact });
  const pagePanel = workspace ? workspace.panel : givenPanel;
  // The section card scrolls its own body, like an AdminListPanel.
  const fill = givenFill || !!workspace;
  const defaultPanel = useDashboard().useDefaultPanel();
  const shownPanel = pagePanel === false ? null : pagePanel || defaultPanel;
  const panel = shownPanel && compact ? { narrow: true, ...shownPanel } : shownPanel;
  const { panel: phonePanel, action: contentAction, sheet } = useContentButton(panel && !panel.desktopOnly ? panel : null);
  const tools = contentAction ? { ...toolbar, actions: [...(toolbar?.actions || []), contentAction] } : toolbar;
  // Header 4rem + the content area's padding (2rem top, 6rem bottom for the toolbar).
  // A site with a different shell passes chromeHeight.
  const classes = `${chromeHeight ? 'fit:h-[calc(100dvh-var(--okjt-chrome-h))]' : 'fit:h-[calc(100dvh-12rem)]'} fit:flex fit:flex-col ${className}`.trim();
  // Without an AdminListPanel to scroll, the content column scrolls itself.
  const body = fill
    ? 'fit:h-full fit:flex fit:flex-col'
    : 'fit:h-full fit:overflow-y-auto fit:overscroll-contain fit:-mx-1 fit:px-1 fit:pb-2';

  return (
    <div onClick={onClick} className={classes} data-layout={fill ? 'fill' : 'fit'} style={chromeHeight ? { '--okjt-chrome-h': chromeHeight } : undefined}>
      {compact ? (
        // The hero's own margin goes: the row has one for both.
        <div className="fit:shrink-0 mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div className={`min-w-0 *:mb-0 ${summary ? 'lg:max-w-2xl' : 'flex-1'}`}>{hero}</div>
          {summary && <div className="shrink-0">{summary}</div>}
        </div>
      ) : (
        <div className="fit:shrink-0">
          {hero}
          {summary && <div className="mb-6">{summary}</div>}
        </div>
      )}

      {tools && <AdminFloatingToolbar variant="bold" {...tools} />}
      {sheet}

      {panel && !panel.desktopOnly && panel.mobile !== false && <SidePanelMobileBar panel={phonePanel} />}

      <div className={`fit:flex-1 fit:min-h-0 ${panel ? 'lg:flex lg:gap-5' : ''}`}>
        <div data-scroll-region={fill ? undefined : true} className={`min-w-0 ${panel ? 'lg:flex-1' : ''} ${body} ${workspace ? 'gap-4 ' : ''}${bodyClassName}`}>
          {workspace ? (
            <>
              {children && <div className="fit:shrink-0 space-y-4">{children}</div>}
              {workspace.card}
            </>
          ) : children}
        </div>
        {panel && <SidePanelAside key={panel.id || panel.title} panel={panel} />}
      </div>
    </div>
  );
}
