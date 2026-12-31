import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Home, Ticket, Receipt, Users, Settings } from 'lucide-react'
import { DashboardProvider, DashboardShell, revealSidebarItem } from '../dist/index.js'

const NAV = [
  { items: [{ label: 'Home', icon: Home, path: '/app' }] },
  { title: 'Selling', icon: Ticket, items: [
    { label: 'Tickets', icon: Ticket, path: '/app/tickets', id: 'nav-tickets' },
    { label: 'Payouts', icon: Receipt, path: '/app/payouts', badge: 3 },
  ] },
  { title: 'people', items: [
    { label: 'Guests', icon: Users, path: '/app/guests', id: 'nav-guests' },
    { label: 'Team', icon: Users, path: '/app/team' },
  ] },
  { title: 'Account', items: [{ label: 'Settings', icon: Settings, path: '/app/settings' }] },
]

function show(path, shell = { navGroups: 'collapse', frame: 'glass' }) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <QueryClientProvider client={new QueryClient()}>
        <DashboardProvider dashboard={{ home: { label: 'Home', path: '/app' }, shell: { logo: { src: '/l.png', darkSrc: '/d.png', alt: 'Logo', to: '/app' }, nav: NAV, ...shell } }}>
          <DashboardShell><p>Page</p></DashboardShell>
        </DashboardProvider>
      </QueryClientProvider>
    </MemoryRouter>,
  )
  return within(screen.getByRole('navigation', { name: 'Main' }))
}
const open = (nav) => nav.getAllByRole('button').filter((b) => b.getAttribute('aria-expanded') === 'true').map((b) => b.textContent)
const listOf = (nav, name) => document.getElementById(nav.getByRole('button', { name }).getAttribute('aria-controls'))

beforeEach(() => localStorage.clear())

describe("navGroups: 'collapse'", () => {
  it('opens the group of the current page, and only that one', () => {
    const nav = show('/app/guests')
    expect(open(nav)).toEqual(['People'])
    expect(listOf(nav, /Selling/).hasAttribute('inert')).toBe(true)
    expect(listOf(nav, 'People').hasAttribute('inert')).toBe(false)
  })

  it('opens one group at a time, closes on a second press and remembers it', () => {
    const nav = show('/app')
    expect(open(nav)).toEqual([])
    fireEvent.click(nav.getByRole('button', { name: /Selling/ }))
    expect(open(nav)).toEqual(['Selling'])
    expect(localStorage.getItem('okjt.sidebar.group')).toBe('Selling')
    fireEvent.click(nav.getByRole('button', { name: 'People' }))
    expect(open(nav)).toEqual(['People'])
    fireEvent.click(nav.getByRole('button', { name: 'People' }))
    expect(open(nav)).toEqual([])
  })

  it('shows what is new in a closed group on its line', () => {
    const nav = show('/app')
    expect(nav.getByRole('button', { name: 'Selling, 3 new' })).toBeTruthy()
  })

  it('leaves a group of one page as its link', () => {
    const nav = show('/app')
    expect(nav.queryByRole('button', { name: 'Account' })).toBeNull()
    expect(nav.getByRole('link', { name: 'Settings' })).toBeTruthy()
  })

  it('opens the group a tour step points into', () => {
    const nav = show('/app')
    act(() => revealSidebarItem('nav-tickets'))
    expect(open(nav)).toEqual(['Selling'])
  })

  it('on the rail, a group is one icon with its pages in a menu', () => {
    localStorage.setItem('okjt.sidebar.collapsed', '1')
    const nav = show('/app/guests', { navGroups: 'collapse', frame: 'glass', collapsible: true })
    fireEvent.click(nav.getByRole('button', { name: 'Selling, 3 new' }))
    fireEvent.click(within(screen.getByRole('menu')).getByRole('menuitem', { name: 'Payouts' }))
    expect(screen.queryByRole('menu')).toBeNull()
    expect(nav.getByRole('button', { name: /Selling/ }).className).toContain('bg-contrast/5')
  })
})

describe('shell.frame', () => {
  it('glass: a card with the drawing, the logo for each mode, and a header to match', () => {
    show('/app')
    const aside = document.querySelector('.admin-sidebar')
    expect(aside.className).toContain('lg:rounded-2xl')
    expect(aside.innerHTML).toContain('--okjt-drawing-lines')
    expect(aside.querySelectorAll('img')).toHaveLength(2)
    expect(document.getElementById('header').className).toContain('lg:rounded-2xl')
    // Padding, not a margin on the header: that would make every page 12 px taller than the window.
    expect(document.getElementById('header').className).not.toMatch(/\bmt-/)
    expect(document.getElementById('header').parentElement.className).toContain('lg:pt-3')
    expect(document.documentElement.style.getPropertyValue('--okjt-sidebar-w')).toBe('276px')
  })

  it('stays solid with open groups by default', () => {
    const nav = show('/app', {})
    expect(nav.queryAllByRole('button')).toHaveLength(0)
    expect(document.querySelector('.admin-sidebar').style.background).toContain('linear-gradient')
    expect(document.getElementById('header').className).not.toContain('rounded-2xl')
  })
})
