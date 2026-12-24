import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { JourneyChapter, SiteNav, SiteProvider } from '../dist/index.js'

const site = { brand: { name: 'Acme', logo: { light: '/l.svg', dark: '/d.svg' } }, nav: [] }
const show = (what) => render(<MemoryRouter><SiteProvider site={site}>{what}</SiteProvider></MemoryRouter>)

it('Journey: the number is in the accent, and the tip in the accent for filled cards', () => {
  show(<JourneyChapter index={0} chapter={{ id: 'a', when: 'day one', title: 'Meet', intro: 'Hello', steps: [], details: [], tip: 'Bring tea', media: {} }} />)
  expect(screen.getByText('01')).toHaveClass('text-accent')
  expect(screen.getByText('Good to Know')).toHaveClass('text-accent-on-fill')
})

it("SiteNav: a menu's arrow is never smaller than 24 pixels", () => {
  const mega = { id: 'm', buttonLabel: 'show all', items: [], columns: [], groups: [] }
  render(<MemoryRouter><SiteProvider site={{ ...site, nav: [{ to: '/work', label: 'Work', mega }], accountLinks: { home: { to: '/app', label: 'Dashboard' }, signIn: { to: '/login', label: 'Sign in' }, signUp: { to: '/join', label: 'Join' } }, useAccount: () => ({ signedIn: false }) }}><SiteNav /></SiteProvider></MemoryRouter>)
  expect(screen.getByRole('button', { name: 'Work: show all' })).toHaveClass('min-h-[24px]', 'min-w-[24px]')
})
