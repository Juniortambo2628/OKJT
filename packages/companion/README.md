# @okjt/companion

A companion home page: the first screen a signed-in person sees. It answers
"what is happening now, what do I need to do, and where do I find things",
inside a dashboard or on a public page.

Asked for by GenAlpha ("a landing page for authorised users, allowing users to
complete tasks in not more than 3 steps… reused across projects"), on the
pattern of Naoa's live invite.

```bash
npm i @okjt/companion @okjt/ui lucide-react
```

Add the package to Tailwind's sources, after the theme import:

```css
@source "../node_modules/@okjt/ui/dist";
@source "../node_modules/@okjt/companion/dist";
```

```jsx
import { CompanionPage, NowNext, TaskList, QuickActions, Notices, InfoCentre } from '@okjt/companion';
import { Link } from '@inertiajs/react';

<CompanionPage
  title="My day"
  intro="Saturday 13 December"
  nowNext={<NowNext items={programme} notice="Pitches start at 16:45" />}
  tasks={<TaskList tasks={tasks} linkAs={Link} />}
  quickActions={<QuickActions actions={actions} />}
  notices={<Notices notices={notices} />}
  info={<InfoCentre sections={sections} faqs={faqs} />}
/>
```

Each block is optional. On a phone they read in this order: now and next,
tasks, quick actions, notices, information. On a laptop now and next sits
beside quick actions, and notices run down the right.

## The blocks

- **`NowNext`**: give it `items` (`[{ title, start, end?, location?, current? }]`)
  and it works out the state each minute (`useNow`), or give it a `status`
  you worked out yourself (for a programme run by hand). It shows what is on,
  the minutes left and what is next, in a polite live region.
  `getLiveStatus(items, now)` is exported for the server or for tests.
- **`TaskList`**: `[{ id, label, description?, count?, done?, href?, onClick?, icon?, steps? }]`.
  An open task is one link (`linkAs`, e.g. Inertia's `Link`) or one button.
  Done tasks are listed apart. **A task is at most three steps away**
  (`MAX_STEPS`): give `steps` (a number, or the list of steps) and in
  development a task over the limit warns in the console. Put
  `expect(tasksOverLimit(tasks)).toEqual([])` in your tests.
- **`QuickActions`**: tiles. A tile with `href` is a link; the others open one
  shared `@okjt/ui` `Modal` on their own tab (`content` or `render()`), so a
  person can move between them without closing it. A sheet on phones.
- **`Notices`**: one-way announcements (`[{ id, title, body?, at?, urgent? }]`).
  Read ones are remembered on the device (localStorage). There is nothing to
  reply with, on purpose.
- **`InfoCentre`**: sections that open in place (`[{ id, title, body, text? }]`,
  `text` is what search reads when `body` is not a string) and FAQs
  (`[{ q, a }]`). A search box appears at five entries or more.
- **`CompanionSection`**: the card the blocks use, for a block of your own.
