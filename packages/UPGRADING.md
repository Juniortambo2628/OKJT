# Upgrading

## 0.75 → 0.75.1 (site 0.20.6, create-okjt-app 0.1.70)

`npm i @okjt/site@^0.20.6`. Nothing to change in a project. Only studio pages (`@okjt/site/studio`) on a phone
(under 640 px) look different; wider screens are as they were. Reported by Kevin on 31 December 2026, from
okjtech.co.ke and tfe.okjtech.co.ke.

- **`CardDeck` and `CardRail` cards are as wide as the page's other cards** (12 px each side; they were 84% of the
  screen), and stand between the top bar and the dots. Before, the bar covered the card's top line and the dots sat
  on its foot. A project with a bar of its own taller than 72 px should check this.
- **A card's screenshot (`frame`) keeps its own shape**, whole from side to side. It was stretched to the room left
  and cut at both sides. It also reaches wider than the words, 8 px from the card's edge (it was 24). When the words need the room, only its foot is cut.
- `StackCards` with a `frame`: the title is the size of the other cards', which leaves more room for the screenshot.
- New in the shared styles: `SCENE_CARD`, `CARD_SCREEN` and `CARD_TITLE_STACK`.

## 0.74 → 0.75 (dashboard 0.47.0, laravel-kit, create-okjt-app 0.1.69)

`npm i @okjt/dashboard@^0.47.0` and `composer require okjt/laravel-kit:^0.75`. ui and site are unchanged, there is
no migration, and nothing looks different until a project turns this on.

- **"Undo this change" in the version history**, beside "Restore this version", on each edit:
  `componentDefaults: { VersionHistory: { undo: true } }` in the dashboard settings, or `undo` on
  `VersionHistoryDrawer`. Only the fields that edit changed go back; later edits to the record's other fields stay.
  It asks first, and is recorded in the history. Needs laravel-kit 0.75 on the server: an older one doesn't send
  `undoable`, so the button doesn't show.
- **On the server:** `POST /revisions/{id}/restore` takes `undo`, `Revision` has `isUndoable()` and `undo()`, and
  the history list sends `undoable`. The route's own rules decide who may, as for restoring.

## 0.73 → 0.74 (dashboard 0.46.0, create-okjt-app 0.1.68)

`npm i @okjt/dashboard@^0.46.0`. ui, site and laravel-kit are unchanged. Both options are off by default; Kevin asked
for them in every product on 31 December 2026, so turn both on.

- **`shell.frame: 'glass'`**: the sidebar is a glass card with the theme's drawing at its foot, in the page's own
  colours, and on wide screens the header is a card to match. Take away `sidebarBackground`, `sidebarScrollbar`,
  `sidebarClass`, `badgeClass` and the `nav…Class` settings: it brings its own, and yours would win. The sidebar is now
  light on a light dashboard, so give the logo both ways: `logo: { src, darkSrc }`. A `headerClass` of your own needs an
  `lg:mx-*` that matches the padding in `mainClass`.
- **`shell.navGroups: 'collapse'`**: each titled group is one line that opens, one at a time; the current page's group
  opens by itself. Give each group an `icon` (without one it takes its first page's). A group of one page stays a link.
  What is new in a closed group is counted on its line. On the folded sidebar a group is one icon with a menu.
- The tour opens the group its step points into. A tour of your own calls `revealSidebarItem(id)` first.
- The phone's menu opens over the floating toolbar, which used to cover its last links. This one is for everyone.

## 0.72 → 0.73 (dashboard 0.45.0, create-okjt-app 0.1.67)

`npm i @okjt/dashboard@^0.45.0`. ui, site and laravel-kit are unchanged, and nothing looks different until a page
uses these. Coming from 0.71, read 0.72 below too: that one changes how cards look. All three were asked for by
Kevin on 31 December 2026.

- **Forms that fit their card.** `FormGrid` puts fields side by side, as many as the card has room for (`columns`, up
  to 3; a text area or `data-wide` takes the whole row). `FormSections` is a form in named parts:
  `<FormSections errors={errors} sections={[{ id, label, fields, content }]} />`. All parts show while they fit;
  when they don't, one at a time, with the switch in the card's header. What was typed in another part is kept and
  sent, and a field that stops the form being sent brings its part forward (`fields` are its names in the server's
  errors). `next={false}` where the parts have no order; `tabs="always"` or `"never"` to decide yourself.
  **Move every form that makes its card scroll onto these**, one screen at a time.
- **`QuickActionCards`**: what someone can start from here, as large cards that fill their card, in the opposite
  colours with the theme's drawing: `actions={[{ label, description, icon, href | onClick }]}`. **Delete** a project's
  own quick-action boxes and their CSS (Najenga). To keep the card's own colours:
  `componentDefaults: { QuickActionCards: { contrast: false } }`.
- **`FileDrop`**: choose, drop or paste files, with `accept` checked for dropped ones too, which a browser doesn't do.
  `compact` for a row above a list.
- An Inertia project already maps `react-router-dom`'s `Link` to its own for the kit; `QuickActionCards` uses it too.

## 0.71 → 0.72 (dashboard 0.44.0, create-okjt-app 0.1.66)

`npm i @okjt/dashboard@^0.44.0`. ui, site and laravel-kit are unchanged.
**This changes how a dashboard looks**, asked for by Kevin on 31 December 2026.

| On by default now | To keep the old look |
|---|---|
| A card's heading is a glass pill with a short line in the accent, on `AdminSectionCard`, the side panel and the kit's own admin screens. It is in Title Case, and takes the place of a side panel's icon (the folded panel keeps it) | `componentDefaults: { CardTitle: { variant: 'plain' } }` |
| The notifications under the bell are in the opposite colours, by day, with a button to mark one read | `componentDefaults: { NotificationsPanel: { contrast: false } }` for the colours |
| No line between the header and the body of a card or side panel | None: it is gone everywhere |

- **Give a card of your own the same heading**: `<CardTitle>Budget</CardTitle>` (`as`, `size="sm"`, `end` for a count),
  and take away the line under it.
- **Delete a project's own notifications panel** (`renderPanel`, in Najenga and TenaFi). `map` says how each one
  reads: `{ id, title, message, link, icon, avatar, read_at, created_at, time }`. `created_at` sorts them by day;
  without it they are one list. `renderButton` alone now comes with the kit's panel.
- A notification without a `link` opens its whole message in the panel, where it only closed it before.
- Tests that look for "Mark all read" find "Mark All Read"; headings are in Title Case. Visual tests that hold a
  picture of a card, side panel or the bell need new pictures.

## 0.70 → 0.71 (dashboard 0.43.0, create-okjt-app 0.1.65)

`npm i @okjt/dashboard@^0.43.0`. ui, site and laravel-kit are unchanged, and nothing looks different until a page uses this.

- **Tabs on a card with more than fits.** `tabs` on `AdminSectionCard`, or on one of a page's `sections` in place of
  `render`: `[{ id, label, content | render(), hidden? }]`. One part shows at a time, chosen in the card's header
  (labels in Title Case); a section keeps its tab when you come back to it. One part alone has no switch.
  `tab` and `onTabChange` are for a page that keeps the choice itself.
- **`CardTabs`** puts the same switch above a card of your own, such as a chart card. A part gets the height that is
  left, and brings its own padding.
- **Delete** a project's own version: `tabbed` in Naoa's `components/admin/Page.jsx` (pass `tabs` on to
  `AdminSectionCard` and to `sections`), the switch in Najenga's `Pages/Dashboard.jsx`, and TenaFi's `CardTabs`
  and its bar's CSS (its rules for a chart that fills the card go on `[data-card-tab] > .chart-card`).
- **New projects** start on this kit. `create-okjt-app` 0.1.64 was published before 0.70, so it started them on 0.67.

## 0.69 → 0.70 (ui 0.26.0, site 0.20.5, dashboard 0.42.0)

`npm i @okjt/ui@^0.26.0 @okjt/site@^0.20.5 @okjt/dashboard@^0.42.0`, together, so there is one copy of ui,
then `npx okjt-theme`, which writes the drawings. site only takes the new ui; laravel-kit is unchanged.
**This changes how a dashboard looks**, asked for by Kevin on 30 December 2026.

| On by default now | To keep the old look |
|---|---|
| The side panel is in the opposite colours, folded away too: dark on a light dashboard, light on a dark one | `contrast: false` on a `panel`, or once for all in `componentDefaults.SidePanel` |
| A drawing in the accent on side panels (at the foot) and dialogs (beside the title) | `theme.drawings: false` |

- **Delete** a project's own version: `panel-look.css` and `useContrastPanel` in Najenga, Naoa and TenaFi. Keep
  their rules that give `.okjt-contrast` the colours the project changes in its own CSS (greys, status tints).
- **Check what a panel holds** in both modes: write it with the theme's names (`text-ink`, `bg-contrast/5`), not
  `text-white`. A project with one mode has its quiet words made from its colours: if `text-tone-400` is hard to
  read, set it after the theme, `.okjt-contrast { --color-tone-400: …; }`.
- The drawing is quieter behind a panel that is one long list (`content` without `items`). Its colour is
  `--okjt-drawing`, and it isn't printed. On phones the panel's row and sheet are as they were.
- Visual tests that hold a picture of a side panel or a dialog need new pictures.

## 0.68 → 0.69 (ui 0.25.0, site 0.20.4, dashboard 0.41.0)

`npm i @okjt/ui@^0.25.0 @okjt/site@^0.20.4 @okjt/dashboard@^0.41.0`, together, so there is one copy of ui,
then `npx okjt-theme`, which writes the cards' look. site only takes the new ui; laravel-kit is unchanged.
**This changes how a project looks**, asked for by Kevin on 30 December 2026: the looks from 0.58 to 0.65 are
on unless a project turns them off.

| On by default now | To keep the old look |
|---|---|
| Soft cards: a faint shadow in the theme's colours; in dark mode a slightly lighter card with a thin edge | `theme.cards: 'flat'` |
| `SegmentedControl` slides: one shared track, its fill glides to the next choice | `sliding={false}` |
| Summary cards count to a new figure (when `value` is a number) | `countUp={false}`, or once for all in `componentDefaults.SummaryCards` |
| `ArtCard`'s drawing drifts under a pointer | `drift={false}` |

- **Delete** `cards: 'soft'`, `sliding`, `countUp` and `drift` where a project set them, and any rule of its own
  that gave `.okjt-panel` its shadow back on the glass: `glass.css` keeps the soft shadow now, and the ring of a
  chosen summary card, which it used to take away.
- A `SegmentedControl` whose `className` has `flex-wrap` stays separate buttons, since one track can't hold two
  rows. A `gap-*` meant for separate buttons can go.
- **Charts need a page's own numbers**, so they can't come by themselves: give a card
  `chart={{ values, labels, kind }}`, and one card on the page `contrast`. The same goes for `Meter` (a budget),
  and `seed` on a photo card that may have no photo.
- Visual tests that hold a picture of cards or choices need new pictures.

## 0.67 → 0.68 (laravel-kit only)

`composer require okjt/laravel-kit:^0.68`. The npm packages are unchanged, and so is every page.

- **Browser error reports lose more on the way in.** `ClientErrorController` already kept a page's path only.
  Now web addresses *inside* an error's words and stack lose their query string as well ("Failed to load img:
  …?signature=…"), and email addresses become `[email]`. Nothing to do.
- **A project's own `jobs` table is backed up.** The kit left `jobs` out of every backup, as the queue's. It
  now leaves out the queue's tables by the names in `config/queue.php`, so Mkreativity, whose `jobs` are its
  workspaces and whose queue is `queue_jobs`, keeps them. The health page's "Background jobs" check reads the
  same name. A project that lists `skipped_tables` itself still has its list used.
- **`okjt.backups.file_mode`** (`0600`): only the account the app runs as may read a backup file. `null`, as before.
- **`okjt.health.backup_hours`** (26 for a nightly backup): a "Backups" check on the health page. It fails when
  the newest `backups:create --label=scheduled` is older than that. `null`, no such check.

## 0.66 → 0.67 (ui 0.24.0, site 0.20.3, dashboard 0.40.0)

`npm i @okjt/ui@^0.24.0 @okjt/site@^0.20.3 @okjt/dashboard@^0.40.0`, together, so there is one copy of ui,
then `npx okjt-theme`, which writes the new colours. site only takes the new ui; laravel-kit is unchanged.
Nothing changes on screen until a project uses this.

- **`contrast`** gives a card the opposite colours: dark on a light page, light on a dark one. On `AdminCard`,
  `StatCard`, and a card of `AdminSummaryCards` (plain and bold):
  `<AdminSummaryCards cards={[{ label: 'Overdue', value: 3, contrast: true }, …]} />`. Charts, trends, badges
  and buttons inside follow. Use it for the one thing to see first; with several, none stands out.
- The colours are the project's own from its other mode. A theme with one mode gets them made from its
  colours, lightened or darkened until they read. To change one, after the theme:
  `.okjt-contrast { --color-surface: …; }`.
- The class `okjt-contrast` does the same for an element of the project's own with the kit's colour classes.
  Not inside a dialog, which is always light.

## 0.65 → 0.66 (dashboard 0.39.0)

`npm i @okjt/dashboard@^0.39.0`. ui, site and laravel-kit are unchanged. **This changes how every summary
card looks**, asked for by Kevin on 30 December 2026: the icon took up room the figure needed.

- **`AdminSummaryCards` (plain and bold) and `StatCard` have no icon.** The label and trend share the top
  line, then the figure, the hint and the chart. A long amount wraps on a phone in place of being cut off.
- **Nothing to do.** `icon` and `color` on a card are ignored, so they can be deleted from the page.
- `trend`, `trendLabel` and `goodWhen` now also work on plain cards and `StatCard`. A plain card that was
  already given a `trend` starts to show it.
- Visual tests that hold a picture of these cards need new pictures.

## 0.65 → 0.65.1 (ui 0.23.1, site 0.20.2, dashboard 0.38.4)

`npm i @okjt/ui@^0.23.1 @okjt/site@^0.20.2 @okjt/dashboard@^0.38.4`, together, so there is one copy of ui,
then `npx okjt-theme`. site only takes the new ui; laravel-kit is unchanged. Three fixes, no options:

- **Shadows in dark mode** are black, in place of a pale glow in the ink's colour. This is every kit shadow
  that uses `--okjt-shadow`: photo cards, frames, the pricing card, the toolbar. A project's own
  `--okjt-shadow` on `:root` still wins, and can now go if it only set black for dark colours.
- **`StatCard`** is the theme's `surface`, not always white.
- **A good trend** on a bold summary card is the theme's `positive` mixed with its ink, not a fixed pale green.

## 0.64 → 0.65 (ui 0.23.0, site 0.20.1, dashboard 0.38.3)

`npm i @okjt/ui@^0.23.0 @okjt/site@^0.20.1 @okjt/dashboard@^0.38.3`, together, so there is one copy of
ui. site and dashboard only take the new ui; laravel-kit is unchanged. Nothing changes on screen until a
project uses this.

- **`drift`** on `ArtCard` (`@okjt/ui`): the drawing moves slowly under a pointer. Still on phones and for
  people who ask for less motion.

## 0.63 → 0.64 (site 0.20.0)

`npm i @okjt/site@^0.20.0`. Nothing else changes, and nothing on screen until a project uses these.

- **`side`** on `ImageCard`: `'left'` or `'right'` keeps the words to one side, on a shade from that side, so
  they stay clear of what the photo shows on the other. Phones keep the words at the bottom.
- **`shade`**: `'soft'`, `'medium'` (as today) or `'strong'`, for long text or a bright photo.

## 0.62 → 0.63 (ui 0.22.0, site 0.19.0, dashboard 0.38.2)

`npm i @okjt/ui@^0.22.0 @okjt/site@^0.19.0 @okjt/dashboard@^0.38.2`, together, so there is one copy of
ui. dashboard only takes the new ui; laravel-kit is unchanged. Nothing changes on screen until a project
passes a seed.

- **`seed`** on `ImageCard` and `Photo` (`@okjt/site`): `<ImageCard image={event.photo} seed={event.id} … />`.
  With no photo, or one that won't load, the card shows a pattern drawn from the record's id, the same each
  time, in place of the plain gradient.
- **`art="record"`** with `seed` on `ArtCard`, and `kind="record"` on `Artwork` (`@okjt/ui`).
- `Artwork`'s colours can be set around it with `--okjt-art-1`, `-2` and `-3`.

## 0.61 → 0.62 (ui 0.21.0, site 0.18.5, dashboard 0.38.1)

`npm i @okjt/ui@^0.21.0 @okjt/site@^0.18.5 @okjt/dashboard@^0.38.1`, together, so there is one copy of
ui. site and dashboard only take the new ui; laravel-kit is unchanged. Nothing changes on screen until a
project uses these.

- **`ArtCard`** (`@okjt/ui`): a card with a drawing beside its words. `<ArtCard as={Link} to="/plan"
  eyebrow="Plan" title="Studio Plan" text="Renews 14 January" />`. `art` is `'ribbon'` (default) or
  `'contours'`. With `as`, `href` or `onClick` the whole card is the link or button.
- **`Artwork`**: the drawing alone, filling its positioned parent.

## 0.60 → 0.61 (ui 0.20.0, dashboard 0.38.0, site 0.18.4)

`npm i @okjt/ui@^0.20.0 @okjt/site@^0.18.4 @okjt/dashboard@^0.38.0`, together, so there is one copy of
ui. site only takes the new ui; laravel-kit is unchanged. Nothing changes on screen until a project asks.

- **`theme.cards: 'soft'`** (`okjt.config.js`, then `npx okjt-theme`): the dashboard's cards lift off the page.
  Light colours get a soft shadow in the theme's own ink and accent; dark ones a slightly lighter card with a
  thin line. Cards inside cards, dialogs and `glass.css` stay as they are. The class `okjt-panel` gives a
  project's own card the same look.
- The kit's cards now carry the class `okjt-panel`, which has no style without the option. A project that
  keeps snapshots of the kit's markup will see it there: update those.

## 0.59 → 0.60 (ui 0.19.0, site 0.18.3, dashboard 0.37.1)

`npm i @okjt/ui@^0.19.0 @okjt/site@^0.18.3 @okjt/dashboard@^0.37.1`, together, so there is one copy of
ui. site and dashboard only take the new ui; laravel-kit is unchanged. Nothing changes on screen until a
project uses this.

- **`Meter`** (`@okjt/ui`): how much of something is used and what makes it up, as one bar in parts or a
  `variant="ring"`. `<Meter label="Budget" total={500000} rest="Left" format={formatMoney}
  parts={[{ label: 'Paid', value }, { label: 'Due', value }]} />`. Without `total` the parts are the whole.
  A part takes `Badge`'s tones (`ok`, `wait`, `risk`, `info`, `neutral`). The list beside it names every
  part, so nothing rests on colour; parts past the total fill it, and the ring says "112%".

## 0.58 → 0.59 (dashboard 0.37.0)

`npm i @okjt/dashboard@^0.37.0`, with ui 0.18.0 from 0.58. site and laravel-kit are unchanged. Nothing
changes on screen until a project uses one of these, all on `AdminSummaryCards` (plain and bold):

- **`chart` on a card**: `{ values, kind: 'line' | 'bars', labels }`, a small chart under the figure, in place
  of the card's icon: the label and `trend` share the top line. Oldest first; a missing month is `null`. It reads itself out in words for screen readers. `MiniChart` is the same
  chart on its own.
- **`period`**: `{ value, options: [{ value, label }], onChange }`, a switch over the cards for the time they
  cover. The page gives the cards the new figures.
- **`countUp`**: a figure counts to its new value in 0.6 seconds. Give it as a number with
  `format: formatMoney` in place of a written string; screen readers get the new number at once, and people
  who ask for less motion see it change at once.
- **`trendLabel`** (bold, and any card with a chart) replaces "vs. last month", and **`goodWhen: 'down'`** gives a fall the good colour,
  for expenses or complaints.

## 0.57 → 0.58 (ui 0.18.0, site 0.18.2, dashboard 0.36.2)

`npm i @okjt/ui@^0.18.0 @okjt/site@^0.18.2 @okjt/dashboard@^0.36.2`, together, so there is one copy of
ui. site and dashboard only take the new ui; laravel-kit is unchanged. Nothing changes on screen until
a project uses this.

- **`SegmentedControl sliding`**: the options share one outlined track, and the chosen one's fill glides to
  the next choice in 0.4 seconds in place of jumping. It follows `theme.controls` (rounded or pill), works
  with `size`, `fullWidth` and icon-only options, and moves at once for people who ask for less motion.
  `<SegmentedControl sliding options={…} value={…} onChange={…} />`. No new dependency.

## 0.57 → 0.57.1 (ui 0.17.1, site 0.18.1, dashboard 0.36.1)

`npm i @okjt/ui@^0.17.1 @okjt/site@^0.18.1 @okjt/dashboard@^0.36.1`, together. laravel-kit is
unchanged. Fixes to the two-sided dialogs; nothing moves on screen.

- **`TwoPaneDialog` and `DetailDialog` no longer look like a second page to a screen reader.** Their top
  and bottom were `<header>` and `<footer>`, which on the body are the page's own banner and footer (axe:
  `landmark-no-duplicate-banner`). They're now plain elements. A project that corrected this itself takes
  its correction out; one that styles or tests `header` or `footer` inside these dialogs uses the classes.
- **Tab stays inside `TwoPaneDialog`**, as it does in `Modal`. `keepTabInside(panel)` in `@okjt/ui` does the
  same for a dialog you draw yourself.
- **`wrong` on a section** (`true`, or the words) marks one with something to fix: a warning icon and
  "Something to fix", **on phones too**, where a section's `hint` never shows. `TwoPaneForm` uses it. Move a
  project's own `hint: wrong ? 'Something to fix' : hint` to it.

## 0.56 → 0.57 (site 0.18.0)

`npm i @okjt/site@^0.18.0`. ui, dashboard and laravel-kit are unchanged, and nothing changes on
screen until a project uses one of these.

- **Several large menus in the top bar.** Any item of `site.nav` may have a `mega`, each with its own
  `id`; one is open at a time. Before, a second one was ignored. `within: ['/how-we-work', '/kit']` on
  an item lists the other pages its menu holds, so the item shows as the current one on them too.
- **Two buttons on a studio card.** `more` on `HugeCard` (and the `cards` and `items` of `StackCards`,
  `CardDeck`, `CardRail` and `TallPairs`) also takes a list, side by side: a quick look and the page itself.
  `more: [{ label: 'A quick look', about, onClick }, { label: 'View project', about, to }]`.

## 0.55 → 0.56 (ui 0.17.0, site 0.17.0, dashboard 0.36.0)

`npm i @okjt/ui@^0.17.0 @okjt/site@^0.17.0 @okjt/dashboard@^0.36.0`, together. laravel-kit is
unchanged. **Every dialog changes on screen**, in every project (Kevin, 29 December 2026): they all
look like Mkreativity's search window.

- White with dark words **on dark pages too**, icons and numbers on small tiles, the chosen part on a
  pale fill. Long ones keep their two sides.
- No lines inside: none between the header, the body, the footer and the columns, nor in the search
  window. `DIALOG.header`, `.body`, `.footer` and `.parts` have no borders; `DIALOG.icon` is new.
- **Run `okjt-theme` again** and commit the file if the project keeps it. It writes `.okjt-dialog` its
  light colours wherever the page is dark: the theme's own light ones, or, for a theme that is only
  dark, a warm set with the project's accent darkened until it reads. Change any of them with
  `theme.dialog.colors` (a dark theme with a gold accent sets the gold it wants on white).
  `okjt-theme --check-contrast` checks them.
- **What a project writes inside a dialog must read on white.** Look for `text-white`, `bg-white/5`,
  `border-white/10`, `bg-black/30` and the project's own dark-mode variables (`--color-red-50`,
  `--color-white`, `--color-stone-…`): use the tokens (`text-ink`, `bg-contrast/5`, `border-line`,
  `bg-paper`), or set the variables back on `.okjt-dialog`, after the theme.
- A dialog you draw yourself needs the class `okjt-dialog` (`DIALOG.card` and `DIALOG.screen` have it).
- `.okjt-page-colors` inside a dialog keeps the page's own colours: `PhoneFrame` has it, so a phone in
  a dialog still shows the app as it is.

## 0.54 → 0.55 (ui 0.16.1)

`npm i @okjt/ui@^0.16.1`. dashboard, site and laravel-kit are unchanged, and nothing changes on
screen until a project uses one of these. A patch number, so dashboard's and site's `^0.16.0` take
it as they are and there is only ever one copy of ui.

- **Dates, times and money read one way**: `formatDay` ("5 Jan 2027"), `formatTime` ("14:05"),
  `formatDayTime` ("5 Jan 2027, 14:05") and `formatMoney` ("KES 15,000"), from `@okjt/ui` or
  `@okjt/ui/helpers`. Options: `month: 'long'`, `weekday`, `year: false`, `none: '—'` (where there
  is no date), `locale`, `timeZone`; `currency`, `decimals`. Use them in place of
  `toLocaleDateString()`, which reads 1/5/2027 on a computer set to American English.
  A project's own versions can go: Mkreativity's `format.js` (`day`, `time`, `dayTime`, `kes`),
  Najenga's `Utils/formatDate.js`, TenaFi's `lib/dates.js`. `formatDateTime` stays as it was, in
  American English, for TFE.
- **`okjt-seo`** writes `dist/seo.json` for the server's link previews:
  `"build": "vite build && okjt-seo"`, in place of the project's own `scripts/write-seo.mjs`.

## 0.53 → 0.54 (dashboard 0.35.0, site 0.16.0, laravel-kit)

`npm i @okjt/dashboard@^0.35.0 @okjt/site@^0.16.0` and `composer require okjt/laravel-kit:^0.54`.
ui is unchanged. **Nothing changes on screen until you use it.** What TFE worked around in its own
code while moving onto the kit:

Dashboard:

- **`badge` on an item of `shell.nav`**: a count of the project's own (unread messages), in the
  sidebar and on the phone tab bar. It needs no collaboration API, and takes the place of its count.
- **`shell.currentDot: false`** leaves the dot off the sidebar's current item, for a project where
  a dot means "new".
- **`panel.contentButton: { label, icon }`** (`AdminPageLayout`): below 1024px, a panel with both
  items and `content` puts the content behind a button on the toolbar. Without it a picked item
  opens the content in a sheet over the page, as before.
- **`AdminRecordTable dropColumns`**: on a card too narrow for them, the last columns are left to
  "More", so the row's name keeps at least 14rem. Give the columns a `width` in rem.
- **`@import "@okjt/dashboard/fit.css"`** defines the `fit` variant the kit's pages need to fit the
  window. It replaces a project's own `@custom-variant fit` line; without either, no page fits.
- **`SignInPage passkey`** also takes a function, for a project's own button:
  `passkey={(values) => <PasskeyButton values={values} />}`, where `values()` gives
  `{ email, remember }` as typed so far.
- **`AuthSelect`** and **`AuthCheck`**: a list and a tick box beside `AuthField`.
- The `admin-theme` class is on the page before its first paint, so a dashboard in other colours
  than the site no longer flashes the site's. Nothing to do.

Site:

- **`site.HeaderStart`** and **`site.HeaderEnd`**: the project's own pieces after the logo and at
  the bar's end, each drawn once. (`themeToggle` is drawn twice, once for each width.)
- **`openSiteMenu()`**, **`closeSiteMenu()`** and **`toggleSiteMenu()`** work the top bar's phone
  menu from elsewhere, such as a tab bar.
- **`length`** on `FlyThrough`, `ExpandCard` and `CardRail`: how much scrolling the scene takes
  (`length="190vh"`). With reduced motion they are flat, as before.
- **`StudioHero scrim`** darkens the picture under the words, for a picture nobody chose for the
  place (a photo by day, a partner's logo).

Server:

- **`php artisan okjt:check-removed-assets <the live release's public directory>`**, run by a deploy
  before the new release goes live: it fails when a file that went away from `public/assets`
  (`--dir` for another directory) is still used by anything saved in the database. It names the
  column and the file, never the value.

## 0.52 → 0.53 (laravel-kit only; the npm packages are unchanged)

`composer require okjt/laravel-kit:^0.53`. **It installs on Laravel 13 as well as 12.** Nothing
else changes, and a project on Laravel 12 has nothing to do. Laravel 12 stops getting security
fixes on 24 February 2027. When a project moves (Laravel's own upgrade guide has the rest):

- Set `'serializable_classes' => false` in its `config/cache.php`, as new Laravel 13 projects
  have, only once nothing it caches is an object: a cached Collection then comes back broken.
  The kit itself caches only lists, text and numbers.
- A route that leaves out `ValidateCsrfToken` must name `PreventRequestForgery` instead, or the
  check is no longer left out.

## 0.51 → 0.52 (laravel-kit only; the npm packages are unchanged)

`composer require okjt/laravel-kit:^0.52`. **Update every project that uses the media library.**

- **`MediaLibrary::store()` names a file by what it is**, not by the name it was sent with, and
  records the type it found. A file that is not one of the accepted images or videos is refused
  with a validation error, also when a project calls `store()` without `imageRules()` /
  `mediaRules()`. Ordinary uploads are stored as before (a `.jpeg` now becomes `.jpg`).
- Look through what is stored already. In the project's `backend/`, this should list nothing:
  `find storage/app/public -type f \( -iname '*.html' -o -iname '*.htm' -o -iname '*.svg' -o -iname '*.xml' -o -iname '*.xhtml' \)`

## 0.50 → 0.51 (dashboard 0.34.0)

`npm i @okjt/dashboard@^0.34.0`. ui and site are unchanged. From the signed-in audit of
Mkreativity, Naoa, Najenga and TenaFi.

- **A toolbar action without an `icon` keeps its words on phones.** The bar shows icons only
  there, so it was a blank button. Give an action an icon and it is as before.
- The initials on a collaborator's colour can be read: six of the seven colours are a little
  darker (white on them was as low as 3.3 to 1).
- The tour's first step says "Quick Tour" in place of "New Feature".
- For screen readers, the same on screen: a sign-in page's form is its `main` part (don't put
  `AuthLayout` inside a `<main>` of your own), and the floating toolbar is a named region
  ("Page tools"; in the bold look "Tools for this page", around the same `toolbar`).

## 0.49 → 0.50 (laravel-kit only; the npm packages are unchanged)

`composer require okjt/laravel-kit:^0.50`. Nothing changes until you use it.

- **`Okjt\Kit\Site\PageTags`**: link previews. WhatsApp, Facebook and LinkedIn don't run a
  page's JavaScript, so the tags `@okjt/site` sets in the browser never reach them, and
  every page shared looked the same, with no picture. To use it:
  1. Have the app's build write its `seo` settings to `dist/seo.json` (`"build": "vite build
     && node scripts/write-seo.mjs"`): `origin`, `siteName`, `locale`, `defaultTitle`,
     `defaultDescription`, `pages` (with any that `resolve` makes listed out), plus two the
     server reads: `image: { src, width, height, alt }`, the picture for every page that has
     no `image` of its own (1200 by 630, JPG, under 300 KB: WhatsApp skips bigger ones), and
     `private: { '/j/': { title, description } }`, general words for links that aren't for
     everyone.
  2. Where Laravel sends the app, `PageTags::apply(file_get_contents($index), $request->path())`.
  3. `Route::get('/sitemap.xml', [PageTags::class, 'sitemap'])` before the app's own route,
     and a `Sitemap:` line in `robots.txt`.

  Any page not in `pages` is kept out of search results, and its address is left out of the
  tags, since a private link is a key. **Never put a name, a fee or anything else from inside
  a private page in `private`.**

## 0.48 → 0.49 (ui 0.16.0, site 0.15.0, dashboard 0.33.0)

`npm i @okjt/ui@^0.16.0 @okjt/site@^0.15.0 @okjt/dashboard@^0.33.0`, together: all
three must share one copy of ui. Found by running an accessibility check (axe, WCAG A
and AA) on every project's pages.

**These look a little different, because they couldn't be read:**

- `Journey`'s, `FeatureGroup`'s and the legal pages' numbers are in `accent`, not the
  paler `accentSoft`. Links in a legal page are underlined.
- **`accentOnFill`**, a new optional colour: the accent on a filled card or control (a
  tip's title, the chosen chapter's number, the highlighted plan). It is `accentSoft`, as
  before, until you set it. **Set it in `theme.dark.colors` if that mode's `fill` is light**
  (Najenga and Naoa), usually to the light colours' `accentDark`: the pale accent on it was
  1.7 to 1. If you list the light colours for a part that stays light in dark mode (Naoa's
  `.stay-light`), add `--color-accent-on-fill: var(--color-accent-soft)` there too.

**The same on screen, better for screen readers and keyboards:**

- The dashboard's account button, the sign-in pages' logo link and, on a phone, the
  toolbars' buttons (Filters, a page's own actions, the actions on chosen rows) now have
  names that match what they show. The logo link was "Back to the
  home page"; it now starts with the brand's own words, so a test that looks for that
  exact name needs a pattern (`/Back to the home page/`). The account button's name
  ("Account menu for Ann") is now hidden text instead of an `aria-label`: `getByRole`
  finds it as before, `getByLabelText` doesn't.
- A side panel with more than fits can be reached and scrolled with the keyboard.
- The arrow beside a menu with a wide panel is never smaller than 24 pixels to press (it
  was 21 where the page's text is scaled down).

**New projects** (`create-okjt-app` 0.1.48): the home page goes through Laravel, so it
gets the security headers (`DirectoryIndex index.php` in `backend/public/.htaccess`, which
the web server otherwise skips for the built `index.html`); browsers always ask for the
newest `index.html`; and `/login` opened in a browser goes to the sign-in page.
The live projects already send the headers on their home pages.

## 0.47.1 → 0.48 (ui 0.15.0, site 0.14.1, dashboard 0.32.0)

`npm i @okjt/ui@^0.15.0 @okjt/site@^0.14.1 @okjt/dashboard@^0.32.0`, together: all
three must share one copy of ui. Nothing else is needed; each option is off until used.

- **`Modal closeOnBackdrop={false}`**: a click outside no longer closes it, for work a
  stray click must not lose. Escape and the close button still do. Use it in place of a
  dialog of your own that only existed for this (Naoa's `StayOpenDialog`).
- **`MessageHost`** (`@okjt/ui`): react-hot-toast's `<Toaster>` in the top right corner,
  short of it on a phone, where a full-screen dialog has its close button. Use it in
  place of `<Toaster position="top-right" />`; it takes the same props.
- **`shell.accountLinks`**: `[{ path, icon, label, id, keywords? }]`, the account menu's
  pages. Your `shell.AccountMenu` gets them as `links` (the kit's `AccountMenu` draws
  them), and `shell.search` finds them, under "Account". Give only the pages this person
  may open.
- **The sign-in button**, for a project whose accent is light, where its white words
  can't be read. In your CSS: `--okjt-auth-button` (one colour in place of the gradient),
  `--okjt-auth-on-button` (its words) and `--okjt-auth-button-shadow` (the glow under
  it; `transparent` for none). For example
  `--okjt-auth-button: var(--color-accent); --okjt-auth-on-button: var(--color-on-accent);`
- **Fixed, nothing to do:** the search window says "Searching…" under the pages already
  found while your server is still answering; and a project's own focus outline no longer
  draws a second frame round its box, so you can drop a rule that left it out.

## 0.47 → 0.47.1 (ui 0.14.1)

`npm i @okjt/ui@^0.14.1`. **Fixed, nothing to do:** on a phone, a `Modal` that opens
on a later tab scrolls its row of tabs to it, and follows the tab you choose. Before,
the open tab could be cut off at the edge of the screen.

## 0.46.1 → 0.47 (ui 0.14.0, site 0.14.0, dashboard 0.31.0)

`npm i @okjt/ui@^0.14.0 @okjt/site@^0.14.0 @okjt/dashboard@^0.31.0`, together.

**Every dialog now has one look**, Mkreativity's `DetailDialog`: a solid card with
a hairline and wide corners, the title over a line with a round close button, the
buttons under a line at the bottom. It was asked for everywhere, so it isn't behind
an option. `Modal`, `AdminModal`, `ConfirmHost`, `TwoPaneDialog`, `TwoPaneForm`,
`MediaPicker`, a table row's details and `DetailDialog` all draw from it.

- **A dialog you draw yourself**: use the kit's, or `DIALOG` (`@okjt/ui`, or
  `@okjt/ui/dialog` on a public page): `backdrop`, `card`, `corners`, `header`,
  `title`, `description`, `round`, `body`, `footer`, and `screen`, `sides`, `parts`,
  `part(on)` for two sides. Then delete your own styles.
- **`TwoPaneDialog` has back and next buttons** ("2 / 5") at the bottom left. Take
  your own Back and Next out of `footer`. Its parts are a list beside a thin line,
  gold (your accent) beside the open one; a part takes an `icon`, and one part
  alone has no list.
- **`Modal`'s tabs** go down the left on a large screen from `maxWidth="2xl"` up.
- **`AdminModal`'s body scrolls** and its title and close button stay.
- **Fixed for dark looks:** what dims the page no longer uses `black`, which a theme
  that swaps black and white turned into a pale haze, and `glass.css` keeps every
  dialog solid (a row's details were see-through). `--okjt-dialog-backdrop` still
  changes the dimming.
- **Fixed:** Escape in a box opened over a `TwoPaneDialog` closes that box only.

## 0.46 → 0.46.1 (dashboard 0.30.1)

`npm i @okjt/dashboard@^0.30.1`. **Fixed, nothing to do:** with `shell.search` on,
Ctrl or ⌘ K opens the header's search on every page. On a page with a search in its
toolbar, that box took the keys; it keeps "/". Without `shell.search`, nothing changes.

## 0.45 → 0.46 (ui 0.13.0, site 0.13.0, dashboard 0.30.0)

`npm i @okjt/ui@^0.13.0 @okjt/site@^0.13.0 @okjt/dashboard@^0.30.0`, together:
site now uses ui too, and all three must share one copy.

- **A search in the dashboard's header**, off by default: `shell.search: true` finds
  the dashboard's pages; `{ find(query, { signal }) }` adds your own records, a
  promise of `[{ to, title, text?, group?, icon?, image? }]` from your server.
  **The server must give only what that person may see.** Also `all(query)` (a
  page with every result), `recentKey`, `suggestions`, `placeholder`, `help`,
  `buttonClass`, `pages: false`. Ctrl or ⌘ K opens it; "/" stays with the page's
  own search. Use it in place of your own `shell.Search` (which still works).
- A `find` that fails says the search isn't answering, not that nothing was found.
- The window is `SearchPalette` in the new `@okjt/ui/search`, for the header, the
  public top bar (`site.search`, unchanged) or a place of your own. `SiteSearch`
  in `@okjt/site` uses it and keeps its settings.

## 0.44 → 0.45 (site 0.12.0)

`npm i @okjt/site@^0.12.0`. Optional: a search for the whole site in the top bar,
from TenaFi's dashboard search. Without `site.search` the bar is as it was.

- `search: true` searches the pages listed in `site.seo.pages`: their titles,
  descriptions and, new, a page's own `keywords` (other words for it).
- `search: { useItems }` adds your content. `useItems` is a hook that runs only
  while the search is open and gives `[{ to, title, text?, keywords?, group?, icon? }]`,
  or undefined while loading. Also `suggestions` (shown before anyone types),
  `help` (`{ to, label }`, offered when nothing is found), `placeholder`, and
  `pages: false`.
- It opens from the bar's button, with Ctrl or ⌘ and K, or with "/". The matching
  runs in the browser, so give it only what a visitor may read.
- With it on, the bar's links sit closer between 1024 and 1280 px and never wrap.

## 0.43 → 0.44 (site 0.11.0)

`npm i @okjt/site@^0.11.0`. Optional, from okjtech.co.ke:

- `ShowcaseTabs fit`: the card on the right is never taller than the screen, so
  its arrows stay in view. With `keep`, the card is one height for every item on
  a laptop. Give its items a `ShowcaseCard fit`: the picture and the buttons
  stay, and what's between them scrolls.
- `ScrollBody`: that scrolling part on its own, for a card you draw yourself. It
  fades where there is more, and scrolls with the keyboard.

`SHOWCASE` (`@okjt/site/studio`): its least height no longer passes a short
screen's. Nothing else changes without `fit`.

## 0.43.2 → 0.43.3 (dashboard 0.29.4)

`npm i @okjt/dashboard@^0.29.4`. **Fixed, nothing to do:** on a phone, the toolbar's
Filters panel fits the screen; its right edge was cut off.

## 0.43.1 → 0.43.2 (dashboard 0.29.3)

`npm i @okjt/dashboard@^0.29.3`. **Fixed, nothing to do:**

- With `glass.css`, the account menu, the notifications list and the toolbar's
  Filters and More menus are solid (`--okjt-glass-solid`), so the page's words no
  longer show through behind theirs. Anything of yours that is `bg-surface` and
  `absolute`, `fixed` or `role="menu"` turns solid with them.
- On a phone, the notifications list fits the screen; its left edge was cut off.

## 0.43 → 0.43.1 (dashboard 0.29.2)

`npm i @okjt/dashboard@^0.29.2`. **Fixed, nothing to do:** with `glass.css`, the
magnifier in the toolbar's search box was hidden behind the box; it shows again.
Visual tests of a dashboard on glass will want new pictures of the toolbar.

## 0.42 → 0.43 (ui 0.12.3, dashboard 0.29.1)

A dashboard can have a dark (or light) look people switch to, from Naoa.
`npm i @okjt/ui@^0.12.3 @okjt/dashboard@^0.29.1`, then `npx okjt-theme`.

**New, optional, in `theme.dashboard`:**

- `dark: { colors }` (or `light`): the dashboard's colours in the other mode, over
  the site's own in that mode (`dark: true` takes those as they are). It needs
  `theme.dark`. The mode comes from the same choice as the site's
  (`ThemeToggle`, `data-theme` on `<html>`), and `okjt-theme --check-contrast`
  checks it. Without it, a dashboard keeps one look in both modes, as before.
- `controls: 'pill'`: the two button designs on the dashboard only, for a project
  whose public pages have their own buttons.

**Fixed, nothing to do:** `AdminModal` is announced as a dialog, by its title
(`role="dialog"`), and with `glass.css` it and the confirm box are solid like the
other dialogs. Tests that look for a dialog by role now find it; one that expected
none while an `AdminModal` was open needs a name (`getByRole('dialog', { name })`).
`TwoPaneDialog` (and `TwoPaneForm`) are drawn on the page's body, so one opened from a
glass card fills the screen instead of the card.

## 0.41 → 0.42 (dashboard 0.29, ui 0.12.2)

The 'bold' look (dark dashboards) can take Mkreativity's arrangement too, for
Najenga. `npm i @okjt/dashboard@^0.29 @okjt/ui@^0.12.2`.

**New, optional (bold look):**

- `AdminPageLayout compact`: the title and the figures in one row over the card,
  with a narrower side panel. With `sections`, or `AdminSectionCard` and `fill`,
  a page is one card that fits the screen. Set it once in `componentDefaults`:
  `PageLayout: { variant: 'bold', compact: true }`.
- The toolbar's `mainLabel`: the filled action keeps its words on phones.
- The toolbar's `selection` can name one picked row (`label`, `onClear`): its
  actions show with their words, and a hidden bar comes back.
  `useRowSelection`'s selection works as it is.
- `--okjt-toolbar-bg` and `--okjt-toolbar-border` colour the bold toolbar, as they
  do the plain one; `controls: 'pill'` rounds it, its Filters and More buttons,
  and an empty state's button (`EmptyState variant="card"`).

**Fixed, nothing to do:** on a phone, the side panel's first chip keeps the
page's margin instead of sitting on the edge of the screen.

## 0.40 → 0.41 (dashboard 0.28)

Mkreativity's dashboard look, for any dark dashboard that wants it.
`npm i @okjt/dashboard@^0.28`. Nothing changes until you import it.

**New, optional:** `@import "@okjt/dashboard/glass.css";` after the theme: cards,
lists, menus and the toolbar become dark blurred glass, long-form dialogs solid,
no shadows. It also sets the toolbar, control, badge and dialog-backdrop
variables, which your own `:root` overrides. Give `shell.background` a picture,
since glass needs something to blur. Your colours: `--okjt-glass`,
`--okjt-glass-solid`, `--okjt-glass-line`.

**The arrangement that goes with it** was already in the kit: `AdminPageLayout
compact` with `sections`, `AdminSummaryCards variant="stats"`,
`AdminRecordTable` with `useRowSelection`, and `TwoPaneDialog` for long forms;
in the theme, `controls: 'pill'` and, for a light accent, `onAccent`.
okjtech.co.ke's dashboard (`okjt-app/web/src/admin`) is a worked example.

## 0.39 → 0.40 (site 0.10)

From the studio site (okjtech.co.ke), whose long pages are now two-sided rows
with quick-look dialogs, as in Mkreativity. `npm i @okjt/site@^0.10`.

**New, optional:**

- `ShowcaseTabs hash`: "#id" in the address opens that item, so links to a part
  of a page keep working when its parts become tabs. Needs the router.
- `ShowcaseTabs keep`: every panel stays on the page, the others hidden. Their
  words and links can still be read by search engines, and what someone typed
  in one is there when they come back.
- `ShowcaseCard` (`@okjt/site/studio`): the frosted card for a panel, with a
  photo (`image`) or a screenshot in a frame (`frame={{ src, alt }}`).
- `DetailDialog`: a topic can have its own `action` beside the back and next
  buttons, in place of the dialog's.

**Fixed, nothing to do:**

- `ShowcaseTabs`: until someone picks, the first item is the open one, also
  when the items arrive later than the page. On a phone, the first name in the
  row is no longer cut at the edge.
- `DetailDialog` gives the focus back to what opened it also when the page
  takes the dialog away as it closes.

## 0.38 → 0.39 (site 0.9)

The studio look of Mkreativity's public pages, for any project that wants it.
`npm i @okjt/site@^0.9`. Nothing changes for a site that doesn't import it: it
is a separate entry, so it isn't loaded either.

**New, optional:** `@okjt/site/studio`, for dark themes. Import its stylesheet
once, `@import "@okjt/site/studio.css";`, then from `@okjt/site/studio`:

- `StudioHero` / `LiveHero`: a full-screen hero on a photo (`image`) or a clip
  (`media`), with the title, buttons and figures on the first screen. `above`
  takes breadcrumbs or a note, over the small line.
- `StackCards`, `CardDeck`, `CardRail`, `TallPairs`, `FlyThrough`, `ExpandCard`:
  huge photo cards that move with the scroll. All of them stand still for people
  who ask for less motion, and with `?shot=1` in the address. `TallPairs` takes
  `titleClass` for long names, and `text` on each card.
- `HugeCard`: the card they are built from. `frame={{ src, alt }}` shows a
  screenshot whole, in a frame, instead of stretching it behind the words.
- `StatRow`, `SectionTitle`, `Reveal`, `BlurWords`, `CountUp`, `CursorLight`,
  `useStill`, and the shared styles (`TITLE_XL`, `CARD_TITLE`, …).

## 0.37 → 0.38 (ui 0.12.1, site 0.8.1, dashboard 0.27)

Small faults found while putting 0.37 into Mkreativity, Najenga, Naoa and
Tena-host. `npm i @okjt/ui@^0.12.1 @okjt/site@^0.8.1 @okjt/dashboard@^0.27`.

**Fixed, nothing to do:**

- `labelCase` counts a number as a word: "1 of 4 signed" → "1 of 4 Signed" (it
  was "1 Of 4 Signed"). Tests that hold the old casing need the new one.
- `TwoPaneDialog` leaves the focus where someone is typing when the page passes a
  new `onClose` (an inline arrow function, say). It used to jump to the dialog.
- `ShowcaseTabs` and `DetailDialog`: on a phone, the row of names follows the
  chosen one, also when the choice comes from the arrows or from `value`.
- `ShowcaseTabs`: the phones stand straight for people who ask for less motion.
- `DetailDialog`: a live phone is as tall as the dialog has room for, so the
  bottom of its screen isn't cut off on a laptop, and it has no shadow.
- `FolderCard`'s title and link, and the activity panel's "Version History" and
  "Invite Collaborators", are in Title Case.
- `AdminSummaryCards variant="stats"`, phones only: slightly smaller figures,
  and a label breaks over two lines before a figure drops to a second row.
- `AdminPageLayout compact`: the section links show names only; the card itself
  carries the description.

**New, both optional:**

- `AdminFloatingToolbar mainLabel`: the filled action keeps its words on phones
  while the others stay icons. For every page:
  `componentDefaults: { FloatingToolbar: { mainLabel: true } }`.
- `--okjt-dialog-backdrop`: what dims the page behind `TwoPaneDialog`. The default
  is the ink, which is light in a dark theme; set e.g. `rgb(0 0 0 / 0.6)` there.

## 0.36.1 → 0.37 (ui 0.12, site 0.8, dashboard 0.26, companion 0.2.1)

Kevin's design rules for the kit, and the pieces Mkreativity's new dashboard
and public pages need. `npm i @okjt/ui@^0.12 @okjt/site@^0.8 @okjt/dashboard@^0.26`
(raise all three together: the dashboard needs ui 0.12).

**Changes on every project's screens** (asked for, so not behind an option):

- **No capitals.** Badges, buttons, menu links, eyebrows and small headings are
  in Title Case, never upper case, and up to 2px larger to read as well, in the same line height. The kit
  puts its own labels through `labelCase()` ("who has seen it" → "Who Has Seen
  It"; M-Pesa, iTax and KRA keep their capitals). Tests that look for a label by
  its exact text may need the new casing. In your own code, drop `uppercase` and
  write labels in Title Case, or use `labelCase` from `@okjt/ui`. If you set
  `shell.navTitleClass`, take `uppercase` out of it.
- **No shadows on cards.** Summary cards, `StatCard`, `AdminCard`,
  `AdminListPanel`, `AdminSectionCard` and the side panel have a hairline instead,
  at the same size.
  The floating toolbar, dialogs and menus keep theirs: they do float.
- The footer's `madeBy` logo keeps its proportions (it was squeezed into a
  square). Give it a logo that reads at 24px tall.
- `TwoPaneDialog`'s chosen section uses `fill` / `on-ink`, so it reads in a dark
  theme too.

**New, all optional:**

- `theme.controls: 'pill'` (okjt.config.js): every kit button, toolbar action
  and badge in one of two designs, filled or outlined, one height, fully round.
  Colours: `--okjt-control-fill`, `--okjt-control-on-fill`.
- `Badge` (`tone`: `ok`, `wait`, `risk`, `info`, `neutral`): the outline shape
  with a short vertical line in the status's colour.
- `AdminSummaryCards variant="stats"`: just the figures with thin lines between
  them. With `AdminPageLayout compact` they sit beside the title, and the side
  panel is narrower, so the content card gets the room.
- `AdminRecordTable`: a compact table that never scrolls sideways, keeps its head
  in view, and opens a dialog with a row's full details. Use it in a section with
  `flush: true` (no padding). `useRowSelection(rows, describe)` puts the picked
  row's actions on the floating toolbar, through the new `selection` prop of
  `AdminPageLayout` and `AdminFloatingToolbar`.
- `AdminDataTable fit`: the same behaviour for tables already on it (no sideways
  scroll, tighter rows, a head that stays). Mark lesser columns
  `meta.detailOnly`.
- `ShowcaseTabs`: a list on the left, a dark card with phones or a summary on the
  right (TenaFi's "Trusted by"). `DetailDialog`: more about a card, topics on
  the left, words and a live phone on the right. `PhoneFrame`: a phone with
  anything inside. `FolderCard`: a card with a folder flap that slides down.

## 0.36 → 0.36.1 (site 0.7.1, dashboard 0.25.1)

A fix for phones, from naoa-dt: a grid with columns only from a breakpoint up
(`grid lg:grid-cols-2`) has one `auto` column on a phone, and that column grows
to its widest unbroken line (a long name, an email, a URL), so cards spill past
the screen and the page pans sideways. Nothing to change in a project; update
to pick it up. Nothing moves when content fits.

- The kit's 25 such grids in `@okjt/site` and `@okjt/dashboard` now also have
  `grid-cols-1`.
- `AdminCard` is `min-w-0`, so it can shrink in a project's own grids and flex
  rows too.
- In your own code: write `grid grid-cols-1 lg:grid-cols-2`, never
  `grid lg:grid-cols-2`. To find them:
  `grep -rnE '\bgrid\b[^"]*:grid-cols-' src | grep -v 'grid-cols-1'`.

## 0.35 → 0.36 (laravel-kit 0.36)

WhatsApp template messages, `Okjt\Kit\Messaging\WhatsApp`, lifted from Wisdom
Nursery's alerts: Meta's WhatsApp Cloud API, logged in the same message log as
texts. Off by default; nothing changes for a project that doesn't declare the
switch. `composer require okjt/laravel-kit:^0.36`.

- Needs the 0.35 message log migration (`okjt_message_log`); no new migration.
- OKJT is the Tech Provider; each client has its own WhatsApp Business account
  (a verified business, a phone number, a system user's access token). Set
  `OKJT_WHATSAPP_TOKEN` and `OKJT_WHATSAPP_PHONE_NUMBER_ID` from the client's
  account, and `OKJT_WHATSAPP_LANGUAGE` if the templates aren't `en`.
- Declare the switch in `okjt.switches` (`'whatsapp' => ['label' => 'WhatsApp
  messages', 'default' => true]`). Map your template keys to the names Meta
  approved in `okjt.whatsapp.templates` (`'order_paid' => 'new_order_alert'`).
- The gateway is `LogGateway` by default: messages are logged as `logged`, not
  sent, until Meta approves the templates. Then set `okjt.whatsapp.gateway` to
  `Okjt\Kit\Messaging\WhatsApp\CloudApiGateway::class`.
- Send: `app(WhatsApp::class)->queue($phone, 'order_paid', [$order->number,
  $total], 'order_paid', $order, $sameMessageInWords)` or `send()` (now;
  throws `WhatsAppException` when Meta refuses). Parameters have new lines,
  tabs and runs of spaces collapsed, as Meta requires.
- Health page: `'whatsapp' => Okjt\Kit\Messaging\WhatsApp\WhatsAppCheck::class`
  under `okjt.health.checks`.
- Tests: `$this->app->instance(WhatsAppGateway::class, $fake = new
  FakeWhatsAppGateway)`; `$fake->sent`, `$fake->refuse`, `$fake->configured`.
- A project whose `config/okjt.php` sets anything adds the whole `whatsapp`
  array.

## 0.34 → 0.35 (laravel-kit 0.35)

Text messages, `Okjt\Kit\Messaging\Sms`, lifted from Wisdom Nursery's alerts:
SMS through Africa's Talking, with every attempt in a message log. Off by
default; nothing changes for a project that doesn't declare the switch.
`composer require okjt/laravel-kit:^0.35`.

- Publish and run the migration (`okjt_message_log`):
  `php artisan vendor:publish --tag=okjt-migrations && php artisan migrate`.
- Declare the switch in `okjt.switches` (`'sms' => ['label' => 'Text messages',
  'default' => true]`) and set `OKJT_SMS_USERNAME`, `OKJT_SMS_API_KEY`, and
  `OKJT_SMS_SENDER_ID` once Africa's Talking approves a sender name.
  `OKJT_SMS_ENV=production` to go live; until then texts reach Africa's
  Talking's simulator only.
- Send: `app(Sms::class)->queue($phone, $text, 'order_ready', $order)` (in the
  background, after the transaction commits, three tries) or `send()` (now;
  returns the log entry, throws `SmsException` when refused). Kenyan numbers in
  any usual form are accepted; other countries need `+` and the country code.
- Switched off or not set up, a text is logged as `skipped`, never retried.
- The log holds phone numbers and message text: kept 365 days
  (`okjt.messaging.keep_days`). Add `MessageLogRetention` to
  `okjt.privacy.retention` so the privacy page lists it and `okjt:retention`
  clears it, or schedule `model:prune`.
- Health page: `'checks' => ['sms' => Okjt\Kit\Messaging\Sms\SmsCheck::class]`
  under `okjt.health`.
- Tests: `$this->app->instance(SmsGateway::class, $fake = new FakeSmsGateway)`;
  `$fake->sent`, `$fake->refuse`, `$fake->configured`.
- A project whose `config/okjt.php` sets anything adds the whole `sms` and
  `messaging` arrays (top-level keys replace the kit's).

## 0.33 → 0.34 (laravel-kit 0.34)

Commerce, `Okjt\Kit\Commerce`, lifted from Wisdom Nursery (built there as a
module to move here, with its tests): quotes, taxes, paying a quote with the
kit's M-Pesa prompt, and the invoice. Off by default; nothing changes for a
project that doesn't turn it on. `composer require okjt/laravel-kit:^0.34`.

- Publish and run the migration (`okjt_commerce_*` tables):
  `php artisan vendor:publish --tag=okjt-migrations && php artisan migrate`.
- Set `okjt.commerce.enabled` to true. The kit then applies M-Pesa outcomes on
  quotes (`MpesaPaymentSettled` → paid and invoiced, or `last_payment_error`)
  and registers `okjt:commerce-quotes`. M-Pesa itself must be on (R5).
- `housekeeping: true` runs `okjt:commerce-quotes` daily at `housekeeping_at`:
  reminds customers a day before a quote expires (`QuoteExpiring`), then
  expires overdue ones.
- A project's product implements `Sellable` and uses `HasPricePresets`.
- Business settings (VAT-registered, KRA PIN, quote terms, default tax class)
  come from `okjt.commerce.values`, or from a `CommerceSettings` subclass
  named in `okjt.commerce.settings` that reads the project's own store.
- Name the customer's pay page and PDF routes (`pay_route`, `pdf_route`; they
  take the quote's `pay_token`) and the PDF views (`views`). PDFs need
  `barryvdh/laravel-dompdf` (and `chillerlan/php-qrcode` for the QR code).
- Delivery is the project's: listen for `QuoteSent`, `QuoteExpiring`,
  `QuotePaid`, `QuotePaymentFailed` and `InvoiceIssued` and send the email,
  SMS or alert you want.
- Number formats: `numbers.quote` / `numbers.invoice` (`{Y}` year, `{n}` the
  year's running number; defaults `Q-{Y}-{n}`, `INV-{Y}-{n}`).
- A project's own `config/okjt.php` replaces the kit's top-level keys, so add
  the whole `commerce` array there if it sets any of it.

## 0.32 → 0.33 (dashboard 0.25.0, create-okjt-app 0.1.30)

`status` on the floating toolbar, asked for by GenAlpha: "the workspace area is
too small. Move the info blocks (the paused status message), the phase
information and the timer onto the floating toolbar, and suggest an accessible
position for mobile". `npm i @okjt/dashboard@^0.25.0`.

- Pass `status={node}` and `statusLabel="Paused: Ideas sprint"` to
  `AdminPageLayout` (bold look: inside `toolbar`, or straight to
  `AdminFloatingToolbar`). The status is first on the bar, before the picker.
- Phones: it takes the bar's first row, centred above the actions, and is never
  in the Tools drawer. The bar is at the bottom, so it stays in sight and in
  thumb reach while the page scrolls.
- The button that brings a hidden bar back names it: "Show toolbar (Paused:
  Ideas sprint, Team: Team 1)".
- Announce changes yourself with an `aria-live` region inside the status (a
  phase starts, the clock pauses), not every tick.
- Move a clock or a status banner from above your content to here; a fitted
  section card then gets the room. Without `status` nothing changes.

## 0.31 → 0.32 (companion 0.2.0)

`bare` on `NowNext`, `TaskList`, `Notices` and `InfoCentre`, asked for by
GenAlpha: "the sidebar in the main area should correspond to the cards on that
page, to toggle between showing the information of the different cards within
a single shared card". Put each block in one `sections` entry of
`@okjt/dashboard`'s `AdminPageLayout` and pass `bare`: the shared card has the
title, so the block drops its own frame and heading and keeps its actions
("Mark all as read", "3 to do"). Without `bare` nothing changes.

## 0.30 → 0.31 (new: companion 0.1.0)

A new package, `@okjt/companion`: the home page a signed-in person lands on,
asked for by GenAlpha ("a landing page for authorised users, allowing users to
complete tasks in not more than 3 steps… reused across projects"), on the
pattern of Naoa's live invite. Nothing else changed. `npm i
@okjt/companion` and add `@source "../node_modules/@okjt/companion/dist";`.

- `CompanionPage` lays out now and next, my tasks, quick actions, notices and
  an information centre, each optional, in that order on phones.
- `TaskList` keeps every task one link or button away, and at most three
  steps (`MAX_STEPS`): test it with `tasksOverLimit(tasks)`.
- `QuickActions` opens one shared dialog with a tab per action.
- `Notices` are one-way: read state stays on the device, there is no reply.

See `companion/README.md`.

## 0.29 → 0.30 (dashboard 0.24.0, create-okjt-app 0.1.29)

Two follow-ups to the one-card workspace, from GenAlpha. They missed 0.29
because that PR was merged a few minutes before they were pushed. `npm i
@okjt/dashboard@^0.24.0`.

- **`picker` on the toolbar** (`AdminToolbarPicker`). The owner asked to
  "move the team filter dropdown from the hero to the shared floating toolbar,
  so it is accessible and frees space in the main area". Pass
  `picker={{ label: 'Team', value, options, onChange }}` to `AdminPageLayout`
  (bold look: inside `toolbar`; or straight to `AdminFloatingToolbar`). It is
  a labelled native select, first on the bar, and it stays on the bar on
  phones (the Tools drawer is for custom controls). The button that brings a
  hidden toolbar back names the current choice. Move a team or day picker from
  above your content to here.
- **`chromeHeight` replaces 0.29's `--okjt-chrome-h`.** 0.29 wrote the fitted
  height as `calc(100dvh-var(--okjt-chrome-h,7rem))`. The height was the same,
  but the class name changed, and Najenga's tests check it. Now the markup
  without the option is exactly 0.28's again. A site whose shell has more
  padding passes `chromeHeight="9rem"` (or sets it in
  `componentDefaults.PageLayout`). If you set `--okjt-chrome-h` in your CSS
  for 0.29, pass `chromeHeight` instead: the variable alone does nothing now.

## 0.28 → 0.29 (dashboard 0.23.0, create-okjt-app 0.1.28)

**The one-card workspace**, asked for by GenAlpha: pages of several stacked
cards (its Team session was 3.4 screens tall on a laptop, with an empty band
under the shorter column) become one card that fits the window, with the side
panel choosing what it shows. Nothing changes on screen until a page opts in.
`npm i @okjt/dashboard@^0.23.0`.

- **`sections` on `AdminPageLayout`**: `sections={[{ id, label, icon, badge,
  description, title, actions, footer, render }]}` (or `content` instead of
  `render`). The kit builds the side panel switcher (`sectionsTitle` heads it;
  a `panel` you also pass adds its `footer` and other settings, but can't
  hide the switcher on phones, where it shows as chips), shows the
  active section in one `AdminSectionCard`, keeps it in the address as
  `?section=` (`sectionParam`, or `false` to keep it out), and moves focus to
  the card's title when someone switches. Children go above the card: put a
  picker or a clock there, not inside a section. `onSectionChange(id)` if the
  page needs to know.
- **`AdminSectionCard`** on its own: `title`, `description`, `actions`,
  `footer`. On laptops only the body scrolls, so the header and the footer's
  Save stay in view; the body is a named region with a tab stop only while it
  scrolls (axe's scrollable-region-focusable). On phones it flows with the
  page. The body is `relative`, so sr-only labels inside it can't stretch
  the page below the card.
- **`useSection(ids, { param, initial })`** returns `[current, select]` for
  pages that build their own switcher.
- **`--okjt-chrome-h`**: a fitted page (`fill`, `panel`, `sections`) is the
  window less this (default 7rem; 12rem in the bold look, the values used
  until now). If your shell has more padding, the page scrolls by the
  difference: set it, e.g. `:root { --okjt-chrome-h: 9rem; }` for a 4rem
  header and 2.5rem top and bottom padding (GenAlpha's `sm:py-10`).
- **`import { expectFitsViewport } from '@okjt/dashboard/testing'`** in your
  Playwright tests: `await expectFitsViewport(page)` fails when a fitted page
  scrolls the document and names what sits below the fold.

## 0.27 → 0.28 (dashboard 0.22.0, laravel-kit 0.28, create-okjt-app 0.1.27)

**System health**, lifted from Naoa's Test Lab ("API Status Monitor") so
every project has it, asked for by GenAlpha. New pieces only: nothing changes
on screen or on the server until a project uses them. `npm i
@okjt/dashboard@^0.22.0` and `composer require okjt/laravel-kit:^0.28`.

- **Server, `Okjt\Kit\Health\Health`.** `Health::run()` checks the database,
  cache, email, background jobs, file storage and app settings, in words a
  non-developer can act on ("Nothing is sent: the mailer is \"log\"").
  Add your own beside them:

  ```php
  use Okjt\Kit\Health\{Health, Check};
  Health::check('backups', fn () => $ok ? Check::ok('Last backup 01:30') : Check::warning('No backup today'),
      label: 'Backups', group: 'Data');
  Health::count('Guests', fn () => Guest::count());
  ```

  or in `config/okjt.php`: `'health' => ['checks' => ['backups' => App\Health\Backups::class]]`
  (invokable). `health.defaults` chooses the kit's checks. A check that
  throws is an error and never stops the others; `critical: true` (the
  database is) makes the report `down`.
- **`HealthController`** answers the report in the kit envelope (503 when
  `down`, for an uptime monitor). The kit doesn't route it: put it behind your
  admin middleware, since messages name your mail host:
  `Route::get('/admin/health', HealthController::class)->middleware([...])`.
- **`php artisan okjt:health`** (`--json`) prints the same and exits 1 when a
  check fails: for the server and deploy scripts.
- **Scheduled tasks check**: set `OKJT_HEALTH_SCHEDULER=true` and the kit
  records a heartbeat every minute; the check then says whether cron runs
  `schedule:run`.
- **Front end, `AdminHealthPanel`**: `<AdminHealthPanel load={() =>
  api.get('/admin/health')} />` loads, unwraps the envelope and has "Run
  again"; or pass `report` and `onRun` when the page already has the report
  (Inertia props). Checks are grouped by `group`, with `counts` below. Also
  `useHealthCheck(load)` and `HealthStatusBadge` for your own layout.
- **Naoa**: the Test Lab's health card can become `<AdminHealthPanel
  load={testLabService.healthCheck} />`; its `/test/health` answer already
  reads as it is (names stand in for labels). Its server check can move to
  `Health::run()` plus a `Health::check('broadcasting', …)`.

## 0.26 → 0.27 (ui 0.11.0, dashboard 0.21.3, create-okjt-app 0.1.26)

**`onAccent`**, the colour of text on accent fills (the secondary button,
the current step in `StepFlow`, the dashboard's accent buttons, badges and
the chosen checkbox). Found adding Tena-host's dark mode: no light accent
(TenaFi's yellow, a dark mode's lightened brand colour) can carry white
text, and the contrast check failed with no way to pass. `npm i
@okjt/ui@^0.11.0` (and `@okjt/dashboard@^0.21.3`). Nothing changes on screen,
whether or not you regenerate your theme: the kit's classes fall back to
white.

- To use it, set it where the accent is light, usually only the dark mode:
  `theme.dark.colors.onAccent: '#0E0E0E'`. Then `npx okjt-theme` and
  `npx okjt-theme --check-contrast`: "Accent button text" is now checked
  with `onAccent`.
- In your own code, text on `bg-accent` can use `text-on-accent` once your
  theme is regenerated.

## 0.25 → 0.26 (ui 0.10.0, dashboard 0.21.2, create-okjt-app 0.1.25)

`@okjt/ui/color-mode`: the light/dark toggle and its hook without the rest of
`@okjt/ui`. Found adding the toggle to Tena-host, which (like any Inertia app
without toasts) doesn't install `react-hot-toast`: importing `ThemeToggle`
from `@okjt/ui` broke its build. `npm i @okjt/ui@^0.10.0` (and
`@okjt/dashboard@^0.21.2` if you use it, so there's one copy of ui). Nothing
changes on screen, and nothing to do unless you want this entry:

```js
import { ThemeToggle, useColorMode } from '@okjt/ui/color-mode';
// site: { themeToggle: ThemeToggle, useColorMode, … }
```

It loads only `react` and `lucide-react`. Importing from `@okjt/ui` still works
as before.

## 0.24 → 0.25 (ui 0.9.0, site 0.7.0, dashboard 0.21.1, create-okjt-app 0.1.24)

Dark mode and light mode, asked for by Kevin ahead of Safari's Adaptive Dark
Mode (iOS 27 beta), which repaints light pages in colours of its own unless
the page says what its colours are. `npm i @okjt/ui@^0.9.0 @okjt/site@^0.7.0`
(and `@okjt/dashboard@^0.21.1` if you use it: it now accepts ui 0.8 or 0.9,
so there's one copy of ui). Nothing changes on screen until you set an option;
`laravel-kit` is unchanged.

- **`theme.colorScheme`** in `okjt.config.js`: `'only light'` keeps a light
  site light in browsers that would darken it (`'only dark'`, `'light'`,
  `'dark'` also accepted). Run `npx okjt-theme`, then put the line
  `npx okjt-theme --head` prints in your `<head>`.
- **`theme.dark: { colors }`** (light themes) or **`theme.light: { colors }`**
  (dark themes, with `colorScheme: 'dark'`): your own colours for the other
  mode, any tokens you want to change. It shows on devices set to that mode
  (`theme.followSystem: false` to show it only when asked), and a visitor's
  choice wins. Then:
  1. `npx okjt-theme`, and put the lines `npx okjt-theme --head` prints at the
     top of `<head>` (index.html, or the Blade layout for Inertia), before
     the stylesheets. They apply a saved choice before the first paint.
  2. `npx okjt-theme --check-contrast`: the new mode is checked too, as rows
     marked `dark` (or `light`). `theme.dark.contrastPairs` adds pairs only
     that mode draws. The kit's accent buttons have white text, so a light
     accent in dark mode fails until you darken it or set `action`.
  3. Colours in your own CSS that aren't tokens (a `#hex` in index.css)
     stay the same in both modes: move them to tokens, or add a
     `:root[data-theme="dark"] …` rule and the same inside
     `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) … }`.
- **`ThemeToggle`** and **`useColorMode()`** from `@okjt/ui`: a button that
  switches modes and remembers the choice; `{ mode, choice, setMode, toggle }`
  for your own controls (`setMode(null)` forgets the choice).
- **`site.themeToggle: ThemeToggle`** and **`site.useColorMode: useColorMode`**
  in your `site` settings: the top bar shows the toggle beside the account
  links and the phone menu button, and uses `brand.logo.light` in dark mode.

## 0.23 → 0.24 (site 0.6.0, create-okjt-app 0.1.23)

A hover for links and tabs that suits rounded shapes, asked for by okjt-app.
`npm i @okjt/site@^0.6.0`. Nothing changes on screen until you turn it on;
`@okjt/ui`, `@okjt/dashboard` and `laravel-kit` are unchanged.

- **`site.linkHover: 'dot'`** in your `site` settings: on hover or keyboard
  focus, a link or tab slides a few pixels sideways and a small accent dot
  fades in on its left. Covered: the top nav and the phone menu,
  `SectionNav` chips, footer link columns, `LegalPage` (documents and
  contents), `FeatureExplorer` tabs and `ShowcaseCarousel`'s list. The
  current page or tab is never marked. The phone menu and the legal
  documents lose their background hover, the rest keep their colour change.
  Visitors who ask for reduced motion get the dot without the slide.
  Buttons (`PillLink`) are unchanged.
- **Your own links** (a `mega.Menu`, `mega.MobileList`, a list on a page)
  can match: `const mark = useLinkHover()`, add `MARK_HOST` to the link's
  classes when `mark` is true, and wrap its label in
  `<HoverMark on={mark}>…</HoverMark>`. Props: `place` (`'pill'` for padded
  pills and rows, `'flush'` for bare text links), `tone` (`'accent'`, or
  `'soft'` on dark backgrounds), `inner` (the label wrapper's layout,
  default `inline-block`).

## 0.22 → 0.23 (laravel-kit 0.23.0, create-okjt-app 0.1.22)

M-Pesa can pay more than one place (R5, found moving Naoa onto the kit:
its couples pay each vendor's own paybill, which neither the app's paybill
nor `per_workspace` covers). `composer require okjt/laravel-kit:^0.23.0`,
then publish and run the migrations (a `payee` column on
`okjt_mpesa_payments`). The npm packages are unchanged.

- `Mpesa::start(..., payee: 'storefront:12')` names where the money goes,
  in your own words. It is kept on the payment, so the reconcile command
  asks the same paybill later.
- Your class implementing `Okjt\Kit\Payments\Mpesa\PayeeShortcodes`
  (`shortcodeFor($payee, $workspaceId)`: a `Shortcode`, or null when that
  payee can't be paid now) goes in `okjt.mpesa.payees`. The kit's own
  (`SettingsPayeeShortcodes`) answers only for no payee: the paybill in the
  settings. It refuses a named payee rather than send that money to the
  app's paybill.
- Nothing changes for a project that starts prompts without a payee.
- `MpesaSettings::hasKeys()` says whether Daraja's keys are set (what
  `start()` checks now, beside the payee's paybill).

## 0.22.0 → 0.22.1 (laravel-kit 0.22.1)

The kit schedules `okjt:mpesa-reconcile` only in projects that declare the
M-Pesa switch (`okjt.mpesa.switch`, default `mpesa`, in `okjt.switches`).
In 0.21 and 0.22.0 it was scheduled everywhere, so a project not using
M-Pesa started a PHP process every minute that did nothing. Nothing to do;
`composer update okjt/laravel-kit`.

## 0.21 → 0.22 (laravel-kit 0.22.0, create-okjt-app 0.1.21)

The parser for pasted M-Pesa and bank messages (R5), lifted from Naoa with its
tests. `composer require okjt/laravel-kit:^0.22.0`; no migration. The npm
packages are unchanged.

- `app(Okjt\Kit\Payments\MessageParser::class)->parse($pasted)` splits
  pasted text into messages and returns one record each: `kind`, `amount`,
  `payee`, `phone`, `paybill`/`till`/`account`, `bank`/`bank_account`,
  `mpesa_ref`/`bank_ref`, `at` (`Y-m-d H:i`, or `Y-m-d` without a time),
  `cost`, `raw`. `parseOne($message)` reads one. Kinds: Safaricom's own
  (`mpesa_send`, `mpesa_till`, `mpesa_paybill`, `mpesa_to_bank`), banks'
  (`bank_debit`, `bank_to_mpesa`, `bank_to_paybill`, `bank_to_till`,
  `pesalink`), `transfer_slip`, `reversal` (with `reverses`), `info`
  (Fuliza) and `unknown` (left for a person). No AI and no network.
- Matching the records to what was owed stays the project's (Naoa's
  `MessageReconciler` is about a wedding budget).
- Naoa: delete `Services/Payments/MessageParser.php` and use the kit's.
  Najenga's `Receipts/PaymentMessages` reads OCR text from photos (several
  readings, labels between messages) and stays Najenga's for now; it is a
  kit candidate for a later release.

## 0.20 → 0.21 (dashboard 0.21.0, laravel-kit 0.21.0, create-okjt-app 0.1.20)

M-Pesa prompts (R5), from Naoa, naoa-dt and Tena-host. Nothing changes and
nothing is sent until you switch it on. `npm i @okjt/dashboard@^0.21.0` and
`composer require okjt/laravel-kit:^0.21.0`, then publish and run the
migrations (new `okjt_mpesa_accounts` and `okjt_mpesa_payments` tables).
`@okjt/ui` and `@okjt/site` are unchanged.

- **Switch it on**: declare the switch in `okjt.switches`
  (`'mpesa' => ['label' => 'M-Pesa payments', 'default' => false]`) and turn
  it on in `<AdminSwitches />`. `Mpesa::start()` refuses while it is off;
  answers to prompts already sent are still recorded.
- **Keys and paybill**: `<AdminMpesaSettings />` (saved encrypted, never
  returned) or `.env`: `OKJT_MPESA_ENV`, `OKJT_MPESA_CONSUMER_KEY`,
  `OKJT_MPESA_CONSUMER_SECRET`, `OKJT_MPESA_SHORTCODE`, `OKJT_MPESA_TYPE`
  (`paybill`/`till`), `OKJT_MPESA_TILL_NUMBER`, `OKJT_MPESA_PASSKEY`. What is
  saved in the admin wins.
- **Routes**: `POST /mpesa/callback/{token}` → `MpesaController@callback`
  (outside auth and CSRF; must match `okjt.mpesa.callback_path`, default
  `api/mpesa/callback`; set `OKJT_MPESA_CALLBACK_BASE` if the API isn't at
  `APP_URL`); signed in, `GET /mpesa/payments/{id}` → `@show`; behind your
  superadmin middleware `GET`/`PUT /admin/mpesa` →
  `MpesaSettingsController@show`/`@update`.
- **Starting a prompt** is your endpoint, since it knows what is paid for:
  `app(Mpesa::class)->start($phone, $amount, 'ORDER42', 'Extras', $order, [], $user->id)`
  returns the `MpesaPayment` (`present()` for the page). An `MpesaException`
  answers with its own message and status (422, 429, 502, 503).
- **Applying a payment**: listen for `MpesaPaymentSettled` and check
  `$e->payment->isPaid()` and `$e->payment->payable`. It is sent once per
  payment, except that a timeout the kit inferred can later be followed by
  `paid` (the money moved).
- **What is checked**: each prompt has its own callback address; an answer
  counts only if its CheckoutRequestID matches, and a paid answer only if
  its amount equals the prompt's (otherwise it is recorded as `failed`,
  "Amount mismatch"). Logs hold the payment id, never the body.
- **Lost answers**: the kit schedules `okjt:mpesa-reconcile` every minute
  (your scheduler must run; `okjt.mpesa.reconcile = false` to stop it). It
  asks M-Pesa about prompts pending for over a minute and times out those
  left unanswered after `pending_timeout` (300 s).
- **Each workspace's own paybill**: `okjt.mpesa.per_workspace = true` (off
  by default). A workspace's owners save theirs (`GET`/`PUT /mpesa/shortcode`
  → `@workspaceShow`/`@workspaceUpdate`); staff approve it (`POST
  /admin/mpesa/workspaces/{workspace}/approve`, `/revoke`). Prompts go only
  to an approved paybill of the workspace's own, never the app's.
- **Page**: `<StkPrompt send={...} amount={...} payee="..." onPaid={...} />`
  from `@okjt/dashboard`.
- **Tests**: `$this->app->instance(MpesaGateway::class, $fake = new FakeMpesaGateway)`;
  `$fake->callbackBody()` builds M-Pesa's answer to the last prompt.
- Naoa: `StkPushService` → the kit with `per_workspace` (vendors'
  storefronts become workspace rows; `stk_status` live → approved);
  `BudgetPayment` from `MpesaPaymentSettled`. naoa-dt: stays as it is
  (live wedding). Tena-host: subscriptions, events and extras through
  `start()` and `MpesaPaymentSettled`; it doesn't use laravel-kit yet
  (Needs Kevin).

## 0.19 → 0.20 (site 0.5.0, dashboard 0.20.0, laravel-kit 0.20.0, create-okjt-app 0.1.19)

Privacy (S7, the last of R4), from Naoa and Tena-host: requests from people
to delete their data, how long data is kept, and links in emails that ask
before they change anything. Nothing changes until you use it, and nothing
is erased without a person unless you choose that.
`npm i @okjt/site@^0.5.0 @okjt/dashboard@^0.20.0` and
`composer require okjt/laravel-kit:^0.20.0`, then publish and run the
migrations (a new `okjt_erasure_requests` table). `@okjt/ui` stays at 0.8.

- **Routes**: `POST /erasure-requests` → `PrivacyController@request` with a
  throttle (`->middleware('throttle:5,60')`), outside any auth group;
  behind your admin middleware `GET /admin/privacy` → `@index`, `POST
  /admin/privacy/erasure-requests` → `@store`, `POST
  /admin/privacy/erasure-requests/{id}/complete` → `@complete`.
- **What erasing removes**: each `Okjt\Kit\Privacy\Eraser` in
  `okjt.privacy.erasers`. The kit's own deletes contact messages from the
  person's email. Add one class per place your app keeps people's data:
  `erase($request)` gets the name, email, phone and `subject_id` (your own
  record's id, which the admin can give when erasing) and returns a short
  line for the outcome, or null. They run in one transaction, so one that
  fails erases nothing and leaves the request open. Anonymise rows other
  records count on, and write with `DB::table` where a model records
  versions, or the history keeps a copy.
- **How long data is kept**: each `RetentionRule` in
  `okjt.privacy.retention` (label, period in words, how many are due,
  purge). The kit's follows `okjt.contact.keep_days`. Schedule
  `Schedule::command('okjt:retention')->daily();` (`--dry-run` to see).
- **Overdue requests**: by default the daily run lists them and leaves them
  to a person. `okjt.privacy.auto_complete = true` erases them at the
  deadline, as Naoa does today.
- **Who hears of a request**: `OKJT_PRIVACY_EMAIL`, else the
  `contact_email` site setting (`okjt.privacy.received_notification` to
  send your own). `erasure_days` (14) sets the due date.
- **Public form**: `<ErasureRequestForm />` from `@okjt/site` (posts to
  `/api/erasure-requests`; `phone={false}` for email only, `submit`,
  `labels`), for the privacy page.
- **Admin**: `<AdminPrivacy />` from `@okjt/dashboard`. Erasing and declining
  go in the audit log by request number only.
- **Confirmed links**: `Route::confirmedLink('/u/{token}', Unsubscribe::class,
  'unsubscribe')` with a class implementing `ConfirmedAction` (`prompt`
  says what the page asks, or null for a bad token; `act` does it). The GET
  asks and the button POSTs to the same signed address; mail it with
  `URL::signedRoute('unsubscribe', ['token' => ...])`. The page is
  self-contained (`okjt.confirmed_link.view` for your own).
- Naoa: `ErasureRequest` and the request half of `PrivacyController` → the
  kit's (`per_workspace` for weddings, `auto_complete` on); `GuestEraser`
  becomes an `Eraser`, and the guest and financial dates become
  `RetentionRule`s (warning owners first stays Naoa's). Its open requests
  need a one-off copy. Tena-host: the campaign and review unsubscribe
  pages can move onto `confirmedLink`, but it doesn't use laravel-kit yet,
  so that waits on adding it (Needs Kevin).

## 0.18 → 0.19 (site 0.4.0, dashboard 0.19.0, laravel-kit 0.19.0, create-okjt-app 0.1.18)

The contact form (S6, step 5, the last), from Naoa and Tena-host. Nothing
changes until you use it. `npm i @okjt/site@^0.4.0 @okjt/dashboard@^0.19.0`
and `composer require okjt/laravel-kit:^0.19.0`, then publish and run the
migrations (a new `okjt_contact_messages` table). `@okjt/ui` stays at 0.8.

- **Routes**: `POST /contact` → `ContactMessageController@store` with a
  throttle (`->middleware('throttle:5,5')`), outside any auth group; behind
  your admin middleware `GET /admin/contact-messages` → `@index`,
  `GET /admin/contact-messages/{id}` → `@show`, `POST
  /admin/contact-messages/{id}/reply` → `@reply`, `PATCH
  /admin/contact-messages/{id}` → `@update`, `DELETE
  /admin/contact-messages/{id}` → `@destroy`.
- **Who hears of a message**: `OKJT_CONTACT_EMAIL` (or
  `okjt.contact.notify_email`), else the `contact_email` site setting. A
  failed email never loses the message. The two emails are notifications
  you can replace (`okjt.contact.received_notification`,
  `reply_notification`); replies need working mail.
- **Personal data**: no IP address is kept. Set `okjt.contact.keep_days`
  (e.g. 365) and schedule `php artisan model:prune` to delete old messages.
- **Public form**: `<ContactForm />` from `@okjt/site` (posts to
  `/api/contact`; `topics`, `subject`, `submit`, `labels`). Set
  `okjt.contact.topics` to the same values to refuse others.
- **Inbox**: `<AdminContactMessages />` from `@okjt/dashboard`.
- Tena-host: `ContactController` (email only, nothing kept) → the kit's,
  which keeps the message too. Naoa: `Enquiry` → the kit's
  (`okjt.contact.per_workspace` for its weddings); its old enquiries need
  a one-off copy. TFE: `ContactMessage` (`contact_submissions`) likewise.

## 0.17 → 0.18 (dashboard 0.18.0, laravel-kit 0.18.0, create-okjt-app 0.1.17)

FAQs (S6, step 4), from Naoa. Nothing changes until you use them.
`npm i @okjt/dashboard@^0.18.0` and `composer require
okjt/laravel-kit:^0.18.0`, then publish and run the migrations (a `faqs`
table; if you have one, only a `group` column is added). `@okjt/ui` stays
at 0.8.

- **Server**: `Okjt\Kit\Content\Faq` (question, answer, order, group; in
  the version history as module `faqs`). Routes: `GET /faqs` →
  `FaqController@index` (public, `?group=pricing` for one page's list);
  behind your admin middleware `POST /faqs` → `@store`, `PUT
  /faqs/reorder` → `@reorder` (`ids` first to last), `PUT /faqs/{id}` →
  `@update`, `DELETE /faqs/{id}` → `@destroy`. Register `reorder` before
  `{id}`.
- **Screen**: `<AdminFaqs />`, or `<AdminFaqs group="pricing" />`.
- **Per workspace**: `okjt.faqs.per_workspace => true` (Naoa's weddings;
  set `okjt.faqs.table` if yours isn't `faqs`).
- Naoa: `App\Models\Faq` / `FaqController` → the kit's, same table; its
  reorder sends `ids` in order instead of id/order pairs.

## 0.16 → 0.17 (dashboard 0.17.0, laravel-kit 0.17.0, create-okjt-app 0.1.16)

Page photos (S6, step 3), from Naoa. Nothing changes until you use them.
`npm i @okjt/dashboard@^0.17.0` and `composer require
okjt/laravel-kit:^0.17.0`, then publish and run the migrations (a new
`okjt_page_photos` table). `@okjt/ui` stays at 0.8.

- **How it works**: each place on your site ("homeHero") keeps its default
  picture in your frontend. The admin swaps in others, several cross-fading
  in order (at most `okjt.page_photos.max`, 8). A picture is a ref:
  `media-{id}` from the media library, or a built-in photo key your
  frontend knows.
- **Routes**: `GET /page-photos` → `PagePhotoController@index` (public;
  `{ placements: { key: [refs] }, media: { 'media-9': { url, … } } }`);
  behind your admin middleware `PUT /admin/page-photos/{key}` → `@update`
  (`images: [refs]`) and `DELETE /admin/page-photos/{key}` → `@reset`. Each
  change goes in the console audit log, before and after.
- **Screen**: `<AdminPagePhotos places={[{ key, label, hint, defaults }]}
  builtIn={{ key: url }} />`.
- **Media library**: deleting a file a place still shows is now refused,
  naming the places.
- Naoa: `SitePhotosController` / `SitePhotoPlacement` → the kit's, with
  `per_workspace` off (Naoa's own site) and your built-in photo keys as
  they are. Its uploads (`site_media`, refs `upload-{id}`) need a one-off
  move into the media library and their refs rewritten to `media-{id}`.

## 0.15 → 0.16 (dashboard 0.16.0, laravel-kit 0.16.0, create-okjt-app 0.1.15)

Page copy (S6, step 2), from TFE and Naoa. Nothing changes until you use it.
`npm i @okjt/dashboard@^0.16.0` and `composer require
okjt/laravel-kit:^0.16.0`, then publish and run the migrations (a new
`okjt_page_copy` table). `@okjt/ui` stays at 0.8.

- **Defaults stay in your code**: point `okjt.page_copy.config` at the
  config file holding your pages' words (TFE: `'landing_v2'`), each
  top-level key a section. `Okjt\Kit\Content\PageCopy::all()` /
  `::section('hero')` give them back with the admin's edits applied and
  hidden sections left out; render pages from that.
- **Only wording can change**: values under `okjt.page_copy.structural`
  keys (ids, icons, actions, links, images) are never editable, and an
  empty edit means the default. Add your own wiring keys to that list.
- **Routes**: `GET /page-copy` → `PageCopyController@publicIndex`; behind
  your admin middleware `GET /admin/page-copy` → `@index`,
  `PUT /admin/page-copy/{section}` → `@update` (`fields: { path: text }`,
  `visible`), `DELETE /admin/page-copy/{section}` → `@reset`. Each save and
  reset goes in the console audit log by section.
- **Screen**: `<AdminPageCopy />` (`sectionLabel` for your own names).
- **Per workspace**: `okjt.page_copy.per_workspace => true` gives each
  workspace its own copy (Naoa's weddings, instead of `PageContent`).
- TFE: `LandingContent` → `PageCopy` with `config => 'landing_v2'`. Its
  overrides live in `site_settings` as `landing_v2_*` rows today; moving
  them into `okjt_page_copy` is a one-off migration in TFE.

## 0.14 → 0.15 (dashboard 0.15.0, laravel-kit 0.15.0, create-okjt-app 0.1.14)

Site settings (S6, step 1), from okjt-app. Nothing changes until you use
them. `npm i @okjt/dashboard@^0.15.0` and `composer require
okjt/laravel-kit:^0.15.0`, then `php artisan vendor:publish
--tag=okjt-migrations` and `php artisan migrate` (a `site_settings` table,
skipped if you have one; okjt-app's and TFE's are already this shape).
`@okjt/ui` stays at 0.8.

- **Server**: `Okjt\Kit\Content\SiteSettings::get('contact_email',
  $default)`, `::bool()`, `::group('contact')`, `::put([...])`. Routes:
  `GET /admin/site-settings` → `SiteSettingController@index` and
  `PUT /admin/site-settings` → `@update` (`settings: [{ key, value, type?,
  group? }]`) behind your admin middleware; each save goes in the console
  audit log with its keys. `GET /site-settings` → `@publicIndex` gives
  signed-out pages the groups in `okjt.site_settings.public_groups` only.
- **Screen**: `<AdminSiteSettings catalogue={CATALOGUE} />`, where the
  catalogue lists groups → sections → fields (`{ key, store, label, hint,
  type }`); see the component's comment. Settings the catalogue doesn't
  list show under "Other". `SettingField` is the single field editor, with
  `type: 'custom'` and `render` for your own.
- okjt-app: point the admin Settings page at the kit (its catalogue moves
  over as it is; rich text and FAQ fields become `custom`), and narrow its
  public `GET /settings`, which returns every group to anyone, to the kit's
  `publicIndex`. TFE: its `SiteSetting` rows are already in this table.

## 0.13 → 0.14 (ui 0.8.0, dashboard 0.14.0, laravel-kit 0.14.0, create-okjt-app 0.1.13)

The media library (S5), from TFE. Nothing changes until you use it. Raise
ui and dashboard together: `npm i @okjt/ui@^0.8.0 @okjt/dashboard@^0.14.0`
and `composer require okjt/laravel-kit:^0.14.0` (which brings
`intervention/image` ^3; the server needs PHP's GD extension). Then
`php artisan vendor:publish --tag=okjt-migrations` and `php artisan
migrate` (a `media_assets` table, skipped if you have one).

- **Server**: `Okjt\Kit\Media\MediaLibrary::store($file)` scales an image
  down to `okjt.media.max_edge` (1920) and re-encodes it at `quality` (82),
  stores it on `disk` under `folder`, and records it as a `MediaAsset`.
  Animated GIF and video are kept as they are; SVG is never accepted. Use
  `MediaLibrary::imageRules()` / `mediaRules()` in your own uploaders
  instead of a hand-written `mimes:` list. Routes, behind your admin
  middleware: `GET /media` → `MediaController@index` (`?kind=image`),
  `POST /media` → `@store` (`files[]`), `DELETE /media/{id}` → `@destroy`.
- **Screens**: `<AdminMediaLibrary />` (upload, list, delete) and
  `<MediaPicker open onClose onPick={(asset) => …} />` for any image field
  (`kind="image"` by default, `null` for everything). Both take `path`.
- **File inputs**: `MEDIA_ACCEPT.image` / `.media` (and `IMAGE_MIMES`,
  `VIDEO_MIMES`) from `@okjt/ui` or `@okjt/ui/helpers`.
- TFE: `MediaLibraryService` → `MediaLibrary`, `App\Models\MediaAsset` →
  the kit's (same table), `lib/media.js` → `@okjt/ui/helpers`; delete
  yours and their tests. Your Inertia `Admin/Media` page and `MediaPicker`
  can stay until the admin moves to the kit shell.

## 0.12 → 0.13 (ui 0.7.0, dashboard 0.13.0, laravel-kit 0.13.0, create-okjt-app 0.1.12)

The browser error log (S4), from TFE. Nothing changes until you use it.
Raise ui and dashboard together (dashboard 0.13 needs ui 0.7; with ui alone
npm nests a second copy): `npm i @okjt/ui@^0.7.0 @okjt/dashboard@^0.13.0`
and `composer require okjt/laravel-kit:^0.13.0`.

- **Browser half**: `import { installErrorReporter } from '@okjt/ui/helpers'`
  and call it once at start-up. Options: `endpoint` (default
  `/client-errors`), `skipPages` (RegExps on the path whose errors must
  never leave the browser), `maxPerPage` (10).
- **Server half**: `Route::post('/client-errors',
  [Okjt\Kit\Http\Controllers\ClientErrorController::class, 'store'])
  ->middleware('throttle:30,1');` outside any auth group (signed-out pages
  report too). Pages and sources are kept as paths only, the user as an id.
  `okjt.client_errors.skip_paths` lists pages whose reports are dropped
  (`'fan/bank-savings'`); reports go to the `okjt_client` log channel, a
  7-day daily file `storage/logs/client-errors.log` the kit adds unless you
  define the channel yourself. Read that file before asking a tester for
  their console.
- TFE: delete `lib/errorReporter.js`, `ClientErrorController`, its
  `client` log channel and their tests; call the kit's with
  `skipPages: [/^\/fan\/bank-savings/, /^\/sandbox-bank/]` and set
  `okjt.client_errors.skip_paths`.

## 0.11 → 0.12 (dashboard 0.12.0, laravel-kit 0.12.0, create-okjt-app 0.1.11)

Start of R4 (platform services). Nothing changes until you use the new
pieces. `npm i @okjt/dashboard@^0.12.0` and `composer require
okjt/laravel-kit:^0.12.0`; then `php artisan vendor:publish
--tag=okjt-migrations` and `php artisan migrate` (a new `okjt_switches`
table).

- **On/off switches (S2).** Declare a project's switches in
  `config/okjt.php`:
  ```php
  'switches' => [
      'mpesa_extras' => [
          'label' => 'Sell extras with M-Pesa',
          'description' => 'Guests can pay for extras on the splash page.',
          'default' => env('OKJT_SWITCH_MPESA_EXTRAS', false),
          'public' => true,   // signed-out pages may ask (optional)
      ],
  ],
  ```
  Read one with `Okjt\Kit\Switches\Switches::on('mpesa_extras')`; guard a
  feature's routes with `RequireSwitch::class.':mpesa_extras'` (404 while
  off). Admin routes, superadmins only:
  `GET /switches` → `SwitchController@index`, `PUT /switches/{key}` →
  `@update` (each flip goes in the console audit log), and optionally a
  signed-out `GET /public-switches` → `@publicIndex`. The screen is
  `<AdminSwitches />` from `@okjt/dashboard` (`path`, `translate`,
  `confirm` options). Only declared switches can be flipped; an undeclared
  key reads as off.
- **Stale cookies (S3), from TFE.** Add
  `Okjt\Kit\Http\Middleware\ForgetShadowedCookies` to the `web` group
  (`$middleware->web(append: [...])`). When a cookie's name arrives twice
  (an old copy under another domain after `SESSION_DOMAIN` changed), the
  stale copies are expired, so sign-in stops answering 419. It watches the
  session cookie and `XSRF-TOKEN`; `okjt.cookies.shadowed` names others.
  TFE: delete `App\Http\Middleware\ForgetShadowedCookies` and its test.

## 0.11.0 → 0.11.1 (dashboard 0.11.1)

`npm i @okjt/dashboard@^0.11.1`; nothing to change. A fix, from TFE.

- **The sidebar marks one current item.** With nested paths in `shell.nav`
  (Tickets at `/app/tickets`, Sales at `/app/tickets/sales`), a nested page
  marked both, because each item matched on its own prefix. Now the longest
  match alone is current. Which items can match is unchanged (the page, or a
  path it starts with; the home item only on its own page), so a sidebar
  without nested paths is exactly as before; Naoa's and Najenga's have none.
  The tab bar already did this (`activeNavItem`).
- New export: `sidebarActivePath(nav, pathname, homePath)`, the rule above.

## 0.10 → 0.11 (ui 0.6.0, dashboard 0.11.0, inertia 0.1.0 (new), create-okjt-app 0.1.10)

Raise your ranges together (dashboard 0.11 needs ui 0.6): `npm i
@okjt/ui@^0.6.0 @okjt/dashboard@^0.11.0`. `@okjt/site` stays at 0.3, and
`okjt/laravel-kit`'s v0.11.0 tag is the same code as v0.10.0. Nothing
changes on screen unless you use the new options.

- **`Modal`: tabs, a footer per tab, a fixed height and a phone sheet**
  (F2, from TFE's `TfeModal`). All off by default.
  - `tabs={[{ id, label, icon?, badge?, disabled?, content? }]}` (or
    `['Overview', 'Details']`) draws a row of tabs under the title and turns
    on the card chrome. The body is the open tab's `content`, else
    `children(activeId)` when children is a function. Arrow keys, Home and
    End move between tabs. `defaultTab`, or `activeTab` + `onTabChange` to
    control it. A tab list that changes while the dialog is open (a form
    that adds a step) falls back to a tab that exists, never an empty body.
    `icon` is a lucide component or an element.
  - `footer={(activeId) => …}`: the actions follow the open tab. A Save
    button for a form that isn't on screen does nothing, so show it only on
    that form's tab, and point it at the form with `form="the-form-id"`.
  - `fixedHeight`: the card keeps one height, `min(40rem, 88dvh)`, whatever
    the open tab holds; only the body scrolls. Override with `className`
    (`h-[32rem]`).
  - `sheet`: below `sm` the card sits at the bottom of the screen, full
    width, with a handle; swipe the header down to close (a long pull or a
    quick flick). Not swipeable when `closeable={false}`. The footer clears
    the iPhone home bar.
- **A tab bar on phones** (F5, from TFE's `TabBar`): `shell.tabBar = { tabs:
  ['/app', { path: '/app/plan', primary: true, label: 'Plan' }, '/app/inbox'] }`
  in `DashboardProvider`. Off by default. Below `lg` a floating bar at the
  bottom shows those sidebar items (picked from `shell.nav` by path, so a
  tab's label and icon come from the sidebar; a path not in the nav is left
  out), the current one behind a lens, `primary` with an outline, a dot when
  others changed that page, and a Menu tab that opens the sidebar (`menu:
  false` to drop it). Labels fold away while scrolling down. The floating
  toolbar (plain and bold) moves above it, and the page ends clear of it.
  If your project has its own phone tab bar or bottom nav, delete it when
  you turn this on.
- **A skeleton while a page loads** (F9, from TFE's `PageTransition`):
  `shell.pageSkeleton: true` (or `{ patterns, fallback, grace }`). Off by
  default. The page gets its own Suspense boundary inside the shell, so a
  lazy route that is still loading shows a placeholder shaped like it after
  220 ms while the sidebar and header stay, instead of falling through to
  your app's own boundary above the shell (which replaces the whole
  dashboard). Shapes: `dashboard`, `cards`, `table`, `split`, matched on the
  path; add your pages' patterns in front of `DEFAULT_SKELETON_PATTERNS`.
  If your routes have a `<Suspense>` around each page only to keep the
  shell up, you can drop it.
- **Undo instead of "are you sure?"** (F7, from TFE): `undoable(message,
  commit, { onUndo, onError })` shows an Undo toast and runs `commit` only
  when the 5 s window closes, so Undo never has to reverse anything.
  `useUndoableRemoval()` does it for a list: `remove(id, { message, commit
  })` hides the row at once, puts it back on Undo or on a failed commit, and
  commits what is pending when the page is left. `notifyUndo` (runs first,
  reverses on Undo) is unchanged. Keep `confirmAction()` for what can't
  safely be taken back (something that tells someone else or moves money).
- **`StepFlow`** (F8, from TFE): `<StepFlow variant="inline" steps={['Details',
  'Party', 'Confirm']} cursor={2} />` in a wizard, or `variant="docked"` for
  a "how it works" pill at the bottom of a page. Without `cursor` or per-step
  `state` it explains a flow and marks nothing done. Below `sm` it shows the
  current step and "Step 2 of 4". If your project has its own step indicator
  or "Step X of Y" caption, it can switch. For sections a person may move
  between freely, use `Modal`'s `tabs` instead.
- **Format helpers** (F11, from TFE): `formatNumber(n, digits?, locale?)`
  ("1,234,567"; junk reads "0"), `formatDateTime(value, intlOptions?,
  locale?)` ("Jun 14, 2027, 7:00 PM"; '' when missing or invalid),
  `statusLabel('pending_payment')` ("Pending payment"), `titleCase(slug)`.
  The locale is pinned (en-US unless passed) so a number reads the same on
  every machine; the time zone stays the viewer's. From `@okjt/ui` or
  `@okjt/ui/helpers`. Replace bare `toLocaleString()` calls with them.
- **The kit in an Inertia app: `@okjt/inertia`** (R3, new package,
  generalised from Tena-host's bridge). `npm i @okjt/inertia
  react-router-dom`, then wrap the kit in `<InertiaRouter>` inside your
  Inertia layout: every kit `Link`, `NavLink` and `useNavigate` makes an
  Inertia visit, a `#section` on the same page stays on the page, and links
  to other sites stay plain links. See its README. **Tena-host**: replace the
  `<Router location navigator>` in `V2Site.jsx` with `<InertiaRouter>` and
  delete `useInertiaLocation` and `navigate` there (your `v2Link` stays).
- **React 18: sign-in fields** (dashboard, a fix). `AuthField` didn't
  forward its ref, so on React 18 the kit's `SignInPage` never registered
  its email and password fields and Sign in did nothing. Nothing to do; the
  kit's tests now run on React 18 as well as 19.
- **Projects with their own tabbed dialog**: TFE `TfeModal`, Tena-host
  `TabbedModal`, Naoa `TwoPaneDialog` (keeps its two panes; use `tabs` where
  it only switches sections), Najenga's own `Modal`. Each moves to `Modal`
  in its own consumer PR, with screenshots.

## 0.9 → 0.10 (dashboard 0.10.0, laravel-kit 0.10.0, create-okjt-app 0.1.9)

Raise your ranges: `npm i @okjt/dashboard@^0.10.0` and `composer require
okjt/laravel-kit:^0.10.0`. `@okjt/ui` and `@okjt/site` stay at 0.5 and 0.3.

- **Reset links (laravel-kit), check this one.** The emailed reset link
  used to go to `{app.frontend_url}{path}/{token}` always, and Laravel's
  `frontend_url` defaults to `http://localhost:3000`. Now, by default, it
  goes there only when your app has no `password.reset` route; with one,
  Laravel's own link to it is used. Set
  `okjt.auth.password_reset.link_to_app` to `true` to always link to the
  app (an app on another origin), or `false` to always leave it to Laravel.
  Naoa (no `password.reset` route): unchanged. Najenga (its own route at the
  same path): the link now comes from its route on its own host instead of
  `FRONTEND_URL`. TFE and Tena-host: links stop pointing at localhost.
- **`AdminDataTable`** (`import AdminDataTable from '@okjt/dashboard/table'`,
  needs `npm i @tanstack/react-table`), from Tena-host: a table from `lg`
  and one card per row below it, with search, sorting, client or server
  paging (`serverPagination` + `onPageChange`), selection (`selectedIds` to
  control it), `rowActions` and "View details" (`detailTitle`; columns with
  `meta.detailOnly` show only there; `meta.label` names a column on the
  cards). `translate` passes labels through a project's own wording.

## 0.8 → 0.9 (ui 0.5.0, site 0.3.0, dashboard 0.9.0, create-okjt-app 0.1.8)

More of R2. Nothing changes on screen unless you use the new options. Raise
your ranges together (dashboard 0.9 needs ui 0.5; with ui left at 0.4 npm
nests a second copy): `npm i @okjt/ui@^0.5.0 @okjt/site@^0.3.0
@okjt/dashboard@^0.9.0`. `okjt/laravel-kit`'s v0.9.0 tag is the same code as
v0.8.0.

- **A floor for small text**: `theme: { type: { minText: '12px' } }` in
  `okjt.config.js`, then `npm run theme`. The kit's 9 to 11 px labels (36 of
  them, in all three packages) never draw smaller. Tena-host: set it to
  `'12px'` and delete the `.v2-site .text-\[11px\]` rule in `V2Site.css`.
- **A contrast check**: `okjt-theme --check-contrast` checks every
  text/background pair the kit draws (body on the page, links on cards,
  white on accent buttons, filled controls, ...) against WCAG AA, for the
  public pages and, with `theme.dashboard`, the dashboard. It exits 1 if a
  pair is too faint. Add your own pairs in `theme.contrastPairs` (and
  `theme.dashboard.contrastPairs`): `[what, text, background, minimum]`,
  where a colour is a token (`'body'`, `'tone-500'`), a token over the
  background (`'accent/15'`) or a colour (`'#ffffff'`). In your own tests:
  `import { checkContrast, contrastRatio } from '@okjt/ui/contrast'`.
  Add `"check:contrast": "okjt-theme --check-contrast"` to your scripts
  (new projects have it). Today it reports pairs below AA in Naoa (public
  pages), Najenga (dashboard) and okjt-app; see the plan.
- **`useAdminAction` without a Query client**: on a page or in a test with
  no `QueryClientProvider`, the action runs and nothing is refetched.
  `refreshHistory: false` skips refetching the kit's version history; set it
  for every action with `componentDefaults: { AdminAction: { refreshHistory:
  false } }` in `DashboardProvider` (Najenga, whose history is its own).

## 0.7 → 0.8 (dashboard 0.8.0, laravel-kit 0.8.0, create-okjt-app 0.1.7)

More of R2. Nothing changes on screen unless you use the new pieces. Raise
your ranges: `npm i @okjt/dashboard@^0.8.0` and `composer require
okjt/laravel-kit:^0.8.0`. `@okjt/ui` stays at 0.4.

- **`useFilteredItems(items, { searchQuery, searchFields, where, sortFn, filterFn })`**:
  search chosen fields, keep items whose fields equal values (`where:
  { project_id }`, compared as text, empty values ignored), and sort. The
  positional form `(items, searchQuery, filterFn)` works as before.
- **`TwoPaneForm`** and **`TwoPaneDialog`** (and `FieldError`), from Naoa: long
  forms in two panes, with a check as each field is left, a draft for new
  entries and a final "Check details". Naoa: delete your copies and import
  them from `@okjt/dashboard`; the markup is the same.
- **The glass toolbar on phones**, from Naoa:
  `import '@okjt/dashboard/toolbar-glass.css'` and call
  `useGlassToolbar({ storageKey })` in the dashboard. Colours are
  `--okjt-toolbar-glass-bg`, `--okjt-toolbar-solid-bg`,
  `--okjt-toolbar-glass-border` and `--okjt-toolbar-glass-shadow` (defaults:
  Naoa's warm white). Naoa: delete `useMobileToolbar` and the phone-toolbar
  rules in `index.css`, and pass `storageKey: 'naoa-toolbar-solid'`.
- **laravel-kit `Messages`**: a message missing from your published
  `config/okjt.php` now falls back to the kit's wording, so new messages
  reach projects with their own list. Yours still wins where you have one.

## 0.6 → 0.7 (dashboard 0.7.0, create-okjt-app 0.1.6)

Room in the bell and the tour for a project to draw its own (R2, option B,
step two). Raise your range: `npm i @okjt/dashboard@^0.7.0`. `@okjt/ui`
stays at 0.4; `okjt/laravel-kit`'s v0.7.0 tag is the same code as v0.5.0.

Two small behaviour changes, no change in how anything looks:

- **The bell closes on a click outside it and on Escape.** It never did.
- **→ in the tour stops at the last step.** It used to finish the tour,
  which a stray key press could do; finishing is the card's own button.

New, all optional:

- **`useNotifications({ listPath, markAllPath, markOnePath, map })`**: the
  bell's behaviour on its own (fetched on mount and every 30 seconds;
  `markRead(id)`, `markAllRead()`, `refresh()`, `notifications`,
  `unreadCount`).
- **`NotificationsBell`**: `markOnePath` (`'/notifications/:id/read'`, or a
  function of the id), and `renderButton` / `renderPanel` to draw your own
  bell on the kit's behaviour (`{ open, toggle, close, unreadCount,
  notifications, markRead, markAllRead, refresh }`).
- **`AdminTutorial`**: `render` draws the whole tour yourself (overlay,
  spotlight, card) from `{ step, index, count, rect, next, back, finish }`,
  rendered into `document.body`; `scrollIntoView={false}` leaves the page
  where it is.

## 0.5 → 0.6 (ui 0.4.0, dashboard 0.6.0, create-okjt-app 0.1.5)

Style options, so a project whose dialogs and fields look different from the
kit's can use the kit's anyway (R2, option B). Nothing changes on screen
unless you use them. Raise your ranges: `npm i @okjt/ui@^0.4.0
@okjt/dashboard@^0.6.0`. `okjt/laravel-kit` has no changes (its v0.6.0 tag is
the same code as v0.5.0).

- **Fields' base classes**: `AdminInput`, `AdminSelect` and `AdminTextarea`
  take your project's classes in place of the kit's, set once in
  DashboardProvider:
  ```js
  componentDefaults: { Field: { classNames: { input: '…', select: '…', textarea: '…' } } }
  ```
  or per field with `baseClassName`. `className` and the error border still
  apply after them.
- **`Modal`**: `overlayClassName` (how the dialog sits on the page),
  `backdropClassName`, and `classNames: { panel, body }`, each replacing the
  kit's classes. For dialogs that draw their own header, close button and
  footer as the content (`showClose={false}`), while the kit keeps the
  backdrop, Escape, focus and scroll lock.
- **`@okjt/ui/helpers`**: `installChunkReload` and its helpers, importable
  without React or toasts (`import { installChunkReload } from
  '@okjt/ui/helpers'`). For apps without `react-hot-toast`, such as Inertia
  apps.

## 0.4 → 0.5 (ui 0.3.0, dashboard 0.5.0, laravel-kit 0.5.0, create-okjt-app 0.1.4)

Release R1 of the consolidation plan (`CONSOLIDATION_PLAN.md`). Nothing
changes on screen or in a response unless you use the new options. You have to
raise your version ranges yourself, because in 0.x `^0.4.0` does not install 0.5:

1. `npm i @okjt/ui@^0.3.0 @okjt/dashboard@^0.5.0` and
   `composer require okjt/laravel-kit:^0.5.0`, then regenerate the theme
   (`npx okjt-theme`): it gains four colours at their defaults, and nothing
   on screen changes. **`@okjt/site` 0.2.0 isn't on npm yet** (it has no
   Trusted Publisher); stay on `^0.1` until it is, then see "site 0.1.0 →
   0.2.0" below.

New, all optional:

- **`installChunkReload()`** (`@okjt/ui`): call it once in `main.jsx`, before
  rendering. A tab left open across a deploy then reloads once into the new
  build instead of failing to open lazy pages. It replaces Naoa's
  `vite:preloadError` handler and naoa-dt's `utils/chunkReload.js`.
- **`Modal`**: `maxWidth` `6xl`, `7xl` and `full`; `showClose={false}` for
  content with its own close button; `closeable={false}` for a step that must
  be finished; `title`, `description` and `footer` make the panel a card (a
  header with the close button, a body that scrolls, a footer that stays put);
  `className` for the panel. Keyboard focus now moves into an open modal (its
  autofocus field, else its first control), stays inside on Tab, and goes back
  to what had it when it closes.
- **`NotificationsBell`**: `listPath`, `markAllPath` and `map` (turns one of
  your API's items into `{ id, title, message, link, icon, read_at,
  created_at }`), for an app with its own notifications API, such as Laravel
  database notifications.
- **`AdminTutorial`**: `open` (the app decides when it shows and remembers who
  has finished; nothing goes in localStorage), `skipMissing` (leaves out steps
  whose element isn't on screen), a step's `selector` instead of an element
  id, and ←, → and Escape. Its card is a dialog named by the step's title.
- **`ContextMenu`**: items may say `onClick` as well as `onSelect`. In
  development an item with neither logs a warning. Focus goes back to whatever
  opened the menu when it closes, so adapters that did this themselves (Najenga's)
  can stop.
- **`AdminInput`, `AdminSelect`, `AdminTextarea`**: take a `ref`; `bare`
  renders the control alone; background and text colour come from
  `--okjt-field-bg` and `--okjt-field-text` (default: transparent and
  inherit). A dark dashboard using `@tailwindcss/forms` sets them, e.g.
  `.admin-theme { --okjt-field-bg: #1c1c1c; --okjt-field-text: #f2f2f2; }`.
- **Unsaved changes**: every `useUnsavedChangesGuard` reports to one page-wide
  record. `<UnsavedChangesStatus />` without `dirty` shows its chip whenever
  anything is unsaved (passing `dirty` works as before). For navigation the
  guard can't see: `useGuardedNavigate()` (asks before a `navigate()` call)
  and `confirmLeave()` (for another router's visits, e.g. an Inertia-style
  router's `before` event). After saving, call `allowNextNavigation()` before
  redirecting. Also exported: `useHasUnsavedChanges()`, `hasUnsavedChanges()`.
  The browser's Back button is still not caught (react-router needs a data
  router for that).
- **`Okjt\Kit\Http\Middleware\SecurityHeaders`**: append it in
  `bootstrap/app.php` and delete your own. The defaults are Naoa's headers
  exactly. Add sources with `okjt.security_headers.csp_extra`
  (naoa-dt: `['connect-src' => ['data:', 'blob:']]`).
- **Passkeys**: an unexpected failure (a stored key that no longer decrypts,
  a database error) now answers 422 with `okjt.messages.passkey_failed`, and
  the cause is logged. If your published `config/okjt.php` has its own
  `messages`, add `passkey_failed` to change the wording; otherwise the kit's
  wording is used.

## site 0.1.0 → 0.2.0 (with @okjt/ui 0.2.2): dark public pages

Also `@okjt/dashboard` 0.4.1 (nothing to change): presence isn't asked for
without the kit's `api`; the sign-in card's border and the floating
toolbar's glass, border and shadow can be set in CSS (`--okjt-toolbar-bg`,
`--okjt-toolbar-border`, `--okjt-shadow`) for dark dashboards.

1. `npm i @okjt/site@^0.2.0 @okjt/ui@^0.2.2`
2. **Regenerate the theme** (`npx okjt-theme`): the public pages now use two
   new colours, `onInk`, `panel`, `fill` and `fillHover`. Skipping this leaves the dark buttons'
   text and the footer panel without a colour.

Shadows on the public pages are tinted with `--okjt-shadow` (CSS, default
`ink`); dark pages set it to black in their CSS.

Nothing changes on screen unless you set them: `onInk` defaults to white and
`panel` to `ink`, `fill` (dark buttons, the chosen tab or chip) to `ink` and `fillHover` to `body`, and cards, pills and menus that were white are now
`surface` (default white). For dark public pages, swap the light and dark
tokens (`paper`/`tint` dark, `ink`/`body` light), set `surface` to the card
colour, `onInk` to a dark colour and `panel` to a dark one. OKJTech's own
site (`okjt-app/web`) does this.

## 0.3.0 → 0.4.0 (dashboard 0.4.0, ui 0.2.1, laravel-kit 0.4.0, create-okjt-app 0.1.3)

Upgrade both together: the server's two-step sign-in changed.

1. `npm i @okjt/dashboard@^0.4.0 @okjt/ui@^0.2.1` and `composer require okjt/laravel-kit:^0.4.0`
2. `php artisan migrate`: the kit's `login_codes` table (skipped where the
   app already has one).
3. **Breaking: two-step sign-in needs the challenge.** `/login` (and an
   emailed code, a passkey, Google, an email link) now answers a two-step
   person with `{ requires_2fa, email, challenge }`; `/verify-2fa` takes
   `{ challenge, code }`. A code with an email address alone no longer
   signs anyone in. The kit's SignInPage and GoogleCallbackPage pass the
   challenge for you; your own calls use `verify2fa(challenge, code)`.
4. Wrong passwords are now throttled per address (5 a minute,
   `okjt.auth.throttle`); the wording is `okjt.messages.bad_credentials`.

New, all optional:

- **Session mode** (`okjt.auth.mode = 'session'`, and
  `<AuthProvider mode="session">`): sign in with Laravel's session cookie
  instead of a bearer token, for an app on the API's own origin. Put the
  auth routes on the `web` middleware. `initialUser` skips asking `/user`.
- **Sign in with an emailed code**: LoginCodeController (`/login-code`,
  `/login-code/verify`), and `emailCode` on SignInPage. Send your own email
  with `okjt.auth.login_codes.notification`.
- **Forgotten passwords**: PasswordResetController (`/forgot-password`,
  `/reset-password`), ForgotPasswordPage and ResetPasswordPage. The emailed
  link opens `{app.frontend_url}{okjt.auth.password_reset.path}/{token}`.
- **Confirming the password**: ConfirmPasswordController
  (`/confirm-password`, `/confirmed-password-status`), ConfirmPasswordPage.
- **Recovery codes** for two-step sign-in: handed out when it's turned on,
  `GET`/`POST /2fa/recovery-codes`, and accepted at the second step
  ("Use a recovery code instead").
- SignInPage: `remember`, `status`, `passkey` (false, or your own button),
  `labels`, `emailAutoComplete`.
- `okjt.auth.two_factor.secrets_encrypted`: secrets kept as Laravel Fortify
  keeps them (an app moving from Fortify keeps everyone's two-step sign-in).
- `okjt.auth.verified_to_sign_in` (default true): false lets people sign in
  before verifying their address.
- **The bold look** (`componentDefaults` in DashboardProvider, e.g.
  `{ SidePanel: { variant: 'bold' } }`) for EmptyState, the side panel, the
  floating toolbar, summary cards, page layout and hero; **icons by name**
  (`iconFor` in DashboardProvider, DashboardIcon); `shell.menuNewsDot`;
  `countActiveFilterLists`.

Nothing changes on screen unless you ask for it. Naoa's dashboard and its
sign-in page were compared element by element: no differences, except the
new "Use a recovery code instead" link at the two-step step.

## Dashboard 0.2.2 → 0.3.0 (with @okjt/ui 0.1 → 0.2)

Nothing changes on screen unless you ask for it. Naoa's dashboard was compared
element by element (21 pages and the share and history panels): no
differences.

1. `npm i @okjt/dashboard@^0.3.0 @okjt/ui@^0.2.0`
2. **Regenerate the theme** (`npx okjt-theme`, or `npm run theme`): the kit's
   components now use two new colours, `surface` and `contrast`, and the theme
   file must define them. Skipping this leaves cards and menus transparent.
   Apps made by create-okjt-app do it before every `dev` and `build`.

New, all optional:

- **Colours** `surface` (cards, panels, menus, dialogs; default white) and
  `contrast` (what hovers shade toward; default black).
- **`theme.dashboard`**: the colours again, for the dashboard only — e.g. a
  dark dashboard beside light public pages. Any token may be left out;
  `colorScheme: 'dark'` makes native controls (date pickers, scrollbars) dark.
- **Shell options** (`shell` in DashboardProvider): `sidebarWidth`,
  `collapsible` (a rail of icons on wide screens, remembered) with
  `railWidth`; `headerActions` (`'online'`, `'share'`, `'history'`, `'tour'`
  or your own components, in order); `HeaderStart` and `Search` slots;
  your own `HistoryDrawer` and `ShareModal`; `MenuIcon`; and classes for every
  part of the frame (`sidebarClass`, `logoBoxClass`, `navClass`,
  `navItemClass`, `navActiveClass`, `navIdleClass`, `navLabelClass`,
  `navTitleClass`, `headerClass`, `headerStartClass`, `headerEndClass`,
  `menuButtonClass`, `headerButtonClass`, `mainClass`). See
  DashboardProvider.jsx.
- `<main>` has `id="main-content"`, for a skip link.

## 0.2.1 → 0.2.2

`okjt/laravel-kit` v0.2.2, `@okjt/dashboard` 0.2.2, `create-okjt-app` 0.1.1.

**Email verification links are signed.** The link used to prove an address
with the hash of the address alone, which anyone who knew a user's id and
email could compute. It now also carries an expiry and a signature made with
the app key (`Okjt\Kit\Auth\VerificationLink`), and
`EmailVerificationController` refuses a link without a valid one (403; an
expired link answers `reason: expired`). Links last
`okjt.auth.verify_minutes` (a day).

* Send the kit's email from the user model (or extend it):
  ```php
  public function sendEmailVerificationNotification(): void
  {
      $this->notify(new \Okjt\Kit\Auth\VerifyEmail);
  }
  ```
* `@okjt/dashboard`'s `VerifyEmailPage` sends the new parts; update both
  packages together.
* Links emailed before the upgrade stop working: the person signs in and asks
  for a new one.
* Tests that posted `{ id, hash: sha1(email) }` need a real link's parts
  (`VerificationLink::for($user)`).

## 0.2.0 → 0.2.1

`@okjt/dashboard` 0.2.1. The page title, its icon box, summary-card and
toolbar shadows and the bell's dot follow the theme (they had Naoa's colours
written in; the values are the same for Naoa). The sign-in fields' three
copper tones follow the theme too, unless the app sets them in its CSS:

```css
:root {
  --okjt-auth-glow: #D08A5E;        /* where the sign-in button's gradient ends */
  --okjt-auth-focus: #C49274;       /* a focused field's border and ring */
  --okjt-auth-placeholder: #B8A898; /* placeholders */
}
```

`AdminTutorial` with no steps no longer breaks the page.

## 0.1 → 0.2

`@okjt/dashboard` 0.2.0 and `okjt/laravel-kit` v0.2.0. Nothing is removed or
renamed; everything new is opt-in.

**Server (`okjt/laravel-kit`)**

* New: Google sign-in and passkeys, backups, the console and its audit log,
  accounts and teams, and billing. See the README for each.
* Laravel merges a package's config only at the top level. If your
  `config/okjt.php` has its own `messages` or `auth` section, copy the new
  keys from the kit's `config/okjt.php` into it:
  * `messages`: `sign_in_expired`, `account_not_found`, `confirm_address`,
    `team_owners_only`, `no_account`, `plan_limit`, `trial_limit`;
  * `auth`: `new_user_name`, `social`.
  New sections (`backups`, `console`, `accounts`, `billing`) come from the
  kit unless you override them.
* New tables, only if you use those parts:
  `php artisan vendor:publish --tag=okjt-migrations` then `php artisan migrate`
  (console audit log, accounts, billing). Each skips tables you already have.
* `backups:create` and `backups:verify` now come from the kit; delete your own
  commands with those names.
* `AUTO_BACKUPS` is read as `okjt.backups.auto`.

**Client (`@okjt/dashboard`)**

* New: the shell's account menu (`AccountMenu`), the sign-in pages
  (`AuthLayout`, `SignInPage`, `GoogleCallbackPage`, `VerifyEmailPage`,
  `AcceptInvitePage`), the passkey client, and `signedIn(result)` on
  `useAuth()`.
* `SignInPage` needs `react-hook-form` (a new peer dependency).
