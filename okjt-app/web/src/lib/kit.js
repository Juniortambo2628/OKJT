/**
 * What is in the OKJT kit, for its page (/kit). Only what is built; `code` is
 * its name in the packages, which kit.test.js looks for there, so a piece
 * that is renamed or taken out can't stay on the page.
 */

/** The studio's products that run on the kit, by slug: their package files say so, and Hatua's live site has its styles. This site does too, but it isn't in its own list of products (inStudioOrder). */
export const KIT_PROJECTS = ['mkreativity', 'naoa', 'najenga', 'tena', 'the-football-experience', 'tibu', 'hatua'];

const one = (title, text, ...code) => ({ title, text, code });

/** What people see, each with a picture. */
export const SCREENS = [
  {
    id: 'public-pages', name: 'Public pages', note: 'The site visitors see', image: 'work/najenga/01', alt: 'Najenga’s home page',
    title: 'A whole public site, in the project’s own look',
    items: [
      one('Heroes and photo cards', 'Large photos with light type, cards that open, folders, huge cards and rolling words.', 'PhotoHero', 'StudioHero', 'ImageCard', 'FolderCard', 'RollingWord'),
      one('Two-sided rows', 'A list on the left and the chosen part on the right, never taller than the screen.', 'ShowcaseTabs', 'FeatureExplorer'),
      one('Screens in a frame', 'A product’s screens in a browser or a phone, still or moving.', 'MediaFrame', 'PhoneFrame', 'ShowcaseCarousel'),
      one('Plans, questions and legal pages', 'Pricing cards, questions and answers, a contact form, and documents with their contents beside them.', 'PricingSection', 'FaqSection', 'ContactForm', 'LegalPage'),
      one('Found and shared properly', 'Each page’s own title, description and picture, for Google and for links sent on WhatsApp.', 'Seo', 'PageTags'),
    ],
  },
  {
    id: 'dashboard', name: 'Dashboards', note: 'One shape for every page', image: 'kit/admin', alt: 'Mkreativity’s signing page, with its table, side panel and toolbar',
    title: 'A dashboard where every page works the same way',
    items: [
      one('One card that fits the screen', 'Only its rows scroll. Its sections sit beside it, or in a row at the top on a phone.', 'AdminPageLayout', 'AdminSectionCard', 'SidePanelAside'),
      one('Tables that never scroll sideways', 'The columns people need, and the rest behind each row’s details.', 'AdminRecordTable'),
      one('One floating toolbar', 'Search, filters, views and the page’s actions, always in the same place.', 'AdminFloatingToolbar', 'AdminToolbarFilters'),
      one('A tab bar on phones', 'Its tabs come from the sidebar, so the two never drift apart.', 'DashboardTabBar'),
      one('Glass or plain, light or dark', 'Each project keeps its own colours and fonts from one theme file.', 'ThemeToggle'),
    ],
  },
  {
    id: 'rows', name: 'Records and actions', note: 'Pick a row, then act', image: 'kit/records', alt: 'A picked row, with its actions on the toolbar',
    title: 'Pick a row, and the toolbar shows what you can do',
    items: [
      one('Actions where you expect them', 'Edit, remove and send are on the toolbar for the rows you picked.', 'useRowSelection', 'AdminBulkActions'),
      one('One way to save', 'Confirm, save, say so, refresh. People who may only view don’t see the buttons.', 'useAdminAction', 'PermissionsProvider'),
      one('Undo instead of “are you sure?”', 'The item goes at once, and nothing is sent until the undo has passed.', 'undoable'),
      one('Nothing lost by accident', 'A warning before you leave with changes you haven’t saved.', 'useUnsavedChangesGuard'),
    ],
  },
  {
    id: 'dialogs', name: 'Dialogs', note: 'One look in every project', image: 'kit/dialog', alt: 'Mkreativity’s tour: topics on the left, words and a phone on the right',
    title: 'One dialog, in two columns',
    items: [
      one('Topics on the left, the details on the right', 'White with dark words on every page, dark ones too, with no lines inside.', 'DetailDialog', 'TwoPaneDialog', 'DIALOG'),
      one('A phone you can tap', 'A live example of the app inside the dialog.', 'PhoneFrame'),
      one('A sheet on small screens', 'Short dialogs rise from the bottom of a phone.', 'Modal'),
    ],
  },
  {
    id: 'forms', name: 'Forms', note: 'A section at a time', image: 'kit/form', alt: 'Naoa’s form for a guest, in four parts',
    title: 'Long forms, a section at a time',
    items: [
      one('Every section in reach', 'The parts are numbered on the left, and Save stays in view.', 'TwoPaneForm'),
      one('Mistakes you can find', 'The section with something to fix opens and says what it is.', 'TwoPaneForm'),
      one('Fields that agree', 'The same inputs, choices and steps in every project.', 'AdminInput', 'SegmentedControl', 'StepFlow'),
    ],
  },
  {
    id: 'search', name: 'Search', note: 'Pages and records', image: 'kit/search', alt: 'The search window over Mkreativity’s home page',
    title: 'One search, on the site and in the dashboard',
    items: [
      one('Finds it whatever the spelling', 'Capitals, accents and dashes don’t matter: “mpesa” finds M-Pesa.', 'SearchPalette'),
      one('Your records too', 'The server gives back only what the person signed in may see.', 'DashboardSearch'),
      one('From the keyboard', 'Ctrl or ⌘ and K opens it on any page.', 'useSearchKeys'),
    ],
  },
  {
    id: 'together', name: 'Working together', note: 'Teams, roles and history', image: 'kit/share', alt: 'Inviting someone as an owner, editor or viewer',
    title: 'Made for more than one person',
    items: [
      one('Owners, editors and viewers', 'Invite someone by email and choose what they may do.', 'ShareModal', 'AcceptInvitePage'),
      one('Who is here, and what changed', 'The people online, the page each one is on, and the latest changes.', 'ActivityPanel', 'CollaboratorAvatars'),
      one('Every version kept', 'See who changed what, and put an earlier version back.', 'VersionHistoryDrawer'),
      one('Notifications', 'A bell with what needs you.', 'NotificationsBell'),
    ],
  },
  {
    id: 'signing-in', name: 'Signing in', note: 'Passwords, passkeys and codes', image: 'kit/signin', alt: 'Mkreativity’s sign-in, with a password, a passkey or an emailed code',
    title: 'Signing in, the safe ways',
    items: [
      one('Passkeys', 'A fingerprint or a face instead of a password.', 'loginWithPasskey', 'PasskeyController'),
      one('Two-step codes', 'A second check from an authenticator app.', 'TwoFactorForm', 'TwoFactorController'),
      one('Google', 'Sign in with an account people already have.', 'GoogleButton', 'SocialAuthController'),
      one('Password again for what matters', 'Sensitive pages ask once more who you are.', 'ConfirmPasswordPage'),
    ],
  },
  {
    id: 'on-the-day', name: 'On the day', note: 'A companion page', image: 'work/mkreativity/12', alt: 'Mkreativity’s shoot day, with what is on now',
    title: 'What is on now, and what you need to do',
    items: [
      one('Now and next', 'What is happening, the minutes left and what follows, worked out each minute.', 'NowNext'),
      one('Tasks within three steps', 'Nothing someone has to do is further away than that.', 'TaskList'),
      one('Notices and answers', 'Announcements, quick actions, and the questions people ask on the day.', 'Notices', 'QuickActions', 'InfoCentre'),
    ],
  },
];

/** What runs behind the screens. */
export const SERVER = [
  {
    id: 'money', name: 'Payments and invoices', note: 'M-Pesa, cards and quotes',
    title: 'Money goes straight to the business',
    items: [
      one('M-Pesa', 'A payment prompt on the phone, checked against its exact amount, and looked up again if the answer gets lost.', 'StkPrompt', 'AdminMpesaSettings'),
      one('Cards, through Paystack', 'Checkout with signed notices, each applied once.', 'PaystackService'),
      one('Plans and limits', 'What each plan includes, checked before something is added.', 'Plans', 'Limits'),
      one('Quotes, VAT and invoices', 'Quotes from your own prices, a link to pay, and one numbered invoice per payment.', 'QuoteBuilder', 'TaxEngine', 'InvoiceIssuer'),
    ],
  },
  {
    id: 'messages', name: 'Messages', note: 'SMS, WhatsApp and email',
    title: 'Messages that are sent once and written down',
    items: [
      one('SMS', 'Through Africa’s Talking, tried again if the network fails.', 'AfricasTalkingGateway'),
      one('WhatsApp', 'Approved messages from the business’s own number, through Meta’s Cloud API.', 'CloudApiGateway'),
      one('A log of each one', 'Sent, failed and why, or skipped while it is switched off. Cleared after a set time.', 'MessageLog'),
      one('Contact messages', 'Questions from the public site, answered from the dashboard.', 'AdminContactMessages', 'ContactReply'),
    ],
  },
  {
    id: 'spaces', name: 'Accounts and workspaces', note: 'Each customer kept apart',
    title: 'One customer never sees another’s records',
    items: [
      one('Workspaces', 'A wedding, a building project or a job, each with its own people and records.', 'ResolveWorkspace', 'BelongsToWorkspace'),
      one('Roles on every request', 'The server checks what someone may do, not only the buttons on the page.', 'EnforceRole'),
      one('Teams', 'Staff who work on all of an account’s workspaces, or chosen ones.', 'HasTeam'),
      one('A console for the people who run it', 'Every workspace in details and counts, never its content, with a record of what was done.', 'ConsoleController', 'AuditLog'),
    ],
  },
  {
    id: 'content', name: 'Content and pictures', note: 'Changed without a developer',
    title: 'Words and pictures you can change yourself',
    items: [
      one('Site settings, page words and photos', 'Edited in the dashboard, live on the site.', 'AdminSiteSettings', 'AdminPageCopy', 'AdminPagePhotos'),
      one('A media library', 'Pictures made smaller as they are uploaded, and picked again instead of uploaded twice.', 'MediaLibrary', 'AdminMediaLibrary', 'MediaPicker'),
      one('Questions and answers', 'Written once, shown on the site.', 'AdminFaqs'),
    ],
  },
  {
    id: 'privacy', name: 'Privacy', note: 'Personal details, looked after',
    title: 'Personal details kept only as long as needed',
    items: [
      one('Delete my details', 'A page to ask on, a due date, and a record of the outcome.', 'ErasureRequestForm', 'ErasureRequest', 'AdminPrivacy'),
      one('Deleted when its time is up', 'Rules for how long each kind of record is kept, applied by themselves.', 'RetentionRule'),
    ],
  },
  {
    id: 'safe', name: 'Kept running', note: 'Backups, checks and switches',
    title: 'Backed up, watched and easy to switch off',
    items: [
      one('Backups that are tried out', 'The whole database, checked by restoring it somewhere safe.', 'BackupService'),
      one('A health page', 'What is working and what needs attention, in plain words.', 'AdminHealthPanel', 'DefaultChecks'),
      one('Switches', 'A new feature can be tried, and turned off again, without a release.', 'AdminSwitches'),
    ],
  },
  {
    id: 'start', name: 'Starting and releasing', note: 'From an idea to a live address',
    title: 'A new project starts with all of it',
    items: [
      one('One command to begin', 'Asks for the name, the colours and what people work on, and makes the site, the dashboard and the server.', 'create-okjt-app'),
      one('One theme', 'Colours and fonts in one file, checked so that words can be read on them.', 'okjt-theme'),
      one('Works in Inertia apps', 'The same pages in a project built with Laravel and Inertia.', 'InertiaRouter'),
      one('Tested, then released', 'Every change is tested, put live in one step, checked, and can be taken back.', 'deploy-kit'),
    ],
  },
];

/** What it is made with. */
export const TECHNOLOGIES = [
  'React', 'React Router', 'TanStack Query', 'React Hook Form', 'Tailwind CSS', 'Vite', 'Framer Motion', 'Inertia.js', 'Laravel', 'PHP', 'MySQL', 'Paystack',
  'WhatsApp Business API', 'GitHub Actions', 'Vitest', 'Node.js', 'M-Pesa (Daraja)', 'Africa’s Talking', 'Passkeys (WebAuthn)', 'Laravel Sanctum', 'Laravel Socialite', 'Playwright', 'axe', 'Lucide icons',
];

/** The packages it comes in, as they are named where they are published. */
export const PACKAGES = [
  { title: '@okjt/ui', text: 'The theme, buttons, badges, dialogs, search and messages everything else uses.' },
  { title: '@okjt/site', text: 'The public pages.' },
  { title: '@okjt/dashboard', text: 'The dashboard, signing in and working together.' },
  { title: '@okjt/companion', text: 'The page for the day itself: now, next and what to do.' },
  { title: '@okjt/inertia', text: 'The same pages in an Inertia app.' },
  { title: 'okjt/laravel-kit', text: 'The server: accounts, payments, messages, privacy and backups.' },
  { title: 'create-okjt-app', text: 'Starts a new project with all of it.' },
];
