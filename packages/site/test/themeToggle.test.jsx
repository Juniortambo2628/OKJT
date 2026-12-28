import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { SiteProvider, SiteNav, openSiteMenu, closeSiteMenu, toggleSiteMenu } from '../dist/index.js'

const base = {
  brand: { name: 'Acme', logo: { light: '/l.svg', dark: '/d.svg' } },
  nav: [{ to: '/work', label: 'Work' }],
  accountLinks: { home: { to: '/app', label: 'Dashboard' }, signIn: { to: '/login', label: 'Sign in' }, signUp: { to: '/join', label: 'Join' } },
  useAccount: () => ({ signedIn: false }),
}

// Stands in for @okjt/ui's ThemeToggle: whatever the project passes.
const Toggle = ({ className }) => <button type="button" className={className}>Switch to dark mode</button>

const nav = (site, props) => render(<MemoryRouter><SiteProvider site={site}><SiteNav {...props} /></SiteProvider></MemoryRouter>)

describe('site.themeToggle', () => {
  it('off (the default): the bar is as before, the menu button straight in the row', () => {
    const { container } = nav(base)
    expect(screen.queryByRole('button', { name: /switch to/i })).toBeNull()
    const menu = screen.getByRole('button', { name: 'Open menu' })
    expect(menu.parentElement).toBe(container.querySelector('header > div'))
    expect(menu).toHaveClass('rounded-full', 'p-2', 'lg:hidden', 'text-body')
  })

  it('on: shown beside the account links and beside the phone menu button', () => {
    nav({ ...base, themeToggle: Toggle })
    const toggles = screen.getAllByRole('button', { name: 'Switch to dark mode' })
    expect(toggles).toHaveLength(2)
    expect(toggles[0].parentElement).toHaveClass('hidden', 'lg:flex')
    const menu = screen.getByRole('button', { name: 'Open menu' })
    expect(menu.parentElement).toBe(toggles[1].parentElement)
    expect(menu.parentElement).toHaveClass('lg:hidden')
    fireEvent.click(menu)
    expect(screen.getByRole('button', { name: 'Close menu' })).toBeInTheDocument()
  })

  it('takes the bar\'s colours: white over the hero, the theme\'s once solid', () => {
    nav({ ...base, themeToggle: Toggle }, { overlay: true })
    expect(screen.getAllByRole('button', { name: 'Switch to dark mode' })[0]).toHaveClass('text-white/85')
  })

  it('on a solid bar, uses the body colour', () => {
    nav({ ...base, themeToggle: Toggle })
    expect(screen.getAllByRole('button', { name: 'Switch to dark mode' })[0]).toHaveClass('text-body', 'hover:text-ink')
  })
})

describe('site.useColorMode', () => {
  const logo = () => screen.getByRole('link', { name: 'Acme home' }).querySelector('img')

  it('left out, the solid bar keeps the dark logo', () => {
    nav(base)
    expect(logo()).toHaveAttribute('src', '/d.svg')
  })

  it('in dark mode, the solid bar shows the light logo; in light mode, the dark one', () => {
    const { unmount } = nav({ ...base, useColorMode: () => ({ mode: 'dark' }) })
    expect(logo()).toHaveAttribute('src', '/l.svg')
    unmount()
    nav({ ...base, useColorMode: () => ({ mode: 'light' }) })
    expect(logo()).toHaveAttribute('src', '/d.svg')
  })
})

// From TFE: a Back link and the signed-in person's bell and menu had only the
// toggle's slot, which is drawn twice (once for each width).
describe('site.HeaderStart, site.HeaderEnd, and the menu from elsewhere', () => {
  it('each is drawn once, at the two ends of the bar', () => {
    nav({ ...base, HeaderStart: ({ className }) => <a className={className} href="/up">Back</a>, HeaderEnd: ({ className }) => <button className={className}>Bell</button> })
    const back = screen.getByRole('link', { name: 'Back' })
    const bell = screen.getByRole('button', { name: 'Bell' })
    const pages = screen.getByRole('navigation', { name: 'Main' })
    expect(back.compareDocumentPosition(pages) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(pages.compareDocumentPosition(bell) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(bell.parentElement).toContainElement(screen.getByRole('button', { name: 'Open menu' }))
  })
  it('the phone menu opens, closes and toggles', () => {
    nav(base)
    const open = () => screen.queryByRole('button', { name: 'Close menu' }) !== null
    act(() => openSiteMenu()); act(() => openSiteMenu())
    expect(open()).toBe(true)
    act(() => toggleSiteMenu())
    expect(open()).toBe(false)
    act(() => toggleSiteMenu())
    act(() => closeSiteMenu())
    expect(open()).toBe(false)
  })
})
