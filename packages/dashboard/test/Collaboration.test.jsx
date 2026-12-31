import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ConfirmHost, PermissionsProvider } from '@okjt/ui'
import {
  DashboardProvider, CollaborationProvider, useCollaboration, CollaboratorAvatar, ShareModal, VersionHistoryDrawer, ActivityPanel,
  moduleForPathIn, initials,
} from '../dist/index.js'

const modules = [
  { key: 'dashboard', path: '/admin', label: 'Dashboard' },
  { key: 'expenses', path: '/admin/expenses', label: 'Expenses' },
]

function setup(api, { path = '/admin/expenses', role = 'owner', settings = {} } = {}) {
  return ({ children }) => (
    <MemoryRouter initialEntries={[path]}>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <PermissionsProvider value={{ role, isOwner: role === 'owner', canEdit: role !== 'viewer' }}>
          <DashboardProvider dashboard={{ api, modules, ...settings }}>{children}</DashboardProvider>
        </PermissionsProvider>
      </QueryClientProvider>
    </MemoryRouter>
  )
}

function Here() {
  const { module, othersHere, badges } = useCollaboration()
  return <p>{module}: {othersHere.map((p) => p.name).join(', ')} / {badges.expenses ?? 0}</p>
}

describe('working together', () => {
  it('finds the module of a path, longest match first', () => {
    expect(moduleForPathIn(modules, '/admin/expenses/12')?.key).toBe('expenses')
    expect(moduleForPathIn(modules, '/admin')?.key).toBe('dashboard')
    expect(initials('Amina Odhiambo')).toBe('AO')
  })

  it('reports the page it is on and shows who else is there', async () => {
    const api = { post: vi.fn(async () => ({ data: { presence: [{ id: 2, name: 'Bo', current_module: 'expenses' }], badges: { expenses: 3 } } })) }
    render(<CollaborationProvider><Here /></CollaborationProvider>, { wrapper: setup(api) })
    await waitFor(() => expect(screen.getByText('expenses: Bo / 3')).toBeInTheDocument())
    expect(api.post).toHaveBeenCalledWith('/collaboration/heartbeat', { module: 'expenses', path: '/admin/expenses' })
  })

  it("names a person's page from the project's modules", () => {
    render(<CollaboratorAvatar person={{ id: 1, name: 'Ann Lee', current_module: 'expenses' }} />, { wrapper: setup({}) })
    expect(screen.getByTitle('Ann Lee — on Expenses')).toHaveTextContent('AL')
  })

  it('names its two buttons in Title Case', async () => {
    const api = { get: vi.fn(async () => ({ data: { data: [] } })), post: vi.fn(async () => ({ data: { presence: [], badges: {} } })) }
    render(<CollaborationProvider><ActivityPanel /></CollaborationProvider>, { wrapper: setup(api) })
    expect(await screen.findByRole('button', { name: 'Version History' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Invite Collaborators' })).toBeInTheDocument()
  })

  it("lists collaborators and invites with the project's roles", async () => {
    const api = {
      get: vi.fn(async () => ({ data: [{ id: 1, name: 'Own Er', email: 'o@x.co', role: 'owner', is_you: true }] })),
      post: vi.fn(async () => ({ data: { invite_link: 'https://x.co/accept', emailed: true } })),
    }
    const roles = [{ value: 'owner', label: 'Lead', description: 'All' }, { value: 'viewer', label: 'Watcher', description: 'Look only' }]
    render(<ShareModal isOpen onClose={() => {}} />, { wrapper: setup(api, { settings: { roles, roleLabel: (r) => roles.find((x) => x.value === r)?.label } }) })
    await waitFor(() => expect(screen.getByText('Own Er')).toBeInTheDocument())
    expect(api.get).toHaveBeenCalledWith('/collaborators')
    expect(screen.getAllByText('Watcher').length).toBeGreaterThan(0)
  })

  it("shows changes made by nobody signed in under the project's name for them", async () => {
    const api = { get: vi.fn(async () => ({ data: { data: [{ id: 9, action: 'created', module: 'expenses', subject_label: 'Cement', changes: [], restorable: true, created_at: new Date().toISOString(), user: null }], current_page: 1, last_page: 1 } })) }
    render(<VersionHistoryDrawer module="expenses" onClose={() => {}} />, { wrapper: setup(api, { settings: { anonymousName: 'A visitor' } }) })
    await waitFor(() => expect(screen.getByText('A visitor')).toBeInTheDocument())
    expect(api.get).toHaveBeenCalledWith('/revisions', { params: { module: 'expenses', page: 1 } })
  })

  describe('undoing one change', () => {
    const edit = { id: 9, action: 'updated', module: 'expenses', subject_label: 'Cement', changes: [{ field: 'title', before: 'Sand', after: 'Cement' }], restorable: true, undoable: true, created_at: new Date().toISOString(), user: null }
    const added = { ...edit, id: 8, action: 'created', subject_label: 'Nails', changes: [], undoable: false }
    const history = () => ({
      get: vi.fn(async () => ({ data: { data: [edit, added], current_page: 1, last_page: 1 } })),
      post: vi.fn(async () => ({ data: { restored: 1 } })),
    })
    const undo = { componentDefaults: { VersionHistory: { undo: true } } }

    it('is not offered unless the project turns it on', async () => {
      render(<VersionHistoryDrawer module="expenses" onClose={() => {}} />, { wrapper: setup(history()) })
      expect(await screen.findAllByRole('button', { name: 'Restore this version' })).toHaveLength(2)
      expect(screen.queryByRole('button', { name: 'Undo this change' })).not.toBeInTheDocument()
    })

    it('asks first, then undoes that edit', async () => {
      const api = history()
      const onRestored = vi.fn()
      render(<><ConfirmHost /><VersionHistoryDrawer module="expenses" onClose={() => {}} onRestored={onRestored} /></>, { wrapper: setup(api, { settings: undo }) })
      // One button: the edit has it, adding a record doesn't.
      fireEvent.click(await screen.findByRole('button', { name: 'Undo this change' }))
      expect(await screen.findByRole('alertdialog', { name: 'Undo this change?' })).toBeInTheDocument()
      expect(api.post).not.toHaveBeenCalled()
      fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
      await waitFor(() => expect(onRestored).toHaveBeenCalled())
      expect(api.post).toHaveBeenCalledWith('/revisions/9/restore', { undo: true })
    })

    it('is not offered to someone who can only look', async () => {
      render(<VersionHistoryDrawer module="expenses" onClose={() => {}} />, { wrapper: setup(history(), { role: 'viewer', settings: undo }) })
      expect(await screen.findByText('Nails')).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Undo this change' })).not.toBeInTheDocument()
    })
  })
})

describe('collaborators\' colours', () => {
  const light = (rgb) => rgb.map((x) => (x / 255 <= 0.03928 ? x / 255 / 12.92 : ((x / 255 + 0.055) / 1.055) ** 2.4)).reduce((sum, x, i) => sum + x * [0.2126, 0.7152, 0.0722][i], 0)
  it('leave the white initials readable, 4.5 to 1 or more', () => {
    for (let id = 0; id < 7; id += 1) {
      const { container, unmount } = render(<CollaboratorAvatar person={{ id, name: 'Ann Bee' }} />, { wrapper: setup({ get: vi.fn(async () => ({ data: [] })) }) })
      const rgb = container.querySelector('[title="Ann Bee"]').style.background.match(/\d+/g).map(Number)
      expect(1.05 / (light(rgb) + 0.05)).toBeGreaterThanOrEqual(4.5)
      unmount()
    }
  })
})
