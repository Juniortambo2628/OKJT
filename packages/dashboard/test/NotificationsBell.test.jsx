import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { NotificationsBell, DashboardProvider } from '../dist/index.js'

const items = () => [
  { id: 'a', title: 'Receipt read', message: 'Ksh 2,500', read_at: null, created_at: new Date().toISOString() },
  { id: 'b', title: 'Invited', message: 'to Kitengela', read_at: null, created_at: new Date().toISOString() },
]
// A server that remembers what was marked read.
const apiWith = (list = items()) => ({
  get: vi.fn(async () => ({ data: list.map((n) => ({ ...n })) })),
  post: vi.fn(async (path) => {
    for (const n of list) if (path.includes(`/${n.id}`)) n.read_at = new Date().toISOString()
    return {}
  }),
})
const renderBell = (api, props = {}) => render(
  <MemoryRouter><DashboardProvider dashboard={{ api }}><NotificationsBell {...props} /><p>Outside</p></DashboardProvider></MemoryRouter>
)

describe('NotificationsBell', () => {
  it('closes on a click outside and on Escape', async () => {
    renderBell(apiWith())
    const bell = await screen.findByRole('button', { name: 'Notifications, 2 unread' })
    fireEvent.click(bell)
    expect(screen.getByText('Receipt read')).toBeInTheDocument()
    fireEvent.mouseDown(screen.getByText('Outside'))
    await waitFor(() => expect(screen.queryByText('Receipt read')).toBeNull())
    fireEvent.click(bell)
    expect(screen.getByText('Receipt read')).toBeInTheDocument()
    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByText('Receipt read')).toBeNull())
  })

  it('draws the project\'s own button and panel on the kit\'s behaviour, and marks one read', async () => {
    const api = apiWith()
    renderBell(api, {
      markOnePath: '/notifications/:id/read',
      renderButton: ({ toggle, unreadCount }) => <button type="button" onClick={toggle}>House bell {unreadCount}</button>,
      renderPanel: ({ notifications, markRead, close }) => (
        <ul aria-label="House panel">
          {notifications.filter((n) => !n.read_at).map((n) => <li key={n.id}>{n.title}<button type="button" onClick={() => markRead(n.id)}>Read {n.id}</button></li>)}
          <li><button type="button" onClick={close}>Close</button></li>
        </ul>
      ),
    })
    fireEvent.click(await screen.findByRole('button', { name: 'House bell 2' }))
    expect(screen.getByRole('list', { name: 'House panel' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Read a' }))
    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/notifications/a/read'))
    expect(await screen.findByRole('button', { name: 'House bell 1' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('list', { name: 'House panel' })).toBeNull()
  })

  it('takes markOnePath as a function', async () => {
    const api = apiWith()
    renderBell(api, {
      markOnePath: (id) => `/inbox/${id}`,
      renderButton: ({ toggle }) => <button type="button" onClick={toggle}>Bell</button>,
      renderPanel: ({ markRead }) => <button type="button" onClick={() => markRead('b')}>Read b</button>,
    })
    fireEvent.click(await screen.findByRole('button', { name: 'Bell' }))
    fireEvent.click(screen.getByRole('button', { name: 'Read b' }))
    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/inbox/b'))
  })
})

describe('NotificationsPanel, the kit\'s own', () => {
  const old = new Date(Date.now() - 30 * 864e5).toISOString()
  const list = () => [
    { id: 'a', title: 'Receipt read', message: 'Ksh 2,500 for cement', read_at: null, created_at: new Date().toISOString() },
    { id: 'b', title: 'Weekly report', link: '/reports', read_at: null, created_at: old },
    { id: 'c', title: 'Backup made', read_at: old, created_at: old },
  ]
  const open = async (api, props) => {
    renderBell(api, props)
    fireEvent.click(await screen.findByRole('button', { name: /^Notifications/ }))
    return screen.getByRole('region', { name: 'Notifications' })
  }

  it('is in the opposite colours, by day, with the heading as the glass pill', async () => {
    const panel = await open(apiWith(list()))
    expect(panel).toHaveClass('okjt-contrast')
    expect(within(panel).getByRole('heading', { level: 2 })).toHaveAttribute('data-card-title')
    expect(within(panel).getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(['Today', 'Earlier'])
    expect(panel.querySelectorAll('[class*="border-b"]')).toHaveLength(0)
  })

  it('opens a whole message here and marks it read; the round button only marks', async () => {
    const api = apiWith(list())
    const panel = await open(api, { markOnePath: '/notifications/:id/read' })
    const row = within(panel).getByRole('button', { name: /^Receipt read/ })
    expect(row).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(row)
    expect(row).toHaveAttribute('aria-expanded', 'true')
    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/notifications/a/read'))
    fireEvent.click(within(panel).getByRole('button', { name: 'Mark as read: Weekly report' }))
    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/notifications/b/read'))
    await waitFor(() => expect(within(panel).queryByRole('button', { name: 'Mark All Read' })).toBeNull())
  })

  it('has no button on one with nothing to open, and none to mark without markOnePath', async () => {
    const panel = await open(apiWith(list()))
    expect(within(panel).queryByRole('button', { name: /Backup made/ })).toBeNull()
    expect(within(panel).queryByRole('button', { name: /^Mark as read/ })).toBeNull()
  })

  it('says when marking failed', async () => {
    const api = apiWith(list())
    api.post = vi.fn(async () => { throw new Error('offline') })
    const panel = await open(api)
    fireEvent.click(within(panel).getByRole('button', { name: 'Mark All Read' }))
    expect(await within(panel).findByRole('alert')).toHaveTextContent("didn't save")
  })

  it('keeps the kit\'s panel for a bell with only its own button', async () => {
    renderBell(apiWith(list()), { renderButton: ({ toggle }) => <button type="button" onClick={toggle}>House bell</button> })
    fireEvent.click(await screen.findByRole('button', { name: 'House bell' }))
    expect(screen.getByRole('region', { name: 'Notifications' })).toBeInTheDocument()
  })
})
