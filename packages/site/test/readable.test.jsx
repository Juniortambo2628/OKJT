import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { JourneyChapter, SiteProvider } from '../dist/index.js'

const site = { brand: { name: 'Acme', logo: { light: '/l.svg', dark: '/d.svg' } }, nav: [] }
const show = (what) => render(<MemoryRouter><SiteProvider site={site}>{what}</SiteProvider></MemoryRouter>)

it('Journey: the number is in the accent, and the tip in the accent for filled cards', () => {
  show(<JourneyChapter index={0} chapter={{ id: 'a', when: 'day one', title: 'Meet', intro: 'Hello', steps: [], details: [], tip: 'Bring tea', media: {} }} />)
  expect(screen.getByText('01')).toHaveClass('text-accent')
  expect(screen.getByText('Good to Know')).toHaveClass('text-accent-on-fill')
})
