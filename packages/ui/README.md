# @okjt/ui

Theme tokens and shared building blocks for OKJTech sites and dashboards. A project sets its colours and
fonts once, in `okjt.config.js`; the kit's pages and components use them by
name (`text-ink`, `bg-accent`, `border-tone-200`, `font-display`).

## Use it

```bash
npm i -D @okjt/ui
```

`okjt.config.js`, at the app's root:

```js
export default {
  theme: {
    colors: {
      ink: '#2B221C', inkDeep: '#1F1813', body: '#4A3F35', soft: '#6B5D52', muted: '#8B7B6B', faint: '#A68B76',
      accent: '#A67B5B', accentStrong: '#A06A47', accentDark: '#8B5E3C', accentSoft: '#C8A68E',
      line: '#E8DDD3', lineStrong: '#D9CBBE', tint: '#F3EDE7', paper: '#FBF8F5', paperWarm: '#FAF7F2',
      positive: '#7C8B6A', positiveDark: '#56634A',
      tone: 'stone', // or 'slate', 'gray', 'zinc', 'neutral', or { 50: …, 100: …, …, 950: … }
    },
    fonts: { sans: "'Lato', sans-serif", display: "'Manrope Variable', 'Lato', sans-serif" },
  },
};
```

Generate the theme, and import it straight after Tailwind:

```bash
npx okjt-theme            # writes src/okjt-theme.css
npx okjt-theme --check    # in CI: fails if the file is out of date
```

```css
@import "tailwindcss";
@import "./okjt-theme.css";
```

A missing or misspelt token fails `okjt-theme` with its name, instead of
rendering as no colour at all.

## The tokens

| Token | For |
|---|---|
| `ink`, `inkDeep` | Headlines, the darkest text, dark buttons; darker panels and footers |
| `body`, `soft`, `muted`, `faint` | Body text, secondary text, hints and captions, the lightest readable text |
| `accent`, `accentStrong`, `accentDark`, `accentSoft` | The brand colour, its hover, its pressed state, its decorative use |
| `line`, `lineStrong` | Borders and dividers; borders that must show |
| `tint`, `paper`, `paperWarm` | The palest coloured surface; the page; a second off-white |
| `positive`, `positiveDark` | Confirmations; positive text on pale surfaces |
| `surface`, `contrast`, `action` (optional) | Cards, panels, menus (white); what hovers shade toward (black); solid action buttons (accent) |
| `onAccent` (optional) | Text on accent fills: the secondary button, the current step, an active filter (white). Set it dark in a mode whose accent is light |
| `accentOnFill` (optional) | The accent on a filled card or control (`accentSoft`; set it in a dark mode whose `fill` is light) |
| `onInk`, `panel` (optional) | Text on filled controls (white); dark panels with light text, like the footer (`ink`) |
| `fill`, `fillHover` (optional) | Filled controls: dark buttons, the chosen tab or chip (`ink`), and their hover (`body`) |
| `tone-50` … `tone-950` | The grey ramp, step for step like Tailwind's |

Status colours (errors, warnings, success badges) stay Tailwind's red, amber
and green.

## Dark mode and light mode

Browsers have started repainting pages in colours of their own: Safari's
Adaptive Dark Mode (iOS 27) and Chrome's Auto Dark Mode darken a light page
whose owner hasn't said what its colours are for. The kit lets a project say
so, and give its own colours for the other mode.

**Keep the page as it is** (a light site that should stay light):

```js
theme: { colors: { … }, colorScheme: 'only light' }   // or 'only dark'
```

`colorScheme` is written as CSS `color-scheme` on `:root`; `only` tells the
browser not to recolour the page. (`'light'` and `'dark'` are accepted too:
native controls follow them, but the browser may still recolour.)

**Give the page a second mode**: the same tokens again, for the other mode.
A light theme sets `dark`, a dark theme sets `light` (and `colorScheme: 'dark'`):

```js
theme: {
  colors: { … },                 // the light page
  dark: {
    colors: { paper: '#14110d', surface: '#1f1a14', ink: '#faf5e8', body: '#dcc89a', … },
    contrastPairs: [],           // optional: pairs only this mode draws
  },
  followSystem: true,            // default: dark on devices set to dark
}
```

Tokens the mode leaves out keep their value. The mode shows on devices set to
it (`followSystem: false`: only when the visitor asks), and a visitor's choice
wins either way. Each mode declares `color-scheme: only <mode>`, so the
browser shows the project's colours and adds none of its own. A
`theme.dashboard` keeps its own colours in both modes, unless it has the other
mode too:

```js
dashboard: {
  colors: { … },                 // the dashboard, in the page's first mode
  dark: { colors: { … } },       // and in the other, over theme.dark; `true` for theme.dark as it is
  controls: 'pill',              // the two button designs, on the dashboard only
}
```

Put the head lines in the page's `<head>`, before the stylesheets (in
`index.html`, or the Blade layout for Inertia):

```bash
npx okjt-theme --head   # prints a color-scheme meta tag and a one-line script
```

The script puts a visitor's saved choice on `<html>` before the first paint,
so the page never flashes the other mode. Then let visitors switch:

```jsx
import { ThemeToggle, useColorMode } from '@okjt/ui';

<ThemeToggle />                      // a moon in light mode, a sun in dark
const { mode, choice, setMode, toggle } = useColorMode();
setMode(null);                       // forget the choice: back to the default
```

On the public pages, give both to `site` (`themeToggle: ThemeToggle,
useColorMode`) and the top bar shows the toggle (see @okjt/site).

`npx okjt-theme --check-contrast` checks the second mode too. Colours a
project writes in its own CSS (`#hex` rather than a token) don't change with
the mode: move them to tokens, or give them a `[data-theme="dark"]` rule.

## Soft cards

The dashboard's cards are lifted softly off the page. `cards: 'flat'` in `theme` leaves them flat, with a hairline:

```js
theme: { colors: { … }, cards: 'flat' }
```

On light colours each card gets a soft shadow in the theme's own ink and accent, never black. On dark ones,
where a shadow can't be seen, it is a little lighter than `surface`, with a thin line around it
and between its rows. Each mode and
`theme.dashboard` get the one their colours call for. A card inside a card, or in a dialog, stays flat. With `glass.css`
a card keeps the glass and gets the shadow. Run `okjt-theme` after setting it. Give a card of your own the class `okjt-panel` to match; change
the look with `--okjt-card-shadow`, `--okjt-card-surface` and `--okjt-card-line`.

## Drawings

Side panels and dialogs have a faint contour drawing in the accent: at the panel's foot, and beside a dialog's title.
It is decoration, under the words and not printed. `theme.drawings: false` leaves it out; `--okjt-drawing` is its colour.

## Proving a styling change changed nothing

`tools/style-snapshot.mjs` records the computed colours and fonts of every
visible element of a page in a Playwright test, and compares two recordings.
Colours compare as the pixels they paint, so `#A67B5B` and
`var(--color-accent)` are equal.

```js
import { captureStyles } from '@okjt/ui/tools/style-snapshot';
await writeFile(`${dir}/${name}.json`, JSON.stringify(await captureStyles(page)));
```

```bash
node node_modules/@okjt/ui/tools/style-snapshot.mjs compare before/ after/
```

## Building blocks (React)

| Export | What it is |
|---|---|
| `Badge` | A status or tag: the outlined shape with a small line in the status's colour (`tone`) |
| `labelCase` | A label in Title Case; the kit never uses capitals |
| `SearchPalette`, `SearchButton`, `useSearchKeys` (from `@okjt/ui/search`) | The search window, its button and its keys. `site.search` and `shell.search` use them |
| `Button`, `buttonClass` | The one button: `primary`, `secondary`, `danger`; `edit` or `action` hide it for viewers |
| `DIALOG` | How every dialog looks, as classes, for one you draw yourself: a white card with dark words on every page, no lines inside (`theme.dialog.colors` changes its colours). Also `@okjt/ui/dialog`, without the rest |
| `Modal`, `Overlay`, `PortalWhen` | Dialogs and the layer under them. `Modal` takes `tabs`, a `footer` per tab, `fixedHeight` and `sheet` (a bottom sheet on phones) |
| `Meter` | How much of something is used and what makes it up, as a bar in parts or a `ring`: a budget's paid, due and left, a plan's limit |
| `SegmentedControl` | A row of options, one chosen, on one shared track whose fill glides to the next choice (`sliding={false}`: separate buttons) |
| `ArtCard`, `Artwork` | A card with a drawing (`ribbon`, `contours`, or `record` with a `seed`: a pattern of the record's own) in the theme's colours beside its words; `drift` moves it slowly under a pointer |
| `ThemeToggle`, `useColorMode` | Switch between the theme's light and dark colours (see Dark mode and light mode); also in `@okjt/ui/color-mode`, which needs only `react` and `lucide-react` |
| `ContextMenu`, `useDismiss` | A right-click or "more" menu; close on outside click or Escape |
| `Skeleton`, `CardSkeleton`, `TimelineSkeleton`, `MessageSkeleton`, `Loader`, `Spinner` | Loading states |
| `confirmAction`, `promptAction`, `notifySuccess`, `notifyError`, `notifyUndo`, `ConfirmHost`, `MessageHost` | Styled confirm and prompt dialogs (mount `ConfirmHost` once) and toasts (mount `MessageHost` once: top right, clear of a dialog's close button on a phone) |
| `undoable`, `useUndoableRemoval`, `scheduleUndoable` | Undo instead of "are you sure?": the item goes at once and the request is sent only when the 5 s Undo window closes |
| `StepFlow` | A numbered run of steps, `inline` in a wizard or `docked` at the bottom of a page; progress only when there is some |
| `formatNumber`, `formatDateTime`, `statusLabel`, `titleCase` | Numbers, dates and status words written the same way everywhere (locale pinned, en-US by default); also in `@okjt/ui/helpers` |
| `formatDay`, `formatTime`, `formatDayTime`, `formatMoney` | "5 Jan 2027", "14:05", "5 Jan 2027, 14:05" and "KES 15,000", the same whatever language the browser is set to. `month: 'long'`, `weekday`, `year: false`, `none` (what to print where there is no date), `locale`, `timeZone`; `currency`, `decimals`. A date without a time keeps its calendar day everywhere. Also in `@okjt/ui/helpers` |
| `PermissionsProvider`, `usePermissions`, `useVisibleActions` | What the signed-in person may do: `{ role, isOwner, canEdit }`; everything allowed outside a provider |

Peer dependencies for these (not for the theme command): `react`,
`react-dom`, `framer-motion`, `lucide-react`, `react-hot-toast`. Add
`@source "../node_modules/@okjt/ui/dist";` after the theme import so Tailwind
sees their classes.
