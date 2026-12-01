import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Shield } from 'lucide-react'
import { SiteProvider, SiteNav, SiteFooter, SectionNav, ShowcaseCarousel } from '../dist/index.js'

const base = {
  brand: { name: 'Acme', logo: { light: '/l.svg', dark: '/d.svg' } },
  nav: [{ to: '/work', label: 'Work' }, { to: '/about', label: 'About' }],
  accountLinks: { home: { to: '/app', label: 'Dashboard' }, signIn: { to: '/login', label: 'Sign in' }, signUp: { to: '/join', label: 'Join' } },
  useAccount: () => ({ signedIn: false }),
  footer: {
    watermark: 'Acme', about: 'About Acme', copyright: 'Acme',
    columns: [{ title: 'Company', links: [{ to: '/about', label: 'About' }, { to: '/work', label: 'Work' }] }],
    promises: [{ icon: Shield, text: 'Safe' }],
    madeBy: { label: 'Made by', href: 'https://example.com', logo: '/m.svg', name: 'Maker' },
  },
}

const page = (ui, site = base, path = '/work') => render(
  <MemoryRouter initialEntries={[path]}><SiteProvider site={site}>{ui}</SiteProvider></MemoryRouter>,
)

const dots = (container) => container.querySelectorAll('.okjt-hover-dot')
const sections = [{ id: 'one', label: 'One' }, { id: 'two', label: 'Two' }, { id: 'three', label: 'Three' }]
const items = [{ title: 'First', media: 'a', tags: [] }, { title: 'Second', media: 'b', tags: [] }]

describe('site.linkHover', () => {
  describe('off (the default): pages look as before', () => {
    it('adds no dot anywhere and keeps the labels as plain text', () => {
      const { container } = page(<><SiteNav /><SectionNav sections={sections} label="Sections" /><SiteFooter cta={false} /><ShowcaseCarousel items={items} /></>)
      expect(dots(container)).toHaveLength(0)
      expect(container.querySelector('.group\\/mark')).toBeNull()
      // The nav link's only child is its text, as before.
      const about = screen.getAllByRole('link', { name: 'About' })[0]
      expect(about.childNodes).toHaveLength(1)
      expect(about.firstChild.nodeType).toBe(Node.TEXT_NODE)
    })

    it('keeps today\'s classes on a section chip and a footer link', () => {
      page(<><SectionNav sections={sections} label="Sections" /><SiteFooter cta={false} /></>)
      expect(screen.getByRole('link', { name: 'Two' }).className)
        .toBe('shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-colors bg-surface text-soft hover:text-ink')
      const footerAbout = screen.getByRole('contentinfo').querySelector('a[href="/about"]')
      expect(footerAbout.className).toBe('text-white/70 transition-colors hover:text-white')
    })
  })

  describe("'dot'", () => {
    const site = { ...base, linkHover: 'dot' }

    it('marks each nav link but the current page', () => {
      page(<SiteNav />, site, '/work')
      const nav = screen.getByRole('navigation', { name: 'Main' })
      const about = [...nav.querySelectorAll('a')].find((a) => a.textContent === 'About')
      const work = nav.querySelector('[aria-current="page"]')
      expect(about.querySelector('.okjt-hover-dot')).not.toBeNull()
      expect(about.className).toContain('group/mark')
      expect(work.querySelector('.okjt-hover-dot')).toBeNull()
    })

    it('marks every section chip but the one being read', () => {
      const { container } = page(<SectionNav sections={sections} label="Sections" />, site)
      expect(dots(container)).toHaveLength(2)
      expect(container.querySelector('[aria-current] .okjt-hover-dot')).toBeNull()
    })

    it('marks footer links, keeping their names for screen readers', () => {
      page(<SiteFooter cta={false} />, site)
      const footer = screen.getByRole('contentinfo')
      expect(dots(footer)).toHaveLength(2)
      expect(footer.querySelector('.okjt-hover-dot').getAttribute('aria-hidden')).toBe('true')
      expect(screen.getAllByRole('link', { name: 'About' }).length).toBeGreaterThan(0)
    })

    it('uses the dot instead of the mobile menu\'s background hover', () => {
      page(<SiteNav />, site)
      fireEvent.click(screen.getByRole('button', { name: 'Open menu' }))
      const menu = screen.getAllByRole('navigation', { name: 'Main' })[1]
      const about = [...menu.querySelectorAll('a')].find((a) => a.textContent === 'About')
      expect(about.className).not.toContain('hover:bg-tint')
      expect(about.querySelector('.okjt-hover-dot')).not.toBeNull()
    })

    it('slides only when motion is welcome', () => {
      const { container } = page(<SectionNav sections={sections} label="Sections" />, site)
      const label = container.querySelector('.okjt-hover-dot').nextElementSibling
      expect(label.className).toContain('motion-safe:group-hover/mark:translate-x-1.5')
      expect(label.className).not.toMatch(/(^|\s)group-hover\/mark:translate/)
    })
  })
})
