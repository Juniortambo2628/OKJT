# @okjt/dashboard

The pages of an OKJTech dashboard, as Naoa builds them: every page has the
same shape — a hero with breadcrumbs, optional summary cards that double as
filters, the page's content with a side panel beside it, and one floating
toolbar for search, filters, views and actions. Lists fit the screen and only
their rows scroll. Saving works one way everywhere (`useAdminAction`):
confirm, pending state, toast, refresh, and hidden for people who may only
view.

Colours and fonts come from `@okjt/ui`'s theme.

## Install

```bash
npm i @okjt/dashboard @okjt/ui
```

Peer dependencies: `react`, `react-dom`, `react-router-dom`,
`@tanstack/react-query`, `framer-motion`, `lucide-react`, `react-hot-toast`.

```css
@import "tailwindcss";
@import "./okjt-theme.css";
@source "../node_modules/@okjt/ui/dist";
@source "../node_modules/@okjt/dashboard/dist";
```

## Set it up

```jsx
import { PermissionsProvider, ConfirmHost, MessageHost } from '@okjt/ui';
import { DashboardProvider, SearchProvider, AdminChromeProvider } from '@okjt/dashboard';

const dashboard = {
  home: { label: 'Dashboard', path: '/dashboard' },  // first breadcrumb on every page
  useDefaultPanel: () => null,                       // side panel for pages without one
  useAfterChange: () => undefined,                   // called after every successful save
};

function Providers({ children }) {
  const permissions = useMyPermissions(); // { role, isOwner, canEdit }
  return (
    <PermissionsProvider value={permissions}>
      <DashboardProvider dashboard={dashboard}>
        <SearchProvider>
          <AdminChromeProvider>
            {children}
            <ConfirmHost />
            <MessageHost />
          </AdminChromeProvider>
        </SearchProvider>
      </DashboardProvider>
    </PermissionsProvider>
  );
}
```

Outside a `PermissionsProvider` everything is allowed; outside a
`DashboardProvider` the defaults above apply.

## A page

```jsx
import { Plus } from 'lucide-react';
import { AdminPageLayout, AdminPageHero, AdminSummaryCards, AdminListPanel, useAdminAction, useFilteredItems, useSearch } from '@okjt/dashboard';

export default function Expenses() {
  const { data: expenses = [] } = useQuery({ queryKey: ['expenses'], queryFn: api.expenses });
  const { searchQuery } = useSearch();
  const shown = useFilteredItems(expenses, searchQuery);
  const remove = useAdminAction((id) => api.deleteExpense(id), {
    confirm: 'Delete this expense?', success: 'Expense deleted', invalidate: [['expenses']],
  });

  return (
    <AdminPageLayout
      fill
      hero={<AdminPageHero title="Expenses" breadcrumb="Expenses" />}
      summary={<AdminSummaryCards cards={[{ label: 'This month', value: total(expenses) }]} />}
      search="Search expenses"
      actions={[{ id: 'add', label: 'Add expense', icon: Plus, onClick: openForm }]}
    >
      <AdminListPanel>{shown.map((e) => <Row key={e.id} expense={e} onDelete={() => remove.run(e.id)} />)}</AdminListPanel>
    </AdminPageLayout>
  );
}
```

## Building blocks

| Export | What it is |
|---|---|
| `AdminPageLayout` | The page: `hero`, `summary`, content, `panel`, and the toolbar's `actions`, `search`, `filters`; `fill` fits the viewport |
| `AdminPageHero` | Title, breadcrumbs, description; a compact copy appears in the header once it scrolls away |
| `AdminSummaryCards`, `StatCard` | Summary numbers; a card can apply a filter. `variant="stats"`: just the figures. A card's `chart`, the set's `period` switch and `countUp` show how a figure moves |
| `MiniChart` | The small line or bars under a figure, on its own |
| `AdminRecordTable`, `useRowSelection` | A compact table that always fits (`dropColumns`: with room for the names); a picked row's actions go on the toolbar |
| `AdminFloatingToolbar`, `AdminToolbarSearch`, `AdminToolbarFilters`, `countActiveFilters` | The toolbar and its parts |
| `SidePanelAside`, `SidePanelMobileBar`, `SidePanelNav` | The side panel: sections, tools, lists; chips and a sheet on phones. In the opposite colours, dark on a light dashboard and light on a dark one; `contrast: false` on a panel (or in `componentDefaults.SidePanel`) makes it a card like the others |
| `AdminListPanel`, `AdminPagination`, `pageWindow`, `AdminBulkActions` | Lists, paging, actions on a selection |
| `AdminSectionCard`, `useSection` | The one-card workspace: a card whose body alone scrolls, and the section in the address (`?section=`). `AdminPageLayout`'s `sections` builds both and the switcher. `tabs` on the card or on a section: one part at a time, chosen in the header |
| `CardTitle` | A card's heading: a glass pill with a short line in the accent, as a `Badge` is. The kit's cards, side panel and notifications have it; use it on a card of your own. `size="sm"`, `end` for a count. `componentDefaults.CardTitle: { variant: 'plain' }` for plain words |
| `CardTabs` | The same switch above a card of your own (a chart card, say) |
| `FormGrid` | Fields side by side, as many as the card has room for (`columns`, up to 3); a text area or `data-wide` takes the whole row |
| `FormSections` | A form in named parts: all shown while they fit their card, otherwise one at a time with the switch in the card's header. Nothing typed is lost, and an error brings its part forward |
| `QuickActionCards` | What someone can start from here: large cards that fill their card, in the opposite colours with the theme's drawing |
| `FileDrop` | Choose, drop or paste files (`accept`, `multiple`, `compact`) |
| `AdminToolbarPicker` | A page's main choice (a team, a day) on the floating toolbar: AdminPageLayout's `picker` |
| `expectFitsViewport` (from `@okjt/dashboard/testing`) | Browser-test check that a fitted page doesn't scroll the document |
| `AdminCard`, `AdminInput`, `AdminTextarea`, `AdminSelect`, `AdminModal` | Cards, fields, dialogs. `<AdminCard contrast>` has the opposite colours, dark on a light page and light on a dark one; also `contrast` on `StatCard` and on one of `AdminSummaryCards`' cards. For the one thing to see first: with several, none stands out |
| `EditableFieldset`, `DeleteButton`, `ToggleButton` | Controls that disable or hide themselves for viewers |
| `EmptyState`, `QueryError` | Nothing to show; something failed to load |
| `UnsavedChangesStatus`, `useUnsavedChangesGuard`, `useUnsavedChanges` | Warn before leaving with unsaved edits |
| `AdminTutorial` | A guided tour; pass `steps` |
| `useAdminAction`, `useBulkAdminAction`, `useCrudHandlers` | One way to save |
| `useFilteredItems`, `useSavedViews` | Search across a list; remembered views |
| `SearchProvider`/`useSearch`, `AdminChromeProvider`/`useAdminChrome`, `AdminHeaderStatus` | The shared search box and the header's slots |
| `DashboardProvider`, `useDashboard` | The settings above |

## Which layout do I use?

- **A list** (registrations, audit log): `fill` and an `AdminListPanel`. Only the rows scroll.
- **Several related things about one subject** (a team's work, ratings, nudges): `sections`. The side panel
  switches what the one card shows, each with a badge for what's waiting; only the card's body scrolls, and
  things you need in every section (a picker, a clock) go in the children, above the card.
- **A section with more than fits** (three charts, a countdown and a budget): give it `tabs` in place of `render`,
  `[{ id, label, content }]`. One part has the card to itself, so nothing is cut off at its edge. A long list scrolls instead.
- **One thing to edit**: an `AdminSectionCard` of your own, with Save in its `footer` so it never scrolls away.

```jsx
<AdminPageLayout
  hero={<AdminPageHero title="Team session" />}
  sectionsTitle="Team 1"
  sections={[
    { id: 'work', label: 'Workspace', icon: LayoutGrid, description: 'Read-only', render: () => <Workspace /> },
    { id: 'ratings', label: 'Ratings', icon: ListChecks, badge: toConfirm || null, footer: <ConfirmAll />, render: () => <Ratings /> },
  ]}
>
  <TeamPicker />
</AdminPageLayout>
```

On laptops (the `fit` variant: 1024px wide and 640px tall) the page fits the window. The variant is a line in
your stylesheet: `@import "@okjt/dashboard/fit.css";`. On phones, short windows
and at high zoom the card flows with the page instead, since a scroll box inside a scrolling page traps the
thumb. The fitted height is the window less the shell (7rem, or 12rem in the bold look): a site whose shell has
more padding passes `chromeHeight="9rem"` (or sets it in `componentDefaults.PageLayout`).

A choice the whole page depends on (which team, which day) goes on the floating toolbar rather than above the
content: `picker={{ label: 'Team', value, options, onChange }}`. It stays in reach while you scroll, stays on
the bar on phones, and leaves the room to the card.

## Working together

With `okjt/laravel-kit`'s collaboration routes on the server, add to the
dashboard settings:

```js
const dashboard = {
  // …
  api,                                   // axios-like, sends the workspace header, resolves to the body
  modules: [{ key: 'expenses', path: '/dashboard/expenses', label: 'Expenses' }],
  roles: [{ value: 'owner', label: 'Owner', description: '…' }, /* editor, viewer */],
  anonymousName: 'Someone',              // changes nobody signed in made
  useDefaultPanel: useActivityPanel,      // who's here and what changed, on pages without a panel
  useAfterChange: () => useCollaboration().refresh,
};
```

and wrap the dashboard in `<CollaborationProvider>` (inside the router). Then
`ShareModal`, `VersionHistoryDrawer`, `ActivityPanel` and
`CollaboratorAvatars` work as in Naoa. `componentDefaults: { VersionHistory: { undo: true } }`
adds "Undo this change" to each edit in the history.

## Signing in

| Export | What it is |
|---|---|
| `AuthProvider`, `useAuth` | Who is signed in: `api`, plus `extend` for what the project adds |
| `GoogleButton` | Sends the browser to the kit's Google route |
| `loginWithPasskey`, `registerPasskey`, `passkeysSupported` | Passkeys against the kit's `PasskeyController`; `{ base }` if the routes aren't under `/api` |
| `NotificationsBell`, `NotificationsPanel` | The header's bell and what opens under it: notifications by day, in the opposite colours of the dashboard. `markOnePath` lets one be marked read; `renderButton` or `renderPanel` draws either part yourself |
| `AuthLayout`, `AuthField`, `AuthSubmit`, `AuthError` | The sign-in pages' frame (`brand`, `backLabel`, and a desktop panel `aside`) and its fields |
| `SignInPage` | Email and password, a passkey, `google`; then verifying the email or a two-step code. `onSignedIn(result)` decides where to go (return a message to show instead) |
| `GoogleCallbackPage`, `VerifyEmailPage`, `AcceptInvitePage` | Where Google sign-in, the verification email and invitation links land |
| `AccountMenu` | The header's avatar menu: who you are, the project's own entries (`extra`), account pages (`links`), log out |

Each page takes `layout`: the project's own `AuthLayout` with its logo and panel.
`SignInPage` needs `react-hook-form`.

## The shell

`DashboardShell` (with `DashboardSidebar` and `DashboardHeader`) is the frame
around every page, set up through `shell` in the dashboard settings.

**A glass frame** (`shell.frame: 'glass'`, `'solid'` by default): the sidebar
and header are glass cards like the page's, in its colours, the sidebar with
the theme's drawing. `logo.darkSrc` is the logo for dark mode.
**Folded groups** (`shell.navGroups: 'collapse'`, `'open'` by default): each
titled group is one line, one open at a time, the current page's by itself. A
group may have an `icon`. `revealSidebarItem(id)` opens the one with that link.

**A tab bar on phones** (`shell.tabBar`, off by default): a floating bar at
the bottom below `lg`, its tabs picked from the sidebar by path so the two
can't drift apart, plus a Menu tab that opens the sidebar.

```js
shell: {
  nav,
  tabBar: { tabs: ['/app', { path: '/app/plan', primary: true, label: 'Plan' }, '/app/inbox'] },
}
```

`menu: false` drops the Menu tab, `label` names the bar for screen readers
("Tabs"), `className` replaces its look. With the bar on, the floating
toolbar sits above it and the page ends clear of it.

**A search in the header** (`shell.search`, off by default): `true` finds the
dashboard's pages; `{ find(query, { signal }) }` adds the project's records, a
promise of `[{ to, title, text?, group?, icon?, image? }]` from its server,
which must give only what that person may see. Ctrl or ⌘ K opens it, also on a page with a toolbar search, which keeps "/".
`DashboardSearch` lists the other settings. `shell.accountLinks` (the account
menu's pages, only those this person may open) are found too.

**A skeleton while a page loads** (`shell.pageSkeleton`, off by default): the
page gets its own Suspense boundary inside the shell, so a lazy route that is
still loading shows a placeholder shaped like it (a dashboard, cards, a table,
or a form beside a preview, chosen from the path) after 220 ms, and the
sidebar and header stay. `true` uses the kit's patterns; or pass
`{ patterns: [[/\/guests(\/|$)/, 'table'], ...DEFAULT_SKELETON_PATTERNS],
fallback, grace }`. `PageSkeleton` and `skeletonVariantFor` are exported too.

