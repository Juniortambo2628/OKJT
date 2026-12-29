import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { SiteNav, SiteProvider } from '../dist/index.js'
import { HugeCard } from '../dist/studio.js'

const mega = (id) => ({ id, buttonLabel: 'show all', Menu: ({ id: at }) => <div id={at}>{`The ${id} menu`}</div>, MobileList: () => <p>{`The ${id} list`}</p> })
const site = {
  brand: { name: 'Acme', logo: { light: '/l.svg', dark: '/d.svg' } },
  nav: [
    { to: '/services', label: 'Services', mega: mega('services') },
    { to: '/about', label: 'Studio', mega: mega('studio'), within: ['/kit'] },
    { to: '/prices', label: 'Prices' },
  ],
  accountLinks: { home: { to: '/app', label: 'Dashboard' }, signIn: { to: '/login', label: 'Sign in' }, signUp: { to: '/join', label: 'Join' } },
  useAccount: () => ({ signedIn: false }),
}
const at = (path) => render(<MemoryRouter initialEntries={[path]}><SiteProvider site={site}><SiteNav /></SiteProvider></MemoryRouter>)

describe('SiteNav with several large menus (okjtech.co.ke)', () => {
  it('opens each item\'s own menu, one at a time', async () => {
    const user = userEvent.setup()
    at('/')
    await user.hover(screen.getByRole('link', { name: 'Studio' }))
    expect(screen.getByText('The studio menu')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Services: show all' })).toHaveAttribute('aria-expanded', 'false')
    await user.hover(screen.getByRole('link', { name: 'Services' }))
    expect(screen.getByText('The services menu')).toBeInTheDocument()
    expect(screen.queryByText('The studio menu')).toBeNull()
    await user.hover(screen.getByRole('link', { name: 'Prices' }))
    expect(screen.queryByText('The services menu')).toBeNull()
  })
  it('works from the keyboard: the arrow opens, moves to another, closes; Escape closes', () => {
    at('/')
    const [services, studio] = ['Services', 'Studio'].map((n) => screen.getByRole('button', { name: `${n}: show all` }))
    fireEvent.click(services, { detail: 0 })
    fireEvent.click(studio, { detail: 0 })
    expect(studio).toHaveAttribute('aria-expanded', 'true')
    expect(services).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(studio, { detail: 0 })
    expect(screen.queryByText('The studio menu')).toBeNull()
    fireEvent.click(services, { detail: 0 })
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByText('The services menu')).toBeNull()
  })
  it('shows an item as the current one on the pages its menu holds (`within`)', () => {
    at('/kit')
    expect(screen.getByRole('link', { name: 'Studio' })).toHaveClass('bg-surface')
    expect(screen.getByRole('link', { name: 'Services' })).not.toHaveClass('bg-surface')
  })
  it('puts every list in the phone menu', () => {
    at('/')
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    expect(screen.getByText('The services list')).toBeInTheDocument()
    expect(screen.getByText('The studio list')).toBeInTheDocument()
  })
})

describe('HugeCard with several buttons', () => {
  const show = (more) => render(<MemoryRouter><HugeCard title="Naoa" more={more} /></MemoryRouter>)
  it('puts a quick look and the page side by side', () => {
    const look = vi.fn()
    show([{ label: 'A quick look', about: 'Naoa', onClick: look }, { label: 'View project', about: 'Naoa', to: '/projects/naoa' }])
    const quick = screen.getByRole('button', { name: 'A Quick Look: Naoa' })
    const page = screen.getByRole('link', { name: 'View Project: Naoa' })
    expect(page).toHaveAttribute('href', '/projects/naoa')
    expect(quick.parentElement).toBe(page.parentElement)
    fireEvent.click(quick)
    expect(look).toHaveBeenCalled()
  })
  it('one button is drawn as it always was, and an empty list draws nothing', () => {
    const { unmount } = show({ label: 'See more', to: '/x' })
    expect(screen.getByRole('link', { name: 'See More' }).className).toMatch(/hover:bg-white\/20 mt-5$/)
    unmount()
    show([false])
    expect(screen.queryByRole('link')).toBeNull()
  })
})
