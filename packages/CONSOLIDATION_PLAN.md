# OKJT kit: consolidation plan (Phase 7)

Status: **approved** (2026-11-15), with the recommendations in section 7. R1's kit
changes are built (kit 0.5); see R1 below.

Since the kit reached v0.4 (2 November), the projects have kept moving: bugs
fixed, pages reworked for phones, and whole features added (M-Pesa, privacy,
media libraries, installable sites). Most of that work happened inside one
project, so the others don't get it. Some of it repeats work another project
already did. This plan lists what should move into the shared packages, what
stays where it is, and the order to do it in. The goal is that a fix or feature
built once reaches Naoa, Najenga, Tena-host, TFE, naoa-dt, okjt-app and every
project `create-okjt-app` makes later.

Read on 2026-11-15, at: OKJT `ed2d1f6`, Naoa `e0a8045`, Najenga `eb8f951`,
Tena-host `98f457d`, TFE `0148216`, naoa-dt `5957b2b`.

---

## 1. Where each project stands

| Project | Stack | Kit it uses | How much of the UI is the kit |
|---|---|---|---|
| **Naoa** | Laravel 12 API + React 19 SPA, Tailwind 4 | site `^0.1`, dashboard `^0.4`, ui `^0.2.1`, laravel-kit `^0.4` | Public pages, dashboard frame, sign-in, collaboration. The kit came from here. |
| **Najenga** | Laravel 12 + React 19 SPA (`frontend/`), Tailwind 4 | the same versions | Public pages, shell, page layout, toolbar, list and side panels, sign-in. Still has its own copies of about 15 kit pieces (`docs/plan-kit-6d.md`). |
| **okjt-app** | Laravel 11 API + React SPA | `file:` links to `packages/` | Public site and admin, always on the kit's latest commit. |
| **Tena-host** | Laravel 12 + **Inertia** + **React 18**, Tailwind 4 | site `^0.1`, ui `^0.2.1` | Only the v2 public pages, through its own Inertia ↔ React Router bridge (`Components/V2/V2Site.jsx`). Its dashboard is its own. |
| **TFE** | Laravel 12 + **Inertia** + React 19, **Tailwind 3** + Bootstrap utilities | none | None. It rebuilt Naoa's toolbar, side panel and Najenga's landing structure by hand, because the kit needs Tailwind 4 and react-router (`docs/meetings/2026-11-02-ux-review-plan.md`). |
| **naoa-dt** | Laravel 12 API + React 19 SPA, Tailwind 4 | none | None. It is the single-wedding app Naoa started as, so it still has its own copies of the 73 dashboard files that became the kit. |

Two things stand out:

* **The packages are behind the projects that use them.** `@okjt/site` 0.2.0
  is released, but Naoa, Najenga and Tena-host all ask for `^0.1.0`, and in
  0.x `^0.1.0` never installs 0.2. They won't get any `site` fix until each
  one raises its version range by hand.
* **Two of the six projects can't use the kit at all**, and a third can use
  only a sliver of it. The reason is how the kit is built (react-router
  imported directly in 22 modules; Tailwind 4 `@source`), not anything about
  those projects. Until that changes, their good work can't come back to the
  kit, and the kit's work can't reach them.

---

## 2. Rules for this phase

These are the rules `SPEC.md` already follows, kept for this phase:

1. **Nothing changes on screen unless the project asks for it.** A new look
   or behaviour is an option. Its default is what the kit does today. Each
   change is proven with `@okjt/ui/tools/style-snapshot.mjs` on Naoa's 41
   routes and Najenga's 50 pages, at 1280 and 390 px.
2. **New features start switched off** (the Tena-host and Naoa pattern).
   Anything involving payments, sign-in or personal data waits for Kevin's
   approval.
3. **One kit change per PR, and a release after each group.** A consumer
   update is a separate PR in that project, and it deletes the local copy the
   kit has replaced. A change a project has to make by hand bumps the
   version and gets an entry in `UPGRADING.md`.
4. **Lift, don't rewrite.** Take the version that has already been through
   tests and real users, plus its tests, and generalise only what is
   project-specific.

---

## 3. What was found, and where it goes

Priority: **P1** fixes a bug or a gap a project is blocked on. **P2** has been
built twice or more, or a second project needs it. **P3** is good to share,
but only one project needs it now.

### 3a. Bugs and gaps in pieces the kit already has

| # | Kit piece | Found in | Gap | P |
|---|---|---|---|---|
| G1 | `@okjt/ui` `Modal` | Najenga 6d | Widths stop at `5xl` (previews need `7xl`, and full screen). The close button can't be turned off, so a dialog with its own header shows two. No title, tabs or footer slots. | P1 |
| G2 | `@okjt/dashboard` `AdminInput` / `AdminSelect` / `AdminTextarea` | Najenga 6d | No background of their own, so `@tailwindcss/forms` turns them white on dark dashboards. No `ref` forwarding. Label and error are built in, with no way to use the field alone. | P1 |
| G3 | `useUnsavedChangesGuard` | Najenga 6d | Catches link clicks but not the router's own navigations. No "Unsaved changes" chip in the header. Najenga's version does both: lift it. | P1 |
| G4 | `useFilteredItems` | Najenga 6d | Searches every field. Can't limit to chosen fields, add a project filter or sort. Najenga's version does: lift it. | P2 |
| G5 | `ContextMenu` | Najenga #87 | Items must use `onSelect`. An item written with `onClick` silently does nothing, which is what broke Najenga's right-click menu. Accept `onClick` as another name for it, and warn in development about unknown keys. Also check that focus goes back to the button that opened the menu (Najenga's adapter still does this itself). | P1 |
| G6 | `NotificationsBell` | Najenga 6d.6 | Expects `{title, message, link, icon}` at the top level of each notification and only offers "mark all read". Laravel's database notifications keep those under `data`, and need marking one at a time. Add a `normalize` option and per-item marking. | P2 |
| G7 | `AdminTutorial` | Najenga 6d.6 | Finds steps only by id. Has no "open" state, doesn't skip steps whose element isn't on screen, and doesn't respond to arrow keys. | P2 |
| G8 | Text size | Tena-host `V2Site.css` | Small labels are 9 to 11 px, set in 35 places in the kit. Tena-host overrides them to 12 px, and TFE's accessibility tests would fail them too. Add a theme minimum (`type.minText`, default unchanged) and use it everywhere. | P2 |
| G9 | `PasskeyController` (laravel-kit) | TFE Sprint 48 | Catches nothing. If a stored passkey can't be decrypted (for example after an `APP_KEY` change), the request fails with a bare 500 and nothing in the log. TFE turns this into a 422 with a clear message and switches off the bad passkey. Bring that behaviour across, with TFE's test. | P1 |
| G10 | `useAdminAction` | Najenga 6d.5 | Every page test needs a TanStack Query client, and it always refreshes the history queries. Make both optional. | P3 |
| G11 | Version ranges | all | Consumers ask for `^0.1` / `^0.2.1`, which in 0.x misses 0.2 releases. Release a `1.0` once R1 and R2 have landed, so that caret ranges pick up later fixes by themselves. | P1 |

### 3b. Front-end pieces built in a project that belong in the kit

| # | What | Built in (and repeated in) | Goes to | P |
|---|---|---|---|---|
| F1 | **Reload once after a deploy** (when the browser asks for code files the new release has removed) | Naoa `main.jsx`; naoa-dt `utils/chunkReload.js` with tests | `@okjt/ui` `installChunkReload()`; create-app calls it | P1 |
| F2 | **One dialog with title, tabs, footer and a fixed height**, a bottom sheet you swipe down on phones, rendered at the top of the page (portalled) | TFE `TfeModal` (replaced six dialogs); Tena-host `TabbedModal`; Naoa `TwoPaneDialog`; Najenga's own `Modal` | `@okjt/ui` `Modal` v2. This is also the fix for G1. | P2 |
| F3 | **Long forms in two panes**: sections with progress, a check as each field is left, a draft for new entries, then "Check details" | Naoa `TwoPaneForm` (+ tests) | `@okjt/dashboard` `TwoPaneForm` | P2 |
| F4 | **Glass toolbar on phones**: hides as you scroll down, comes back as you scroll up, 44 px touch targets, and turns solid when the person asks for reduced transparency or the device struggles | Naoa `useMobileToolbar` + about 50 lines of `!important` and `:has()` overrides of the kit's toolbar in `index.css` | `AdminFloatingToolbar variant="glass"`. Naoa then deletes its overrides. | P2 |
| F5 | **Bottom tab bar on phones**: tabs picked from the sidebar's own items, so the two can't drift apart | TFE `TabBar` + `lib/dashboardTabs.js` | `@okjt/dashboard` `shell.tabBar` (off by default) | P3 |
| F6 | **Lists that become cards on phones**, with a "View details" dialog and per-row actions | Tena-host `DataTable` (`rowActions`, `detailTitle`, `meta.detailOnly`) | `AdminListPanel` options | P2 |
| F7 | **Undo instead of "are you sure?"** for things that can be taken back: the request is only sent once the 5-second Undo window closes | TFE `useUndoableRemoval` + `lib/undo` | `@okjt/ui` `undoable()` beside `confirmAction()` | P3 |
| F8 | **Step indicator**, inline in a wizard or docked at the bottom of a page, that shows progress only when there really is some | TFE `StepFlow` + `lib/stepFlow.js` (tests); the kit's `Journey` | `@okjt/site` / `@okjt/ui` `StepFlow` | P3 |
| F9 | **Skeleton while a page loads, and a cross-fade between pages** | TFE `PageTransition` + `lib/pageSkeleton.js` | `DashboardShell` option | P3 |
| F10 | **Pricing for 3 or 4 plans**, and a monthly/one-off price switch | Tena-host `V2Site.css` grid; Tena-host plan cards | `PricingSection` `columns` and `toggle` | P3 |
| F11 | **Labels and number formats the same everywhere**: status words in sentence case, numbers and dates in one fixed locale | TFE `statusLabel`, `formatNumber`, `formatDateTime` | `@okjt/ui` format helpers | P3 |
| F12 | **Contrast test** checking every text/background pair in the theme | Naoa `config/contrast.test.js` | `okjt-theme --check-contrast`; create-app runs it in CI | P2 |
| F13 | **Media picker** (pick an image already uploaded instead of uploading it again) | okjt-app `admin/Media.jsx`; TFE `MediaPicker` | `@okjt/dashboard` `MediaPicker`, used with S5 | P2 |
| F14 | **Grouped settings page** whose list of groups stays in view while you scroll | okjt-app `admin/Settings.jsx` (#43); Tena-host Admin → Settings | `@okjt/dashboard` `SettingsPage` | P3 |

### 3c. Server pieces built in a project that belong in `okjt/laravel-kit`

| # | What | Built in (and repeated in) | P |
|---|---|---|---|
| S1 | **Security headers and CSP**. Already in `SPEC.md`'s list but never moved. The two copies have drifted: naoa-dt allows `data:` and `blob:` connections, Naoa doesn't. | Naoa, naoa-dt `SecurityHeaders` | P1 |
| S2 | **On/off switches** for trying a feature before turning it on | Tena-host `Setting::getValue('…_enabled')` + Admin → Settings; Naoa "Phase 7, switched off"; TFE `SiteSetting` | P2 |
| S3 | **Clearing stale cookies after a domain change** (otherwise every login fails with 419 "Page Expired") | TFE `ForgetShadowedCookies` + test. Every project that moved from cPanel to the VPS can hit this. | P2 |
| S4 | **Front-end errors logged on the server**: page paths only, user id only, rate-limited, browser-extension noise dropped | TFE `lib/errorReporter` + `POST /client-errors` | P2 |
| S5 | **Images optimised on upload, plus a media library**: shrink to a maximum of 1920 px, re-encode at quality 82, record each upload as an asset, refuse SVG | TFE `MediaLibraryService`; naoa-dt #59 "optimise every image upload"; okjt-app media | P2 |
| S6 | **Editable site content**: site settings, page copy, the photos chosen for each page, FAQs, the contact form. In `SPEC.md`'s inventory, never built. Every project has written its own instead. | Naoa `SiteMedia` / `PageContent`; okjt-app `SiteSetting`; Tena-host `Services/Cms`; TFE `SiteSetting` + `LandingContent` | P2 |
| S7 | **Privacy**: a schedule for how long data is kept, requests to delete data, erasure | Naoa `Services/Privacy/Retention`, `ErasureRequest`, `PrivacyController` (wedding-specific parts stay in Naoa); Tena-host unsubscribe confirm | P2 |
| S8 | **M-Pesa**: STK push through Daraja with the callback checked, connecting M-Pesa from the admin, reading pasted M-Pesa and bank messages, a payment recorder | Five separate implementations: Naoa `Services/Payments` (StkPush, MessageParser, MessageReconciler); naoa-dt `MpesaService`; Tena-host `MpesaService` + `MpesaCallbackController` + `MpesaSettingsController`; Najenga (reads M-Pesa transfers on receipts); TFE (through Paystack mobile money) | P2, **needs Kevin** |
| S9 | **Installable site and web push**: manifest, offline page, a service worker that never caches pages, push notifications that carry no content | TFE PWA + `WebPushService` (no extra package needed) | P3 |
| S10 | **Asking for the password again before sensitive pages** (a recent password or passkey check) | TFE `RequireFreshPassword` + passkey confirm; the kit has `ConfirmPasswordController` but no middleware | P3 |

### 3d. Checks to share

TFE and Naoa each wrote tests that catch whole classes of bug. These go to
`@okjt/ui/tools`, and `create-okjt-app` puts them in a new project's CI:

* **Accessibility check** with axe on the main pages (TFE `tests/e2e/a11y.spec.js`).
* **Grids that overflow on phones**: a fixed-width `minmax()` minimum that pushes cards off the screen (TFE `gridOverflow.test.mjs`).
* **Image paths that don't exist on disk** (TFE `assetLiterals.test.mjs`).
* **What lands in which code bundle**, so heavy libraries stay out of the first download (TFE `bundleBoundaries.test.mjs`).
* **Contrast** (F12).

### 3e. Stays in the project

These are specific to one product, so they stay where they are: Naoa's
guests, invitations, seating, traditions, storefronts, document reading and
run-sheet; naoa-dt's polaroids and stories, check-in, ushers, programme and
guest tour; Najenga's receipts, OCR, expense sheet and image annotator;
Tena-host's WiFi portal, UniFi, devices, property transfers and messaging;
TFE's tournaments, partners, stadium map, budget calculator and schools.
Wedding features naoa-dt has and Naoa lacks (check-in by QR, usher role, cash
gifts through Pay Bill) should move **into Naoa**, not into the kit.

---

## 4. Making the kit reachable from Tena-host, TFE and naoa-dt

### 4a. Inertia: let the project supply the router (recommended)

The kit imports `Link`, `NavLink`, `useLocation` and `useNavigate` from
react-router-dom in 22 modules. Two projects have worked around this, each in
its own way: Tena-host with a React Router bridge, Najenga with a small page
API (`Link`, `router`, `useForm`, `usePage`). The fix is to make navigation
something the project passes in:

* `SiteProvider` / `DashboardProvider` accept a `navigation` setting
  (`{ Link, NavLink, useLocation, navigate }`). If it's left out, react-router
  is used, as today.
* A new small package, `@okjt/inertia`, gives the Inertia version. It is
  generalised from Tena-host's bridge: Inertia visits between pages,
  `#section` links stay on the page, and links to other sites stay plain
  links.
* Tena-host then deletes its bridge, and can start using kit dashboard pieces
  one at a time (F2, F6 first, since it has its own versions of both). The
  kit already allows React 18 (`react >= 18`). Check this in CI with a
  React 18 test run.

### 4b. TFE and Tailwind 3: don't support it in the kit

Shipping a compiled stylesheet for Tailwind 3 projects would mean two ways
to style every component. Instead:

* TFE uses the parts that don't depend on Tailwind straight away: the helper
  functions and hooks (`installChunkReload`, `undoable`, the format helpers,
  `@okjt/inertia`) and every server package (`okjt/laravel-kit` S1 to S10
  work with Inertia apps too).
* Moving TFE's styles to Tailwind 4 is a separate TFE project, and should be
  scheduled on its own. Until then TFE **gives** to the kit (F2, F5, F7 to
  F9, F11, S3 to S5, S9, S10, and the checks), and its own copies stay.

### 4c. naoa-dt: decision needed

naoa-dt is the app Naoa grew from, still serving one wedding. There are two
ways forward:

* **(a) Rebuild it as a Naoa wedding.** First move its wedding features into
  Naoa (check-in, ushers, Pay Bill gifts, programme live updates, the guest
  tour). Then the wedding runs on Naoa and naoa-dt is archived. Best in the
  long run; costs most up front.
* **(b) Keep it separate, and move it onto the kit the way Naoa did (Phase
  1 to 4 steps).** Its 73 dashboard copies are replaced by kit pieces.

Recommendation: **(a)** once the wedding date has passed. Until then, only
take security and bug fixes (S1, F1) in naoa-dt, so the live event isn't put
at risk.

---

## 5. Releases, in order

Each release lists the projects that update after it and the copies they
delete. A box is ticked when its kit PR and every consumer PR are merged.

### R1: fixes and gaps (kit 0.5): about 1 week

- [x] G1 Modal widths, `showClose`, title and footer slots (the full tabbed dialog comes in R2)
- [x] G2 inputs: their own background, `ref` forwarding, can be used without label and error
- [x] G3 unsaved-changes guard lifted from Najenga
- [x] G5 ContextMenu `onClick` accepted as another name, development warning, focus check
- [x] G9 passkey errors answered and logged
- [x] F1 `installChunkReload()`
- [x] S1 `SecurityHeaders` with CSP from config
- [x] G6 `NotificationsBell` reads another API (`listPath`, `markAllPath`, `map`; marking one notification at a time is still open, R2) and G7 `AdminTutorial` (`open`, `skipMissing`, selectors, arrow keys), from OKJT#44, brought forward from R2
- [x] `Modal` keeps keyboard focus inside while open (from OKJT#44)
- [ ] Consumers: Naoa, Najenga, Tena-host move to `site ^0.2` and the R1 versions. Najenga finishes 6d.2 and 6d.3 and deletes `Modal`, `TextInput`, `SelectInput`, `TextArea` and its guard. Naoa and naoa-dt delete their chunk-reload code. Naoa deletes `SecurityHeaders`.
- Done when: style comparison shows no differences on Naoa and Najenga except the agreed ones; every suite passes.

**R1 result so far (2026-11-15).** The seven kit changes are on the branch, one
commit each, with tests (ui 21 → 35, dashboard 112 → 124, laravel-kit 64 → 72;
the new PHP tests fail on the old code). Versions: `@okjt/ui` 0.3.0,
`@okjt/dashboard` 0.5.0, `okjt/laravel-kit` v0.5.0, `create-okjt-app` 0.1.4
(which also stops asking for `@okjt/site ^0.1`). `UPGRADING.md` has the entry.

* G3, as built: every consumer uses `<BrowserRouter>`, where react-router can't
  hold a navigation (`useBlocker` needs a data router). So the guard became
  a page-wide record plus `confirmLeave()` / `useGuardedNavigate()`, which
  other routers' visits call. Najenga's Inertia-style shim will call it from its
  `before` event (its consumer PR). The browser's Back button is still not caught.
* G9, as built: the failing passkey is not switched off (TFE does that); a
  clear 422 and the logged cause were enough, without deleting anyone's data.
* Found on the way: Naoa's and Najenga's published `config/okjt.php` have their
  own `messages`, and config merges only at the top level, so every message
  the kit adds is missing for them. The passkey message falls back to the kit's
  wording. Later messages should do the same, or `Messages::get` should fall
  back to the kit's file (R2).
* Proof that nothing changes on screen, at the scale of this change: the
  components R1 touched (the four field types with and without an error, the
  default `Modal`, a `ContextMenu` with a header, separator and danger item),
  built with the kit before and after R1, under Tailwind 4 and Naoa's
  generated theme. Every element's computed styles were captured with
  `style-snapshot.mjs` at 1280 and 390 px. Result: **no differences**.
  Calibration: setting `--okjt-field-bg` / `--okjt-field-text` on the "after"
  build was reported on exactly the four fields. The full 41-route comparison
  runs in each consumer PR, as before.
  After OKJT#44 was merged in, the comparison was run again. **One difference**,
  intended: a Modal opened from the keyboard now moves focus to its first
  control, so the browser draws its focus ring on the close button.
  Opened with the mouse, nothing is drawn (checked: `:focus-visible` is false),
  and on close focus goes back to the button that opened it.
* OKJT#44, an earlier pull request for the same Najenga gaps, was merged into
  this release. #45's version was kept where the two overlapped. The fields'
  default background stays transparent, because #44's white would have
  changed Naoa's fields. #44 brought the Modal's focus handling, the bell's
  `listPath` / `markAllPath` / `map` (G6) and the tour's controlled mode,
  skipping and keys (G7).
* **Released 2026-11-15**: `@okjt/ui` 0.3.0, `@okjt/dashboard` 0.5.0,
  `create-okjt-app` 0.1.4 on npm; `okjt/laravel-kit` v0.5.0 on Packagist.
  **`@okjt/site` 0.2.0 did not publish**: it has no Trusted Publisher on
  npmjs.com (the token exchange answers "package not found"), so it has never
  left 0.1.0. Until it is set and the failed job re-run, `create-okjt-app`
  0.1.4 (which asks for `@okjt/site ^0.2.0`) can't install.
* Consumer updates: Najenga#89 (versions, the kit's guard, ContextMenu
  focus; screenshots identical to `main`), Najenga#90 (dialogs and fields on
  kit 0.6), Najenga#91 / Naoa#38 / Tena-host#108 (`@okjt/site` 0.2, which
  published once its Trusted Publisher was set), Tena-host#109
  (`installChunkReload` from `@okjt/ui/helpers`), Naoa#37 (versions, the kit's
  `SecurityHeaders` with a test pinning the headers, `installChunkReload()`),
  Tena-host#107 (`@okjt/ui` 0.3). okjt-app links `packages/`, nothing to do.
* Found during the consumer updates, for R2:
  * **`@okjt/ui`'s main entry needs `react-hot-toast`** even for a helper that
    doesn't use it (`feedback.js` is in the same entry). Tena-host has no
    toasts, so `import { installChunkReload } from '@okjt/ui'` fails its build.
    Add an entry for the helpers that need no React or toasts
    (`@okjt/ui/helpers`: `installChunkReload`, format helpers).
  * **`Modal` has no backdrop option.** Najenga's dialogs use a darker
    backdrop (`bg-black/80`) than the kit's (`bg-black/60`); add
    `backdropClassName`, passed to `Overlay`.
  * **Moving Najenga's dialogs, fields, bell and tour onto the kit's changes
    how they look.** The kit's own styles differ from Najenga's
    (padding, borders, focus rings, the dark gradient on tabbed dialogs). It
    needs either a decision to take the kit's look, or style options in the
    kit first. Waiting on that decision (Najenga `docs/plan-kit-6d.md`).

### R2: phones and forms (kit 0.6, then 1.0): about 2 weeks

- [x] F2 `Modal` v2 (kit 0.11: `tabs`, a `footer` per tab, `fixedHeight`, `sheet`; lifted from TFE's `TfeModal` with its tests). R3 is still being done by the TFE session (TFE `docs/proposals/okjt-kit-migration.md`); don't start them here.
- [x] F5 tab bar on phones (kit 0.11: `shell.tabBar`, lifted from TFE's `TabBar` + `lib/dashboardTabs.js` with its tests; brought forward from R6 because it came with F2)
- [x] F9 page skeleton (kit 0.11: `shell.pageSkeleton`, lifted from TFE's `PageTransition` / `PageSkeleton` / `lib/pageSkeleton.js` with its tests; brought forward from R6 with F2 and F5)
- [x] F7 undo instead of "are you sure?" (kit 0.11: `undoable`, `useUndoableRemoval`, `scheduleUndoable`; lifted from TFE's `lib/undo.js` + `useUndoableRemoval` with tests)
- [x] F8 `StepFlow` (kit 0.11, in `@okjt/ui`; lifted from TFE's `StepFlow` + `lib/stepFlow.js` with tests)
- [x] F11 format helpers (kit 0.11: `formatNumber`, `formatDateTime`, `statusLabel`, `titleCase` in `@okjt/ui` and `@okjt/ui/helpers`; lifted from TFE's `lib/utils.js` with tests)
- [x] F3 `TwoPaneForm` (kit 0.8, with `TwoPaneDialog`, lifted unchanged)
- [x] F4 glass toolbar (kit 0.8: `toolbar-glass.css` + `useGlassToolbar`; a stylesheet entry rather than a prop, because the look is media queries and `:has()` on the bar's wrapper)
- [x] F6 card view on phones and details dialog (kit 0.10: `AdminDataTable`, `@okjt/dashboard/table`, lifted from Tena-host's `DataTable`; not `AdminListPanel` options, see below)
- [x] F12 contrast check (kit 0.9: `okjt-theme --check-contrast`, `@okjt/ui/contrast`; create-app adds a `check:contrast` script and warns at creation rather than failing CI, see below)
- [x] G4 `useFilteredItems` options (kit 0.8)
- [x] Messages fallback in laravel-kit (kit 0.8; found in R1)
- [x] G8, G10 (kit 0.9: `theme.type.minText`; `useAdminAction` without a Query client, `refreshHistory`) (G6 and G7 landed in R1)
- [x] `@okjt/ui/helpers` entry (no React, no toasts) and `Modal` `backdropClassName` (found in R1's consumer updates). Kit 0.6.
- [x] Option B for Najenga (decided 2026-11-15: style options in the kit first, then Najenga switches with its screenshots unchanged). Kit 0.6: fields take a project's base classes (`componentDefaults.Field.classNames`, `baseClassName`); `Modal` takes `overlayClassName`, `backdropClassName`, `classNames.panel` / `body`, so Najenga's `Modal` becomes a wrapper drawing its own chrome on the kit's dialog. The defaults' class strings are asserted exactly in tests, so the markup of every existing dialog and field is unchanged.
- [x] Option B, second step: the bell and the tour. Kit 0.7: `useNotifications()` and `renderButton` / `renderPanel` / `markOnePath` on `NotificationsBell` (which also closes outside and on Escape now); `render` and `scrollIntoView` on `AdminTutorial` (→ stops at the last step). Najenga's `NotificationsDropdown` and `Tour` draw on them.
- [x] Consumers: Naoa deletes `TwoPaneForm`, `TwoPaneDialog`, `useMobileToolbar` and its toolbar CSS (Naoa#39). Najenga finishes 6d.4 (Najenga#93) and 6d.6 (Najenga#92).
- [ ] Consumers of 0.9: Najenga on the kit's `useAdminAction` with `refreshHistory: false` (6d.5); Tena-host sets `minText: '12px'` and deletes its 11px rule; each project adds `check:contrast`.

Notes from kit 0.11.1 (a fix, from TFE's partner dashboard):

* The sidebar marked every item whose path the page starts with, so on a
  ticketing partner's Sales page (`/partner/tickets/sales`) Tickets was
  current too. Now only the longest match (`sidebarActivePath`), with the
  same rule for which items can match, so a nav without nested paths is
  unchanged: Naoa's and Najenga's navs have no nested pair (checked), and
  the kit's own tests pass unchanged. The new test fails on 0.11.0 (both
  items marked).

Notes from kit 0.11:

* F2, as built: options on the existing `Modal` rather than a second dialog,
  so every dialog keeps its markup (the default class strings are asserted
  exactly). Lifted from TFE: `modalTabs.js` and `sheetDrag.js` with their
  node tests. Changed on the way: no `tabs` means no tab list (TFE always
  drew one, made up from the title); tabs run along the top under the title
  in the kit's look, not in TFE's side rail; icons are components or
  elements with no default; the footer on a sheet clears the iPhone home bar.
  Portalling was already done (`Overlay`).
* Proof that nothing changes on screen: the default, card (title,
  description, footer), not-closeable and 7xl dialogs, built with the kit
  before and after under Tailwind 4 and okjt-app's theme. `style-snapshot`
  at 1280 and 390 px: **no differences**. Calibration: changing the title's
  colour token on the "after" build was reported on exactly the two dialogs
  with a title. `style-snapshot` records colours and fonts, not spacing, so
  the 390 px screenshots were also compared pixel by pixel: identical.
* F5, as built: `shell.tabBar = { tabs, menu, label, className }`, tabs
  picked from `shell.nav` by path (TFE picks by route name; the kit's nav has
  none). The kit's tokens replace TFE's stylesheet (`public-tabbar.css`), so
  the default look is a light glass pill in the theme's surface colour; a
  dark dashboard passes `className`. Added on the way: the Menu tab (TFE's
  role sidebars passed one by hand), the sidebar's new-changes dot on a tab,
  and the floating toolbars (plain and bold) lifted above the bar. The
  accessible name is "Tabs", since the header's shortcuts are already
  "Quick links". Off by default: the shell with a floating toolbar, before
  and after, compared at 1280 and 390 px (styles and pixels): no difference.
* F9, as built: `shell.pageSkeleton`. In TFE the wait is an Inertia visit
  (router events); in the kit's react-router projects it is a lazy route, so
  the skeleton is the fallback of a Suspense boundary the shell puts inside
  its keyed page wrapper (a fresh boundary per page, so it shows even when
  the navigation runs in a transition). The cross-fade half was already in
  the kit (`PageContent`). Found on the way: without a boundary inside the
  shell, a lazy page suspends to the project's boundary above it and the
  whole dashboard (sidebar and header) is replaced by its fallback. The pure
  half is `skeletonShapes.js`: `pageSkeleton.js` beside `PageSkeleton.jsx`
  compile to names that differ only in case, which esbuild refuses. Off by
  default: same before/after comparison as F5, no difference.
* F7, as built: `undoable()` beside `confirmAction()` in `feedback.jsx`,
  on the kit's react-hot-toast (TFE's used sonner), and
  `useUndoableRemoval()` with `commit` as any function (TFE's made an
  Inertia visit). `notifyUndo` is unchanged: it suits an action that has
  already happened and can be reversed.
* F8, as built: in `@okjt/ui` rather than `@okjt/site`, since wizards are on
  dashboards too. `Journey` stays: it is a public-page section, not a
  progress indicator. Drawn with the kit's tokens and lucide icons; the pure
  half is lifted unchanged as `stepProgress.js` (same case collision as F9).
* F11, as built: an optional `locale` on each; TFE's `formatMoney` stays in
  TFE (its USD default is TFE's own). Also in `@okjt/ui/helpers`, so an
  Inertia app without toasts can use them.
* Consumers: TFE moves to it with the shell swap (it needs R3 first);
  Tena-host, Naoa and Najenga can move their tabbed dialogs in their 0.11
  updates.

Notes from kit 0.10:

* F6, as built: `AdminListPanel` is only the panel around a page's own
  markup and never sees the rows, so the card view is a table component,
  `AdminDataTable`, in its own entry (`@okjt/dashboard/table`) because it
  needs `@tanstack/react-table` (an optional peer). Lifted from Tena-host;
  generalised: `translate` for `useTerms()`, the kit's `Modal` for
  `GlassModal`, `onPageChange` for the Inertia visit, the kit's tokens for
  the BEM stylesheet. Tena-host moves to it with R3 (Inertia).
* Found by the TFE session: laravel-kit pointed every reset link at
  `app.frontend_url` (Laravel's default: `http://localhost:3000`), breaking
  apps with their own reset page. Now `okjt.auth.password_reset.link_to_app`
  (true / false / null: only when there is no `password.reset` route).

Notes from kit 0.9:

* G8, as built: the option is `theme.type.minText` (the plan said
  `minLabel`; it applies to all of the kit's small text, not only labels).
  The kit draws 9 to 11 px text in 36 places, not 35. Each is
  `max(<size>, var(--okjt-min-text, 0px))`.
* F12, as built: the pairs are the ones the kit's components draw, each
  scoped to where it draws them (public pages, dashboard, or both), plus a
  project's own. The plan said create-app would run it in CI; the generated
  project's only workflow is the shared deploy, and failing an owner's deploy
  over the brand colour they chose is too blunt, so the installer warns and
  the project gets a script to add to its own CI.
* **Found by F12**, each a design decision for its project, not fixed here:
  - Naoa, public pages: the brand brown `#A67B5B` is 3.54 to 3.75:1 as link
    text and under white button text (AA needs 4.5 for normal text). The
    dashboard is fine (its accent is the ink).
  - Najenga, dashboard: the red `#DC143C` as text on the dark panels is 3.7
    to 3.92:1.
  - okjt-app: white text on the gold accent `#EBC882` is 1.6:1 (the kit's
    secondary button and active filter count).
  Fixes would be a darker accent for text (or a separate `accentStrong` for
  links), which changes how the brand looks; to be decided per project.
* G10, as built: `useContext(QueryClientContext)` rather than
  `useQueryClient()`, which throws without a provider.
- [ ] Release **1.0**, so caret ranges pick up later fixes by themselves (G11)

### R3: Inertia (`@okjt/inertia` 0.1, kit 1.1): about 1 week

- [x] ~~`navigation` setting in both providers~~: not needed, see below
- [x] `@okjt/inertia` 0.1 (released with kit 0.11, not 1.1), generalised from Tena-host's bridge, with tests
- [x] CI runs the kit's tests on React 18 as well (job "Packages (tests, React 18)")
- [ ] Consumers: Tena-host deletes its bridge; it trials `Modal` v2 in place of `TabbedModal` on one screen

Notes from R3 (shipped in kit 0.11):

* **Changed from the plan**: no `navigation` setting in the providers.
  Tena-host's bridge is a react-router `<Router>` with Inertia's page as its
  location and a navigator that makes Inertia visits, so every kit
  `Link`, `NavLink`, `useNavigate`, `useLocation` and `useSearchParams`
  works as it is; threading a setting through the 23 modules that import
  react-router would have been a bigger change for the same result. The
  cost: an Inertia app installs `react-router-dom` (a peer of
  `@okjt/inertia`). `useParams()` is empty (Inertia picks the page).
* As in react-router, `<Link to="#x">` resolves against the path alone, so
  on a page with a query string it is a visit to the page without it.
  Pinned by a test and written in the README.
* **Found by the React 18 run**: `AuthField` (dashboard) didn't forward its
  ref. React 19 passes `ref` to a function component as a prop; 18 drops
  it, so on 18 the sign-in page never registered its fields and Sign in did
  nothing. Fixed with `forwardRef`; the seven SignInPage tests failed on 18
  before it. No other kit component takes a ref that way.
* **New npm package**: npm can't give a package a Trusted Publisher until it
  exists, so `@okjt/inertia` 0.1.0 is published once by hand (`npm publish
  --access public` in `packages/inertia`), and its Trusted Publisher is set
  after that, matching `@okjt/ui`'s. Until then the release workflow's npm
  step fails on it (the other packages still stage); later versions release
  through the workflow.

### R4: platform services (laravel-kit 0.5, dashboard 1.2): about 2 to 3 weeks

Notes from kit 0.12:

* S2, as built: switches are declared in config (label, description,
  default, `public`), so the admin screen can only flip known ones and an
  undeclared key reads as off. Flipped values live in `okjt_switches`;
  platform-wide, so the admin routes sit behind `EnsureSuperadmin`, and
  each flip goes in the console audit log. Tena-host's 100-odd
  `Setting::getValue` keys are settings, not switches: only its `*_enabled`
  keys move to `okjt.switches`. Naoa's `NAOA_STK_PUSH` becomes a declared
  switch whose default reads that env, so nothing changes on its servers.
* S3, as built: TFE's middleware unchanged apart from the cookie list
  (`okjt.cookies.shadowed`).


- [x] S2 on/off switches (kit 0.12: `okjt.switches`, `Switches::on()`, `RequireSwitch`, `SwitchController` + `AdminSwitches`)
- [x] S3 clearing stale cookies (kit 0.12: `ForgetShadowedCookies`, lifted from TFE with its tests)
- [x] S4 front-end error log (kit 0.13: `installErrorReporter` in `@okjt/ui/helpers`, `ClientErrorController` + `okjt_client` log channel; lifted from TFE with its tests)
- [x] S5 + F13 image optimisation, media library and picker (kit 0.14: `MediaLibrary`, `MediaAsset`, `MediaController`; `AdminMediaLibrary`, `MediaPicker`; `MEDIA_ACCEPT`; lifted from TFE with its tests)
- [x] S6 + F14 editable site content and settings page, in steps: settings → page copy → page photos → FAQs → contact form. Step 5, the contact form, in kit 0.19 (`ContactMessage`, `ContactMessageController`, `AdminContactMessages`, `@okjt/site` `ContactForm`; from Naoa and Tena-host; no IP kept, `keep_days` prunes). Step 1, settings, done in kit 0.15; step 4, FAQs, in kit 0.18 (`Faq`, `FaqController`, `AdminFaqs`, from Naoa, with groups for one list per page); step 3, page photos, in kit 0.17 (`PagePhotos`, `PagePhotoController`, `AdminPagePhotos`, from Naoa; the media library refuses to delete a file in use); step 2, page copy, in kit 0.16 (`PageCopy`, `PageCopyController`, `AdminPageCopy`: TFE's text-only overrides over config defaults, with Naoa's per-section visibility and per-workspace copy) (`SiteSettings`, `SiteSettingController`, `AdminSiteSettings`, `SettingField`; from okjt-app). Found: okjt-app's public `GET /settings` returns every group, email templates included; the kit's public read is opt-in by group.
- [x] S7 privacy: retention schedule and requests to delete data. Done in kit 0.20: `ErasureRequest`, `Eraser` (the project lists its own; the kit's deletes contact messages), `RetentionRule` + `okjt:retention`, `PrivacyController`, `AdminPrivacy`, `@okjt/site` `ErasureRequestForm`, and Tena-host's unsubscribe confirmation as `Route::confirmedLink`. Changed from Naoa: overdue requests are erased automatically only when a project sets `auto_complete` (Naoa does); erasing and declining go in the audit log by request number, not the person's details. Warning owners before retention clears data stays Naoa's (it is about a wedding date).
- [ ] Consumers: Naoa first (it has the most to delete), then okjt-app, Najenga, Tena-host (server pieces only, through Inertia), TFE (server pieces only)

### R5: M-Pesa (laravel-kit 0.6, dashboard 1.3): about 2 weeks, **needs Kevin**

- [x] Compare the five implementations line by line and write the result here before writing any code: which checks each does on the callback, and how each stores the settings and secrets

#### R5 comparison (2026-11-25)

Only three of the five talk to Daraja. **Najenga** reads M-Pesa
confirmations out of receipts (`Receipts/PaymentMessages`, OCR-tolerant,
several readings of one image) and starts no payments. **TFE** charges
M-Pesa through Paystack's `mobile_money` channel (`PaystackService`), so
Daraja never sees it; it stays on Paystack.

**Starting a prompt (STK push)**

| | Naoa `StkPush/*` | naoa-dt `MpesaService` | Tena-host `MpesaService` |
|---|---|---|---|
| Gateway behind an interface, fake for tests | yes (`StkPushGateway`, `Unavailable…` when off) | no (Http faked in tests) | no |
| Whose shortcode | each vendor's own (Level 1: money goes to the vendor) | one (the couple's) | one (TenaFi's) |
| Paybill / till | `type` per shortcode | `transaction_type` + `till_number` | `account_type` |
| Phone check | `msisdn()`: 2547… / 2541… | `normalizePhone()`: same | `Phone::toE164` + Safaricom regex |
| Amount bounds | 1 to the line's balance | `min_amount`/`max_amount` | the plan quote |
| Repeat guard | one pending prompt per line per 2 min | idempotency key from the page | none |
| Token cache | 50 min | until 2 min before expiry, under a lock | per call (check) |
| Lost callbacks | none | `mpesa:reconcile` every minute: STK Query, then times out after 5 min | none |

**The callback**

| Check | Naoa | naoa-dt | Tena-host |
|---|---|---|---|
| Secret in the URL | per request (`callback_token`, 48 chars) | one shared token, `hash_equals` | being reviewed in Tena-host |
| Matched on | token, then CheckoutRequestID must equal the request's | CheckoutRequestID | MerchantRequestID (subscriptions), CheckoutRequestID (extras) |
| Amount checked | no (takes `Amount` from the callback) | must equal the prompt exactly, else failed | against the quote |
| Applied once | status check, no row lock | row lock (`lockForUpdate`) + status; a late success overturns a timeout we inferred | status check, no lock |
| Unknown request | ignored, answered "Accepted" | logged, answered "Accepted" | answered `ResultCode 1` |
| Logging | none of the body | the body on unknown/mismatch | being reviewed in Tena-host |
| Result codes | 0 paid, 1032 cancelled, 1037 timed out, else failed with M-Pesa's words | mapped by `statusForResultCode` | 0 or failed |

**Settings and secrets**

| | Naoa | naoa-dt | Tena-host |
|---|---|---|---|
| Daraja app key/secret | `.env` only | `.env`, or the admin (`integration_credentials`, one encrypted JSON payload; admin wins) | `.env`, or the admin (`settings`; key plain, secret and passkey `Crypt::encryptString`) |
| Passkey | per vendor, `encrypted` cast, `$hidden` | with the rest | encrypted setting |
| Returned by the API | never | never | never (only "set") |
| Sandbox defaults | sandbox URL | sandbox URL by `env` | sandbox shortcode and passkey built in |
| On/off | `naoa.stk_push.enabled` + per vendor `stk_status` (staff mark it live) | configured or not | `mpesa_extras_enabled` setting (on by default) |

**For the kit, taking the strongest of each:**
- Naoa's gateway interface and fake, and its per-request callback token
  (a URL shared by every payment is the weakest point).
- Check both: token **and** CheckoutRequestID **and** amount equal to the
  prompt (naoa-dt). A mismatch is recorded as failed, never as paid.
- naoa-dt's recorder: row lock, apply once, a late success overturns a
  timeout we inferred, and a late callback can add the receipt number.
- naoa-dt's reconcile command (STK Query for prompts whose callback never
  came) and its locked token fetch.
- Settings: naoa-dt's single encrypted payload, editable in the admin,
  never returned; `.env` as the fallback. Shortcodes per workspace (Naoa's
  vendors) are an option, not the default.
- Log the result code and our request id, never the body (phone numbers).
- Off by default (S2 switch); a project starts no prompt until it is on.

**Tena-host** has findings of its own on the callback, reported to the
team directly and fixed in Tena-host first (high risk, Needs Kevin),
separately from the kit.
- [x] `Okjt\Kit\Payments\Mpesa`: Daraja STK push behind a gateway interface, callback signature and amount checks, idempotent recording, settings encrypted and edited in the admin, a fake gateway for tests. Done in kit 0.21 as the comparison set out. Decided: each workspace's own paybill is an option (`per_workspace`, off by default, staff approve each one, never falls back to the app's); `okjt:mpesa-reconcile` is scheduled by the kit and on by default. Changed from Naoa: callbacks are recorded even while the switch is off (a prompt sent before may have moved money). Found: Daraja's `TransactionDate` was saved three hours off (Nairobi time stored as UTC) in the first draft; the kit converts it. Kit 0.23: a payment can name its payee (`PayeeShortcodes`), because Naoa's couples pay each vendor's own paybill; the R5 comparison had mapped Naoa's vendors onto `per_workspace`, which is wrong (the prompt starts in the wedding, the money goes to the vendor).
- [x] Message parser for pasted M-Pesa and bank SMS (from Naoa, with its tests): kit 0.22, `Okjt\Kit\Payments\MessageParser`. Matching records to what was owed stays each project's. Najenga's OCR-tolerant `Receipts/PaymentMessages` (several readings of one photo, labels between messages) is a candidate for later.
- [x] `StkPrompt` in `@okjt/dashboard` (from Naoa), kit 0.21, with `AdminMpesaSettings`
- [x] Off by default; each project switches it on with S2 (the `mpesa` switch, `okjt.mpesa.switch`)
- [ ] Consumers: Naoa, then naoa-dt (if 4c (b)), then Tena-host. This is high risk for Tena-host, so it goes in its own PR, marked "Needs Kevin".

### R6: new projects and the rest (create-okjt-app 0.2): about 1 week

- [ ] create-app writes the new options (chunk reload, security headers, switches, error log, contrast and accessibility checks in CI)
- [ ] F10, S9, S10 as demand appears; each is P3 and can wait (F5, F7, F8, F9 and F11 landed in 0.11)
- [ ] A short `packages/CLAUDE.md` ("kit rules"), copied into each project's CLAUDE.md, so Claude Code sessions in any project know a kit piece exists before writing its own

Asked for by a project between releases:

- [x] Kit 0.24 (site 0.6.0): `site.linkHover: 'dot'`, asked for by okjt-app. Its projects page tinted a linked row's background on hover, which drew a square inside a rounded card; okjt-app replaced that with a slide and a dot (OKJT#86) and wanted the same on its other links and tabs. Option, off by default: the nav and phone menu, `SectionNav`, footer links, `LegalPage`, `FeatureExplorer` and `ShowcaseCarousel` slide their label a few pixels with an accent dot on hover or keyboard focus, and drop their background hovers (phone menu, legal documents). The current page or tab is never marked; the slide is skipped under reduced motion. Buttons (`PillLink`) are unchanged. Proved with `style-snapshot.mjs`: okjt-app built with the kit before and after, `/`, `/projects`, `/about` and `/privacy` at 1280 and 390 px, at rest and with a nav link, a section chip and a footer link hovered (32 captures): no differences, except on `/` at 1280 px in the hero's logo strip and an animated section, which differ just as much between two runs of the same build. Calibrated by turning the option on: every capture reports the new dot and label elements. Found: `SiteContext` is now exported from `SiteProvider.jsx` (not from the package) so a component can read an optional setting without throwing outside a provider.
- [ ] Consumers: okjt-app turns it on (with this release, linked from `packages/`); Naoa, Najenga and Tena-host may, nothing to do otherwise
- [x] Kit 0.25 (ui 0.9.0, site 0.7.0, dashboard 0.21.1): dark mode and light mode, asked for by Kevin after Tena-fi.com in the iOS 27 beta, where Safari's Adaptive Dark Mode repaints light pages in colours it picks. All options, off by default: `theme.colorScheme` (`'only light'` keeps a light site light), `theme.dark` / `theme.light` (the same tokens for the other mode, following the device unless `followSystem: false`, a visitor's choice winning), `okjt-theme --head` (a color-scheme meta tag and a script that applies a saved choice before the first paint), `--check-contrast` for the second mode, `ThemeToggle` / `useColorMode` in ui, and `site.themeToggle` / `site.useColorMode` for the top bar. Built like `theme.dashboard`: the mode swaps the `--color-*` variables, so every kit component follows with no change of its own. Proved: `compileTheme` output byte-for-byte the same without the options; okjt-app built with the kit before and after has identical CSS, and `style-snapshot.mjs` on `/`, `/projects`, `/about` and `/privacy` at 1280 and 390 px, with the device in light and in dark mode (16 captures), reports no differences. Calibrated by turning `site.themeToggle` on: every capture reports the new buttons. Checked end to end in Chromium on a throwaway okjt-app build with a light mode: follows the device, the toggle switches and relabels, and a reload with all app scripts blocked already shows the saved choice. Found on the way: `@okjt/dashboard` required `@okjt/ui ^0.8.0`, so raising ui alone would have installed a second copy of ui under dashboard (two `ConfirmHost` registries); it now accepts `^0.8.0 || ^0.9.0`. Also found: okjt-app's own `PageHero` sets its headline in `ink` and its text in `body` over a dark photo, so a light mode turns them dark on dark (the kit's `PhotoHero` uses white and is fine), so a light mode for okjt-app needs its photo sections designed for it, not only new tokens. And `@okjt/site` doesn't depend on `@okjt/ui`; the project passes the toggle and hook in, like `useAccount`.
- [x] Kit 0.26 (ui 0.10.0, dashboard 0.21.2): `@okjt/ui/color-mode`, the toggle and its hook on their own (`ThemeToggle`, `useColorMode`, `setColorMode`). Found adding the toggle to Tena-host: an import from `@okjt/ui` loads the whole package, toasts included, and Tena-host (Inertia) doesn't install `react-hot-toast`, so its build failed. The same reason `@okjt/ui/helpers` exists. A test checks the entry loads only `react`, `lucide-react` and the theme, and fails without the entry. Nothing on screen changes (no component changed, only a new way in), so there is no style snapshot. dashboard accepts ui `^0.10.0` too, so there's still one copy of ui. Also found while adding dark modes to Najenga, Naoa and Tena-host (kit candidates, not in this release): no dark accent passes both "accent text on the page" and "white text on the accent", so an `onAccent` token would let dark modes pass; Naoa wanted dark mode on its marketing pages only, so a page rule shared by the head line and `useColorMode` would save each project its own scope; and a generated `.stay-light` class lets product mock-ups keep the light look inside a dark page.
- [x] Kit 0.27 (ui 0.11.0, dashboard 0.21.3): `onAccent`, the colour of text on accent fills (default white). The kit candidate from 0.26, needed now: Tena-host's dark mode has TenaFi's yellow as the accent, white text on it is 1.44:1, and Tena-host's CI runs the contrast check, so the PR couldn't go green. The kit's 20 accent fills with text (ui: the secondary button and `StepFlow`'s step numbers; dashboard: accent buttons, the avatar, badges, the chosen checkbox and tab) now use `text-[color:var(--color-on-accent,#ffffff)]`: the fallback keeps them white in a project whose generated theme predates the token (Naoa commits its own). The contrast pair "Accent button text" checks `onAccent`. Proved with `style-snapshot.mjs`: the secondary button and `StepFlow` (inline and docked) built with the kit before and after, on Naoa's theme, light and dark, 1280 and 390 px: no differences with the theme regenerated and none with the old theme file; calibrated by setting `onAccent` in the dark mode, which reports exactly the 12 elements with text on the accent. A test fails if a kit component puts plain `text-white` on `bg-accent` again. Not changed: the dashboard's `action` buttons ("Action button text" stays white on `action`), since the dark modes don't reach the dashboard.
- [ ] Consumers: Tena-host sets `colorScheme: 'only light'` (or a `dark` mode) before Adaptive Dark Mode ships in iOS 27; Naoa and Najenga likewise for their light public pages; okjt-app decides on a light mode (see above)
- [x] Kit 0.28 (dashboard 0.22.0, laravel-kit 0.28): system health, asked for by GenAlpha ("the system health test suite like Naoa's"). Lifted from Naoa's Test Lab: `TestController::healthCheck` became `Health::run()` with the same answer (status, checks of status and message, timestamp) plus labels, groups, timings and counts, and checks a project adds in code or config; its status card became `AdminHealthPanel`. Changed from Naoa's: a check that throws no longer stops the ones after it; a critical failure (the database) reads `down` and the endpoint answers 503; mail says "nothing is sent" for the log mailer instead of ok; messages are one line with no stack; new checks for background jobs (waiting too long, failed), file storage (write and read back), app settings (debug on in production is an error) and an opt-in scheduler heartbeat. The Test Lab's simulations, flight emails and QR codes are Naoa's own and stay there. New components and classes only, so no style snapshot: no existing component, config default or route changed (the heartbeat is off by default). Tests: 10 in laravel-kit, 8 in dashboard. Found in Naoa while lifting it: `POST /api/test/flight-notification` is outside the admin group, so anyone can make Naoa send a flight email to any address.
- [ ] Consumers: GenAlpha uses `AdminHealthPanel` (with its own checks in its own PHP until it adopts laravel-kit); Naoa swaps its health card for `AdminHealthPanel` and its controller for `Health::run()`; Najenga and Tena-host add a health page
- [x] Kit 0.29 (dashboard 0.23.0): the one-card workspace, asked for by GenAlpha ("the section cards overflow the main area… only use one card that has a fixed height that fits the main area and only the relevant content in the card is scrollable"), and the same problem in Naoa and Najenga. `sections` on `AdminPageLayout`, `AdminSectionCard`, `useSection`, `--okjt-chrome-h` and `@okjt/dashboard/testing`'s `expectFitsViewport`. Proved in GenAlpha's Team session before release (the kit built locally): 3810px to 900px on a 1440×900 laptop, every section axe-clean at 1440 and 390; on a phone 4649px to about one section (921 to 1979px). Found there: the fitted height was a fixed `100dvh-7rem`, which assumes the default shell, so GenAlpha's `sm:py-10` shell scrolled every fitted page (its registrations and audit log too) by 32px; it is now `var(--okjt-chrome-h,7rem)`. Also found there: sr-only labels in a scrolling body stretched the page by 88px (the body is now `relative`), and a site's default panel passed alongside `sections` hid the phone chips with its `mobile: false` (the switcher now always shows on phones). Nothing on screen changes by default: a snapshot of `AdminPageLayout` without sections (flow, `fill`, `panel`) recorded from the old code still matches, with the variable read as its fallback, and is calibrated against a page with sections. Tests: 14 in dashboard.
- [ ] Consumers: GenAlpha's Team session, Team workspace, Judge scoring (Save in the footer), Teams and draw; Naoa's and Najenga's multi-card pages; each adds `expectFitsViewport` to its browser tests
- [x] Kit 0.30 (dashboard 0.24.0): the toolbar `picker` (`AdminToolbarPicker`), asked for by GenAlpha ("move the team filter dropdown from the hero to the shared floating toolbar"), and `chromeHeight` in place of 0.29's `--okjt-chrome-h`. Both were pushed to the 0.29 branch minutes after it was merged, so they come as their own release. The variable kept the height but changed the class name, which Najenga's tests check, so that consumer check failed. The markup without either option was compared byte for byte with the 0.28 build (plain fill, flow and panel; bold fill and flow). In GenAlpha the team picker moved to the toolbar, and switching team keeps the section. Team session still fits 1440×900 in every section, axe is clean at 1440 and 390, and the browser suite passes. Tests: 8 in dashboard (7 for the picker, 1 for `chromeHeight`).
- [x] Kit 0.31 (companion 0.1.0): a new package, `@okjt/companion`, asked for by GenAlpha ("a landing page for authorised users, allowing users to complete tasks in not more than 3 steps… reused across projects"), on the pattern of Naoa's live invite. `CompanionPage`, `NowNext` (with `getLiveStatus` and `useNow`), `TaskList` (one link or button per task, `MAX_STEPS` 3, `tasksOverLimit`, a development warning), `QuickActions` (one shared `@okjt/ui` Modal with a tab per action), `Notices` (one-way, read state on the device) and `InfoCentre` (sections and FAQs, search from five entries). Built on `@okjt/ui` only, so no other package changes. A new npm package: publish 0.1.0 once by hand, then give it the same Trusted Publisher as `@okjt/ui`; until then the release workflow's npm step fails for it alone. Tests: 14 in companion.
- [ ] Consumers: GenAlpha's "My day" for staff (organisers, judges, mentors); Naoa's live invite moves onto it; Najenga's and Tena-host's dashboards get a home page
- [x] Kit 0.32 (companion 0.2.0): `bare` on the blocks, asked for by GenAlpha ("the sidebar in the main area should correspond to the cards on that page… within a single shared card"), so My day can be a one-card workspace whose side panel switches between its blocks instead of repeating the main menu. Without `bare` the markup is unchanged (tested). Tests: 1 in companion.
- [x] Kit 0.33 (dashboard 0.25.0): `status` on the floating toolbar (`AdminToolbarStatus`), asked for by GenAlpha ("the workspace area is too small… move the paused message, the phase and the timer onto the floating toolbar, and suggest an accessible position for mobile"). First on the bar; on phones its own first row, never in the Tools drawer; named on the button that brings a hidden bar back. Without `status` nothing changes (tested). Tests: 4 in dashboard.
- [x] Kit 0.34 (laravel-kit 0.34): Commerce, `Okjt\Kit\Commerce`, asked for by Kevin for Wisdom Nursery ("build the payment system on the OKJT kit and plug in from Wisdom"). Built in Wisdom first as `app/Commerce` with no plant or nursery references, then lifted with its tests (15 in laravel-kit). Quotes (`QuoteBuilder` from a `Sellable` with `HasPricePresets`, `QuoteSender`), `TaxEngine` (VAT only when the business is VAT-registered and the quote asks; zero-rated and exempt lines; the rate saved on each line), `QuotePayments` on the R5 prompt (paid → invoice once under a row lock; a second payment is flagged for a refund, never a second invoice; a wrong amount is never paid), `InvoiceIssuer` (with eTIMS columns for KRA, unused until that connection exists), `Sequence` (gap-free numbers per kind and year), `Documents` (PDFs from the project's views; dompdf and the QR library are suggested, not required) and `okjt:commerce-quotes`. Changed from Wisdom: tables are `okjt_commerce_*`, config is `okjt.commerce`, the default tax class is standard (Wisdom's seedlings are zero-rated, set in its config), number formats default to `Q-` and `INV-`, and Wisdom's global `money()` helper became `Commerce\Money::format`. Off by default: the listener, the command and the daily run exist only when `okjt.commerce.enabled` (and `housekeeping`) is set. Server only, so nothing on screen changes and there is no style snapshot. Payments: Needs Kevin.
- [x] Kit 0.35 (laravel-kit 0.35): text messages, `Okjt\Kit\Messaging\Sms`, asked for by Kevin for the Integrations work ("SMS through Africa's Talking" moves from live in a project to in the kit). Lifted from Wisdom Nursery's `AfricasTalkingSms` and `SendAlert` with their tests (10 in laravel-kit): the same request to Africa's Talking (form post, `apiKey` header, `+` number, optional sender; Success, Sent or Queued count as sent), three tries 30 s then 2 min apart after the transaction commits, and every attempt in a log. Changed from Wisdom: behind an `SmsGateway` interface with `FakeSmsGateway` (as M-Pesa); off until the `sms` switch is declared (Wisdom only checked the keys); env names are `OKJT_SMS_*` (Wisdom's `AT_*`); numbers are checked first (Kenyan forms through `Mpesa::msisdn`, others with `+` and a country code); the log is `okjt_message_log` with a channel column so WhatsApp can share it, kept `messaging.keep_days` (365, Wisdom's year) with `MessageLogRetention` for the privacy page; Wisdom's health row became `SmsCheck`. Stays in Wisdom: the alert words, who on the team gets which alert, and email. Server only, nothing on screen. Personal data (phone numbers, message text): Needs Kevin.
- [ ] Consumers: Wisdom Nursery swaps `AfricasTalkingSms` for the kit's (`AT_*` → `OKJT_SMS_*`, `notification_logs` stays for WhatsApp and email until those move); okjt-app's Integrations page marks SMS "In the OKJT kit"
- [x] Kit 0.36 (laravel-kit 0.36): WhatsApp template messages, `Okjt\Kit\Messaging\WhatsApp`, for the Integrations work ("WhatsApp under OKJT"). OKJT is the Tech Provider that owns the Meta app; each client has its own WhatsApp Business account, created from the client's side, starting with Wisdom Nursery. Lifted from Wisdom Nursery's `CloudWhatsApp`, `LogWhatsApp` and `SendAlert` with their tests (9 in laravel-kit): the same Cloud API request (template, language, body parameters with new lines, tabs and runs of spaces collapsed, 1,000 characters each) and the log driver that records messages as `logged` until Meta approves the templates. Changed from Wisdom: behind a `WhatsAppGateway` interface with `FakeWhatsAppGateway`; off until the `whatsapp` switch is declared; env names are `OKJT_WHATSAPP_*` (Wisdom's `WHATSAPP_CLOUD_*`); the gateway is a class in config (Wisdom's `WHATSAPP_DRIVER`); template keys map to approved names in `okjt.whatsapp.templates`; numbers checked as for SMS; logged in `okjt_message_log` (channel `whatsapp`) with a new `logged` status; the log gateway no longer writes the recipient or parameters to the app log; Wisdom's health row became `WhatsAppCheck`. Stays in Wisdom: the alert words and template parameters, who gets which alert, the chat button. Server only, nothing on screen. Personal data (phone numbers, message text): Needs Kevin.
- [ ] Consumers: Wisdom Nursery swaps its WhatsApp channel for the kit's once its WhatsApp Business account exists (`WHATSAPP_CLOUD_*` → `OKJT_WHATSAPP_*`, `notification_logs` then holds email only); okjt-app's Integrations page marks WhatsApp "In the OKJT kit".
- [ ] Consumers: Wisdom Nursery moves `app/Commerce` onto the kit (renames its `commerce_*` tables to `okjt_commerce_*`, keeps its Filament screens, mail and PDFs); then Naoa or Tena-host where they quote before taking payment
- [ ] Consumers: GenAlpha's Team session and Team workspace move their clock and paused banner to it; Naoa's live-event pages could put their countdown there
- [x] Kit 0.36.1 (site 0.7.1, dashboard 0.25.1): phones, a fix asked for from naoa-dt ("some cards are overflowing the layout on mobile… if the issue is recurrent on the kit correct it globally"). naoa-dt's dashboard cards came out 393px wide in a 343px column: the grid had columns only from `lg` up, so on a phone its one `auto` column grew to a truncated guest name, and phone Safari panned the page. The kit had the same pattern in 25 grids (site 12, dashboard 13); each now also has `grid-cols-1`, and `AdminCard` is `min-w-0`. Tests scan site's and dashboard's sources for such grids and check `AdminCard`; both fail on the old code. Proved: okjt-app built with the kit before and after, 15 routes (public pages, sign-in and three admin pages with the API answered empty) at 1280 and 390 px (30 captures): `style-snapshot.mjs` reports no differences once the local server's port is taken out of image URLs; element boxes differ only by the 1px text rounding that two runs of the same build also show (the nav, the logo strip, a chip). Calibrated: a red `.grid` colour is reported on all 30 captures, a changed grid gap moves elements on 26. Found: a class string with quotes inside a template literal (`AdminSiteSettings`) escaped a quote-matching search; the test's scan caught it.
- [ ] Consumers: Naoa, Najenga, Tena-host and okjt-app update to pick it up, and check their own grids with the grep in `UPGRADING.md`
- [x] Kit 0.37 (ui 0.12, site 0.8, dashboard 0.26, companion 0.2.1): Kevin's design rules (22 December 2026) and the pieces for Mkreativity's one-card dashboard. **Rules, on every project:** labels in Title Case, never capitals (`labelCase`, with a test that scans every package's source); no shadows on in-page cards. These two change screens without an option because Kevin asked for them kit-wide. **Options:** `theme.controls: 'pill'`, `Badge`, `AdminSummaryCards variant="stats"`, `AdminPageLayout compact` and `selection`, `flush` sections, `AdminRecordTable` with `useRowSelection`, `AdminDataTable fit`. **Site:** `ShowcaseTabs`, lifted from Tena-host's `V2/Sections.jsx` `Partners` and its `.v2-trusted` CSS (clients became items, a panel can `render()` a summary, arrow keys move between tabs), `DetailDialog`, `PhoneFrame` (taken out of `MediaFrame`, same markup), `FolderCard`. Found: the footer's `madeBy` logo was forced into a 24px square, so a wide logo was squashed; `TwoPaneDialog`'s chosen section was white on cream in a dark theme. Proved: a page of the shared pieces built with the kit before and after, without the new options, at 1280 and 390 px: `style-snapshot.mjs` reports the removed card shadows with their new border, and the 11-12px labels now 13px, and nothing else; that it reports those is also the calibration. Naoa's 172 screenshots then found what computed colours can't: the new border made cards 2px taller and the larger labels took more room. The hairline is now an inset ring and the labels keep their old line height (in `lh`, so a project's own line spacing holds).
- [x] Kit 0.38 (ui 0.12.1, site 0.8.1, dashboard 0.27): the small faults noted while moving Mkreativity, Najenga, Naoa and Tena-host to 0.37 (asked for by Kevin, 23 December 2026: "Start kit fixes"). Numbers in `labelCase`; `TwoPaneDialog` keeping the focus in the field, and `--okjt-dialog-backdrop` for dark themes; `ShowcaseTabs` / `DetailDialog` rows that follow the choice on a phone, phones that stand straight under reduced motion, a live phone that fits the dialog; Title Case on `FolderCard` and the activity panel; `stats` figures on phones; names only in `compact` section links; `mainLabel` on the floating toolbar. Each new test fails on the 0.37 code. Before and after, built with both kits and captured at 1280 and 390 px (computed styles and every element's position): the ordinary page layout, `TwoPaneDialog`, `ShowcaseTabs` and `FolderCard` identical; only the pieces above differ, as intended; a deliberate colour change is picked up at both widths. Not done here: the sign-in button's white on gold (sign-in, so its own PR for Kevin).
- [x] Kit 0.39 (site 0.9): `@okjt/site/studio`, lifted from Mkreativity's approved public pages for okjtech.co.ke's new home page (asked for by Kevin, 23 December 2026: "closer match the Mkreativity pages"). An entry of `site`, not a package of its own: it needs nothing `site` doesn't already have, and a site that doesn't import it loads none of it. New next to Mkreativity's own: a clip in the hero and the closing card, and `frame` for screenshots. Compared with Mkreativity's own pieces in its own app, 14 scroll positions at 1280 and 390 px: same page heights, and no pixel differs by more than 2 of 255 (a colour rounding in the hero's shade). Next: Mkreativity uses these in place of its own copies, looking the same.
- [x] Kit 0.40 (site 0.10): `ShowcaseTabs` `hash` and `keep`, `ShowcaseCard` in `@okjt/site/studio`, and a topic's own `action` in `DetailDialog`, for okjtech.co.ke's long pages (asked for by Kevin, 23 December 2026: "the same two column tab arrangement for pages with a lot of information" and "the more info dialogs"). All optional. Two faults fixed on the way: the first item stays the open one when items load late, and a dialog the page drops on closing gives the focus back.
- [x] Kit 0.41 (dashboard 0.28): `@okjt/dashboard/glass.css`, lifted from Mkreativity (asked for by Kevin, 23 December 2026: "all the project dashboards to be moved to use the mkreativity dashboard"). A separate stylesheet, so a project that doesn't import it is unchanged. First used by okjtech.co.ke's own dashboard, whose cream cards it replaces. Next: Mkreativity imports it in place of its own rules, looking the same; then Najenga, Naoa and Tena-host move to the arrangement.
- [x] Kit 0.42 (dashboard 0.29, ui 0.12.2): the bold look takes Mkreativity's arrangement (`compact`, one picked row named on the toolbar, the main action's words on phones, the toolbar's colours as variables), for Najenga's dashboard in its own colours (Kevin, 23 December 2026: "they should take their own brand colors"). All asked for; without them the bold look is as it was. Next: Naoa and Tena-host.
- [x] Kit 0.43 (ui 0.12.3, dashboard 0.29.1): `theme.dashboard.dark` / `.light` and `theme.dashboard.controls`, for Naoa's dashboard, light with a dark look people can choose (Kevin, 23 December 2026: "lets make options for both"). All optional: a config without them compiles to the same CSS. Found while clicking through Naoa: `AdminModal` had no dialog role, so screen readers weren't told it opened, and `glass.css` drew it see-through over the backdrop; and `TwoPaneDialog`, opened from inside a glass card, was trapped in it (a `backdrop-filter` holds `position: fixed`), so it is now drawn on the page's body. Next: Tena-host.
- [x] Kit 0.43.1 (dashboard 0.29.2): the toolbar's search icon shows on glass, found on Naoa's and TenaFi's dashboards (the blurred box was painted over it).
- [x] Kit 0.43.2 (dashboard 0.29.3): open menus are solid on glass, and the notifications list fits a phone, found on Mkreativity's dashboard.
- [x] Kit 0.43.3 (dashboard 0.29.4): the toolbar's Filters panel fits a phone, found on Naoa's and TenaFi's dashboards.
- [x] Kit 0.44 (site 0.11): `ShowcaseTabs fit`, `ShowcaseCard fit` and `ScrollBody`, for okjtech.co.ke's two-column sections, whose cards grew past the screen (asked for by Kevin, 24 December 2026). Optional; Mkreativity's job pages and Tena-host's "Trusted by" stay as they are until they ask for it.
- [x] Kit 0.45 (site 0.12): `site.search`, a search for the whole site in the top bar (asked for by Kevin, 24 December 2026). Lifted from Tena-host's `Layouts/DashboardSearch.jsx`: the button, the window, arrow keys, quick links. Changed: matching runs in the browser over the site's pages and a project's own items, whole words not needed; recent searches left out, so nothing is kept on a visitor's device. First on okjtech.co.ke, whose own `/api/search` was never used and only matches whole words. Next: the dashboards' headers, where Najenga (`shell/GlobalSearch.jsx`) and Tena-host each have their own.
- [x] Kit 0.46 (ui 0.13, site 0.13, dashboard 0.30): one search window for the public top bar and the dashboard's header (asked for by Kevin, 24 December 2026). 0.45's window moved from `site` to `@okjt/ui/search`, so `site` now depends on `ui`; it learned to ask a project's server (`find`), from Najenga's and Tena-host's own searches, which it replaces. Kept: Tena-host's recent picks, now until the tab closes rather than for good (they hold guests' names and emails), and Najenga's page with every result. Found on the way: both projects' searches were failing on the server and saying "no results" (Najenga's for everyone, Tena-host's for admins), so the shared one says when a search fails. Next: Naoa and Mkreativity can switch it on with `shell.search: true`.
- [x] Kit 0.46.1 (dashboard 0.30.1): with `shell.search` on, Ctrl or ⌘ K is the header's on every page and the toolbar's box keeps "/" (found in TenaFi, 24 December 2026).
- [x] Kit 0.47 (ui 0.14, site 0.14, dashboard 0.31): one look for every dialog, Mkreativity's `DetailDialog` (asked for by Kevin, 24 December 2026). The kit had drawn dialogs four ways, and in Tena-host's dark look a row's details were see-through on a pale haze. The look is `DIALOG` in `@okjt/ui`; `TwoPaneDialog` gained back and next. Next: Tena-host's, Naoa's and Mkreativity's own dialogs move onto it in their own PRs.
- [x] Kit 0.47.1 (ui 0.14.1): on a phone, `Modal` keeps the open tab in view in its row of tabs, as `TwoPaneDialog` and `DetailDialog` do (from Naoa's quick actions, 24 December 2026).
- [x] Kit 0.48 (ui 0.15, site 0.14.1, dashboard 0.32): the small faults and gaps noted since 0.38 (asked for by Kevin, 24 December 2026: "Start the small kit update"). `Modal closeOnBackdrop` and `shell.accountLinks`, from Naoa (its `StayOpenDialog`, and its own account pages in the search); `MessageHost`, from Mkreativity, whose messages covered a phone dialog's close button; the sign-in button's colours, from okjtech.co.ke and Mkreativity (white on gold, 1.4 to 2.4 to 1); "Searching…" while the server answers, and no second focus frame in the search window. Before and after, built with both kits, in a light and a gold theme at 1280 and 390 px (sign-in, `Modal`, the search window, the shell with its account menu, messages): nothing paints differently except the outline round the search box; a deliberate colour change is picked up. The new kit's starter uses `MessageHost` and a one-colour sign-in button. Sign-in's look: Needs Kevin. Next: Naoa, Mkreativity and okjt-app drop their own versions; the sign-in "or" is still white by default (`--okjt-auth-card`).
- [x] Kit 0.49 (ui 0.16, site 0.15, dashboard 0.33): the accessibility faults an automatic check found in the kit's own pieces, on Mkreativity, Naoa, Najenga, TenaFi and the studio site (part of the audit plan Kevin asked for, 24 December 2026). `accentOnFill`, darker numbers, underlined legal links, and names for three buttons; `create-okjt-app` sends the home page through Laravel.
- [x] Kit 0.50 (laravel-kit only): `Site\PageTags`, link previews and the sitemap in the HTML the server sends (part of the audit plan Kevin asked for, 25 December 2026). From okjtech.co.ke's `SpaController`; its database pages and structured data stay there. Found in the audit: every page of Mkreativity, Naoa and Najenga shared the same title and no picture. Next: the three projects switch it on; `create-okjt-app` writes `seo.json` and calls it for new projects with its next npm release; `@okjt/site`'s `Seo` could take the same `image` and `private`.
- [x] Kit 0.51 (dashboard 0.34): what the signed-in audit found in the kit's own pieces (part of the audit plan Kevin asked for, 25 December 2026). No blank toolbar buttons on phones (TenaFi), readable initials (Najenga), "Quick Tour" (Mkreativity), and the sign-in form and floating toolbar as named parts of the page.
- [x] Kit 0.52 (laravel-kit only): `MediaLibrary::store()` takes a file's extension and type from its content (from TFE's audit, 26 December 2026; TFE fixed its own copy in TFE#108). Found on the way: `store()` accepted anything when called without the rules, and now refuses it.
- [x] Kit 0.53 (laravel-kit only): installs on Laravel 13 as well as 12 (from Hatua, 26 December 2026); CI runs the suite on both. Laravel 12 stops getting security fixes on 24 February 2027, so every project on it needs to move before then.
- [x] Kit 0.54 (dashboard 0.35, site 0.16, laravel-kit): what TFE worked around while moving its dashboards, public pages and sign-in pages onto the kit (the "Kit candidate" lines of TFE#123, #124, #126 and #128; asked for by Kevin, 28 December 2026). Every option is off by default: 14 pages, bars and sign-in forms drawn by 0.53 and 0.54 give the same HTML, and the comparison reports a deliberate change. Not taken: theme colours for `AuthError`, the notice and `ContactForm`'s errors (setting Tailwind's `--color-red-*` on the page already does it; now written in `AuthLayout`), a colour for `PhoneFrame` (`--color-fill` on it), a more opaque tab bar (`shell.tabBar.className`), and a page skeleton for an Inertia visit (TFE's own knows the visits; needs a shape in `@okjt/inertia` first).
- [x] Kit 0.55 (ui 0.16.1): pieces the sites had each written for themselves (asked for by Kevin, 28 December 2026). Dates, times and "KES 15,000" (`dates.js`), from Mkreativity, Najenga and TenaFi; Naoa wrote them page by page, in whatever language the browser was set to. Compared with the three projects' own on 12,806 values: the same in Kenyan time, except that a date without a time no longer gets a made-up one (Najenga, "03:00"); in New York a date no longer slips to the day before (Mkreativity, TenaFi). `okjt-seo`, from the same `scripts/write-seo.mjs` in Mkreativity, Naoa and Najenga. Looked at and left where they are: each project's `findRecords` (only the fetch is alike; the rest is its own records) and Najenga's account menu, which can use the kit's. Next: the four projects drop their copies.
- [x] Kit 0.56 (ui 0.17, site 0.17, dashboard 0.36): one light dialog, from Mkreativity's search window (asked for by Kevin, 29 December 2026: its background, icons and font, two sides kept, no lines inside; in every project). On purpose not an option: 0.47 gave every dialog one shape, but its colours were each page's, so the same dialog was dark brown, near-black or cream. The search window was itself white only over a scrolled top bar, whose cream colours it happened to inherit; now it always is. `okjt-theme` writes the colours, so nothing depends on where a dialog is drawn. Also in the look: the version history and the quick tour. Not in it: the phone sheet of a dashboard page's side panel and the toolbar's filters, which are parts of the page. Checked with the built kit in Mkreativity, Naoa, Najenga, TenaFi (dark dashboards) and okjtech.co.ke, 1280 and 390 px. Next: each project's own dialog content, written for a dark card (Najenga's most of all).
- [x] Kit 0.57 (site 0.18): several large menus in `SiteNav`, with `within` for the pages an item's menu holds, and a list of buttons (`more`) on the studio cards, for okjtech.co.ke (asked for by Kevin, 29 December 2026: the bar's links "too many", collapsed "into megamenus for related groups", and a button to a project's own page beside its quick look). Both optional: an item without `mega`, one `mega` and one button draw the same elements and classes as before (the markup compared, 102 states of the bar and the card, laptop menu and phone menu: identical, and a deliberate margin change is reported). Found: with two `mega` items the first one's menu opened under both.
- [x] Kit 0.57.1 (ui 0.17.1, site 0.18.1, dashboard 0.36.1): the two-sided dialogs for screen readers, the keyboard and phones. From Hatua's `PartsDialog`, which found that `TwoPaneDialog` drew a second page banner and that a part's hint, where projects put "Something to fix", is hidden on phones; Mkreativity's `FormDialog` and `TwoPaneForm` said it the same hidden way. Tab also left the dialog for the page behind: `Modal`'s own rule is now `keepTabInside`, used by both, and passes over fields that aren't drawn (a part kept on the page but hidden). `wrong` is on screen only where a project sets it, and in `TwoPaneForm`, whose hint it replaces. Next: Hatua takes its correction out; Hatua and Mkreativity use `wrong`.
- [x] Kit 0.58 (ui 0.18, site 0.18.2, dashboard 0.36.2): `SegmentedControl sliding`, from the references Kevin sent on 30 December 2026 (`REFERENCES.md`; "Build all numbers"). An option, off by default. The fill is one element placed under the chosen option and moved with a CSS transition, not framer-motion's shared layout: that stretches the fill between options of different widths, and its corners with it. Proved: a page of the control in its sizes, full width and icon-only, built with the kit before and after, in the classic and pill looks, light and dark, at 1280 and 390 px: computed styles, positions and pixels identical; a deliberate change is reported. Next: the period switch on the summary cards uses it (0.59).
- [x] Kit 0.59 (dashboard 0.37): charts, a period switch and counting figures on `AdminSummaryCards`, with `MiniChart`, from the references Kevin sent on 30 December 2026. All options. Drawn with SVG and plain elements, no chart library. A card with a chart has no icon (Kevin: it took up space), and its label and trend share the top line. Also two gaps the references showed up: "vs. last month" was fixed text, and a fall always had the bad colour. Proved: plain, bold, five-up and stats cards built with the kit before and after, classic and pill, light and dark, 1280 and 390 px: computed styles, positions and pixels identical; a deliberate colour change is reported. Found: the bold card's good colour (`emerald-300`) was picked for dark dashboards and is too pale on a white card; left as it is, since changing it changes a default look (Kevin's to decide). Next: Naoa's own charts could move onto `MiniChart`.
- [x] Kit 0.60 (ui 0.19, site 0.18.3, dashboard 0.37.1): `Meter`, a bar in parts or a ring, from the references Kevin sent on 30 December 2026. New, so nothing on screen changes. Parts without a tone are one accent getting paler, so it follows each theme in light and dark. It never rounds up to 100% while something is left. Proved: the summary cards built with the kit before and after are identical (computed styles, positions, pixels; 1280 and 390 px, light and dark). Next: Naoa's budget and each project's plan limits can use it.
- [x] Kit 0.61 (ui 0.20, dashboard 0.38, site 0.18.4): `theme.cards: 'soft'`, a soft card shadow in the theme's own colours, from the references Kevin sent on 30 December 2026. Off by default. Kevin approved the look the same day, after asking for it softer, and the "no shadows on cards" rule in CLAUDE.md now allows this one shadow. In dark mode the shadow is dropped for a lighter card; its dividers had to get lighter with it, or they disappeared. Proved: without the option every card is identical with the kit before and after (computed styles, positions, pixels; 1280 and 390 px, light and dark); a deliberate border change was reported. Found: `StatCard` is always white, so it can't be read in dark mode (as before).
- [x] Kit 0.62 (ui 0.21, site 0.18.5, dashboard 0.38.1): `ArtCard` and `Artwork` (ribbon, contours), from the references Kevin sent on 30 December 2026; Kevin picked these two styles and the record's pattern, not the glow. Drawn from scratch as SVG from the accent, so there is no image to load and it follows light and dark. New, so nothing on screen changes. Proved: the summary cards built with the kit before and after are identical (computed styles, positions, pixels; 1280 and 390 px, light and dark).
- [x] Kit 0.63 (ui 0.22, site 0.19, dashboard 0.38.2): a pattern of the record's own when it has no photo (`seed` on `ImageCard` and `Photo`, `art="record"` on `ArtCard`), from the references Kevin sent on 30 December 2026. The same id draws the same pattern on the server and in the browser. In place of a photo it is a darkened accent, since white words didn't read on a light one in dark mode. Proved: without a seed the photo cards have identical computed styles and positions with the kit before and after (1280 and 390 px, light and dark). Found: `ImageCard`'s shadow is the ink colour, so in dark mode it glows pale (as before). Next: Naoa's events without a cover photo.
- [x] Kit 0.64 (site 0.20): `side` and `shade` on `ImageCard`, so long words don't run over a bright part of the photo, from the references Kevin sent on 30 December 2026. Both default to today's look. Proved: the photo cards built with the kit before and after are identical (computed styles, positions, pixels; 1280 and 390 px, light and dark); a deliberate shade change was reported.
- [x] Kit 0.65 (ui 0.23, site 0.20.1, dashboard 0.38.3): `drift` on `ArtCard`, a slow move of the drawing on hover, from the references Kevin sent on 30 December 2026. Off by default. CSS only, 1.8 s. Measured in a browser: it moves under a mouse, and not at all on touch or with reduced motion. Proved: without it the art and photo cards are identical with the kit before and after (computed styles, positions, pixels; 1280 and 390 px, light and dark).
- [x] Kit 0.65.1 (ui 0.23.1, site 0.20.2, dashboard 0.38.4): three faults found while building the references of 30 December 2026, fixed on Kevin's word. The theme now sets `--okjt-shadow` to black wherever its ink is light (and back to the ink where a second mode is light), so no kit shadow glows in dark mode. `StatCard` was always white. The bold card's good trend was a fixed `emerald-300`. Proved: photo cards and dashboard cards built with the kit before and after differ in just those three things (computed styles; 1280 and 390 px, light and dark), and no element moved. The new tests fail on the old code.
- [x] Kit 0.66 (dashboard 0.39): no icon on any summary card (asked for by Kevin, 30 December 2026: "the icon on all cards should be gone", after seeing the chart cards of 0.59 without one). On purpose not an option, so it changes the default look. Plain, bold, chart and `StatCard` now draw one shared body (`SummaryCardBody`), so they can't drift apart again; `icon` and `color` are ignored, not refused, so no project breaks. Compared before and after, light and dark, 1280 and 390 px: only the summary cards and `StatCard` differ, and `variant="stats"` is as it was. Found: on a phone the bold cards cut amounts to "KE…"; without the icon, and one size smaller where two share a row, they fit. Next: Naoa and Najenga drop `icon` and `color` from their cards and take new pictures.
- [x] Kit 0.67 (ui 0.24, dashboard 0.40): `contrast` on `AdminCard`, `StatCard` and a card of `AdminSummaryCards` (asked for by Kevin, 30 December 2026: "some dark background cards on the light theme and vice versa for contrast and highlighting information"). An option, off by default. `okjt-theme` writes one more set of colours, `.okjt-contrast`, the same way as the dialogs' (0.56): the other mode's where a project has one, else made from its own. So everything inside a card follows without a second version of any component. Proved: summary cards and dashboard cards without it, built before and after, light and dark, 1280 and 390 px: computed styles and positions identical. Two theme tests that said "nothing about colour schemes in the file" now leave the contrast card's own block out. Next: Naoa and Najenga pick the one figure on each page that needs it (overdue payments first).
- [x] Kit 0.68 (laravel-kit only): backups, the health page and error reports made ready for the projects that don't have them yet (daily backups for Najenga, TFE and Mkreativity, and error reports for every project but Tibu: Kevin, 30 December 2026). Found while reading Mkreativity: its `jobs` are its workspaces, and the kit would have left them out of every backup without a word, and read them as a stuck queue on the health page. Also: links and email addresses inside an error's own words, which Kevin was told would not be kept. Its two new options are off by default. Next: the projects switch them on in their own pull requests.
- [x] Kit 0.69 (ui 0.25, site 0.20.4, dashboard 0.41): the looks from the references of 30 December 2026 are on by default (Kevin: "I don't see any of the kit updates we made earlier. they should all be on by default"): soft cards, sliding choices, counting figures, the drifting drawing. Each has an opt-out. Found: `glass.css` took every shadow off, so soft cards never showed in Naoa's or TenaFi's light mode, and a pressed summary card had no ring; it keeps both now. Proved: okjt-app's dashboard and home page built with the kit before, and after with the opt-outs, have the same computed styles (1280 and 390 px) but for that empty shadow; with the defaults the comparison reports the cards' lines. Charts, contrast cards, `Meter` and patterns need a project's own data, so they are in the projects' pull requests (najenga-app 8, naoa-app 12, tenafi-app 30, OKJT 163).
- [x] Kit 0.70 (ui 0.26, site 0.20.5, dashboard 0.42): the side panel in the opposite colours (Kevin: "A for all", from pictures of two choices) and a drawing on side panels and dialogs ("can we add graphics on the side panel and dialogs too?"), lifted from Najenga, Naoa and TenaFi, where both were tried on every page with a panel first. Both are on, with an opt-out. Found there: words at `tone-400` were too pale on Najenga's white panel (2.6 to 1), and a glass theme makes `.okjt-contrast` see-through unless its glass is solid, which okjt-theme already does. Still to bring in from the same pull requests: tabs on a section card, figures beside a full-height panel, lower charts on a short window.
- [x] Kit 0.71 (dashboard 0.43, create-okjt-app 0.1.65): tabs on a card with more than fits (Kevin, 30 December 2026: "Perhaps we can use tabs for cards with a lot of information", then "move them onto the kit"). Naoa, Najenga and TenaFi had each built it: Naoa's `tabs` in the card's header is the one taken, for `AdminSectionCard` and `sections`; TenaFi's switch above chart cards is `CardTabs`. Added on the way: a part starts at its top, and a switch wider than a phone's card slides. Proved: cards and pages without tabs, built before and after, light and dark, 1280 and 390 px, both button shapes: computed styles, positions and pixels identical; a deliberate change of one colour was reported. Found: 0.70 raised the versions in `create-okjt-app`'s template but not its own version, so npm kept the one that starts projects on 0.67. A test now fails when the template falls behind the kit, and says to raise both. Najenga, Naoa and TenaFi deleted their own on 31 December 2026.
- [x] Kit 0.72 (dashboard 0.44, create-okjt-app 0.1.66): card headings as a glass pill with a line in the accent (`CardTitle`), no line between a card's header and body, and a new notifications panel in the opposite colours (Kevin, 31 December 2026, from Najenga's dashboard). On by default, as Kevin asks of a look he picked. `NotificationsPanel` takes in what Najenga and TenaFi had each drawn: marking one read (Najenga), a whole message opened in place (TenaFi). Proved: a page with a card, tabs and a side panel, before and after, light and dark, 1280 and 390 px, both button shapes: only the headings and the two header bands differ. Found: Najenga's notifications have always carried the page they are about, but its own panel never opened it. Next: the three projects delete their own.
- [x] Kit 0.73 (dashboard 0.45, create-okjt-app 0.1.67): `FormGrid` and `FormSections` (forms that fit their card, in parts when they are long), `QuickActionCards` and `FileDrop` (Kevin, 31 December 2026, from Najenga's milestone form, dashboard and receipt page: "aim to fix the issues on the kit and ensure all projects reuse it"). Measured at 1440 x 800 in the projects, on their branches: Najenga's create and edit pages scrolled by 105 to 223 px, TenaFi's billing, WiFi, campaign, property, profile and settings forms by 17 to 719 px, Naoa's venue form by 148 px; none does now. Left scrolling: Naoa's calendar month and the text of a TenaFi policy, which are not forms with parts. Nothing the kit had before looks different (compared at 1280 and 390 px). Next: the three projects' update pull requests, with 0.72.
- [x] Kit 0.74 (dashboard 0.46, create-okjt-app 0.1.68): the sidebar and header as glass cards (`shell.frame: 'glass'`), the sidebar with the theme's drawing, and its groups folded to one line each (`shell.navGroups: 'collapse'`) (Kevin, 31 December 2026: "add the bg graphics to the main sidebar and group links so they are not as overwhelming", "consistent with the glass theme"). Off by default, because a project's own sidebar classes are written for a dark sidebar. Tried in Najenga, Naoa and TenaFi, light and dark, 1440 and 390 px: every menu fits without scrolling, and axe finds nothing in Najenga's and Naoa's. Proved: the shell without the options, before and after, both button shapes, light and dark, 1280 and 390 px: computed styles, positions and pixels identical; a deliberate change of colour was reported. Found: the floating toolbar covered the foot of the open menu on phones; fixed for all. Next: the three projects, with 0.72 and 0.73.
- [x] Kit 0.75 (dashboard 0.47, laravel-kit): "Undo this change" in the version history, an option, off by default. Lifted from Najenga, whose history had it. Changed on the way: Najenga's puts the whole record back to how it was before the edit, so later edits to its other fields are lost; the kit's puts back only the fields that edit changed. `undo()` and `isUndoable()` are new methods, and `restoreVersion()` keeps its signature, because projects extend `Revision`. Compared the drawer with 0.71's at 1280 and 390 px with the option off: 120 elements, 0 differences; one deliberate colour change was reported. Najenga's 6d.7 (history, sharing and presence on the kit) is not done, on purpose: Najenga's are per project, and its sharing can resend and cancel an invitation and let someone leave, which the kit's can't.
- [x] Kit 0.75.1 (site 0.20.6, create-okjt-app 0.1.70): studio cards on a phone (Kevin, 31 December 2026, from okjtech.co.ke and tfe.okjtech.co.ke: "the cards are different sizes and the images don't fit as they should"). The card that turns or slides was 330 px wide beside 369 px cards, its screenshot cut at the sides, its top under the bar and its foot under the dots. A fix, not an option: it is the default for phones. Then, from the pictures ("can the pictures in the cards be wider and closer to the margins of the card"), the screenshot was taken to 8 px from the card's edge. Measured on okjt-app's home and work pages at 360, 393 and 430 px, with a screen shortened by the browser's bars; compared with 0.75 at 1280 and 640 px, every card and section has the same size and the styles match, while at 390 px the comparison reports the change. TFE is on site 0.18.1 and gets this when it moves up. Left: on a short phone (360 x 640) a stacked card has little room for its screenshot.
- [x] Consumers: Mkreativity moved onto these (its pull requests 21 to 24); Tena-host swapped `Partners` for `ShowcaseTabs` and its public pages dropped `uppercase` (131), as did Naoa (58), Najenga (131) and okjt-app. Left alone: Naoa's invitations and guest pages (the couple's own design) and Tena-host's dashboards (not on the kit yet). Kit candidate from these: `ShowcaseTabs` phones still lean with reduced motion (`motion-reduce:transform-none` doesn't reset Tailwind 4's `rotate`).

---

## 6. Stopping the drift from starting again

* **Fix it upstream first.** When a project fixes or extends a kit piece in
  its own code, it opens an OKJT issue labelled `kit-candidate` in the same
  PR, linking the local fix. The kit-rules snippet (R6) tells Claude Code to
  do this.
* **Drift report.** `npx okjt-drift` (in `@okjt/ui/tools`): lists local
  components whose names or exports match kit pieces (`*Modal`, `*Toolbar`,
  `useFilteredItems`, …), local CSS that overrides kit classes (selectors on
  `.admin-floating-toolbar`), and kit versions behind the latest. It runs
  monthly in each project's CI and posts a summary. It doesn't block merges.
* **The kit's CI tests against its consumers.** On every kit PR, build Naoa
  and Najenga against the PR's packages and run the style comparison, so a
  kit change that would alter a page is caught before release, not after.

---

## 7. Decisions needed

| # | Question | Recommendation |
|---|---|---|
| 1 | Is the order R1 → R6 right, or should M-Pesa (R5) come sooner because Naoa's Phase 7 is waiting on it? | Keep the order; Naoa's M-Pesa stays switched off until R5 |
| 2 | Inertia support through `@okjt/inertia` (4a)? | Yes |
| 3 | TFE: Tailwind 4 move as its own project, not part of this plan (4b)? | Yes |
| 4 | naoa-dt: rebuild as a Naoa wedding, or move onto the kit (4c)? | Rebuild as a Naoa wedding, after the wedding date |
| 5 | Go to 1.0 at the end of R2 (G11)? | Yes |
| 6 | Who reviews kit PRs that change server security (G9, S1, S3, S7, S8)? | Kevin, as Tena-host's CLAUDE.md already requires |

Rough total: **8 to 10 weeks** of kit work for R1 to R5, with consumer PRs
alongside. R1 alone fixes everything a project is currently blocked on.
