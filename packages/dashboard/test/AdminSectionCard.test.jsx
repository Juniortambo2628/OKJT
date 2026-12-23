import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { AdminPageLayout, AdminSectionCard, useSection } from '../dist/index.js'
import { expectFitsViewport } from '../dist/testing.js'
import { renderHook } from '@testing-library/react'

// The one-card workspace (GenAlpha, 7 Dec: "one card that fits the main area, only its content scrolls").

const sections = [
  { id: 'workspace', label: 'Workspace', badge: 3, description: 'What the team has added', render: () => <p>Cards here</p> },
  { id: 'ratings', label: 'Ratings', title: 'Ratings to confirm', render: () => <p>Ratings here</p>, footer: <button type="button">Confirm all</button> },
  { id: 'lines', label: 'Lines', content: <p>Lines here</p> },
]

const aside = () => screen.getByRole('complementary', { name: 'Team session' })

beforeEach(() => {
  localStorage.clear()
  window.history.replaceState(null, '', '/mentor')
})

describe('AdminSectionCard', () => {
  it('names its body region after its title and pins the footer outside it', () => {
    render(<AdminSectionCard title="Ratings" description="Check each one" footer={<button type="button">Save</button>}><p>Body</p></AdminSectionCard>)
    const region = screen.getByRole('region', { name: 'Ratings' })
    expect(within(region).getByText('Body')).toBeInTheDocument()
    expect(within(region).queryByRole('button', { name: 'Save' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument()
    expect(screen.getByText('Check each one')).toBeInTheDocument()
  })

  it('positions its body, so sr-only labels inside it cannot stretch the page (found in GenAlpha: 88px)', () => {
    render(<AdminSectionCard title="Ratings"><label className="sr-only" htmlFor="x">Why</label><input id="x" /></AdminSectionCard>)
    expect(screen.getByRole('region', { name: 'Ratings' }).className.split(' ')).toContain('relative')
  })

  it('gives the body a tab stop only while it scrolls', () => {
    render(<AdminSectionCard title="Long"><p>Body</p></AdminSectionCard>)
    const region = screen.getByRole('region', { name: 'Long' })
    expect(region).not.toHaveAttribute('tabindex')

    Object.defineProperty(region, 'scrollHeight', { configurable: true, value: 900 })
    Object.defineProperty(region, 'clientHeight', { configurable: true, value: 400 })
    const observers = []
    const RO = class { constructor(cb) { this.cb = cb; observers.push(this) } observe() {} disconnect() {} }
    const real = globalThis.ResizeObserver
    globalThis.ResizeObserver = RO
    try {
      const { unmount } = render(<AdminSectionCard title="Tall"><p>Body</p></AdminSectionCard>)
      const tall = screen.getByRole('region', { name: 'Tall' })
      Object.defineProperty(tall, 'scrollHeight', { configurable: true, value: 900 })
      Object.defineProperty(tall, 'clientHeight', { configurable: true, value: 400 })
      act(() => observers.forEach((o) => o.cb()))
      expect(tall).toHaveAttribute('tabindex', '0')
      unmount()
    } finally {
      globalThis.ResizeObserver = real
    }
  })
})

describe('AdminPageLayout sections', () => {
  it('shows only the active section, in one card, with the switcher built from the sections', () => {
    render(<AdminPageLayout hero={<h1>Team session</h1>} sections={sections} sectionsTitle="Team session" />)
    expect(screen.getAllByRole('region')).toHaveLength(1)
    expect(screen.getByRole('region', { name: 'Workspace' })).toHaveTextContent('Cards here')
    expect(screen.queryByText('Ratings here')).toBeNull()
    expect(within(aside()).getByRole('button', { name: /Workspace/ })).toHaveTextContent('3')
  })

  it('switches section, keeps it in the address and moves focus to the new heading', () => {
    const onSectionChange = vi.fn()
    render(<AdminPageLayout hero={<h1>Team session</h1>} sections={sections} sectionsTitle="Team session" onSectionChange={onSectionChange} />)
    fireEvent.click(within(aside()).getByRole('button', { name: /Ratings/ }))

    expect(screen.getByRole('region', { name: 'Ratings to confirm' })).toHaveTextContent('Ratings here')
    expect(screen.getByRole('button', { name: 'Confirm all' })).toBeInTheDocument()
    expect(window.location.search).toBe('?section=ratings')
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Ratings to confirm' }))
    expect(onSectionChange).toHaveBeenCalledWith('ratings')
  })

  it('opens the section named in the address, and falls back to the first for an unknown one', () => {
    window.history.replaceState(null, '', '/mentor?section=lines')
    const { unmount } = render(<AdminPageLayout hero={<h1>T</h1>} sections={sections} />)
    expect(screen.getByRole('region', { name: 'Lines' })).toHaveTextContent('Lines here')
    expect(document.activeElement).toBe(document.body)
    unmount()

    window.history.replaceState(null, '', '/mentor?section=nope')
    render(<AdminPageLayout hero={<h1>T</h1>} sections={sections} />)
    expect(screen.getByRole('region', { name: 'Workspace' })).toBeInTheDocument()
  })

  it('keeps the router\'s history state when it changes the address', () => {
    window.history.replaceState({ page: 'inertia-page' }, '', '/mentor')
    render(<AdminPageLayout hero={<h1>T</h1>} sections={sections} sectionsTitle="Team session" />)
    fireEvent.click(within(aside()).getByRole('button', { name: /Lines/ }))
    expect(window.history.state).toEqual({ page: 'inertia-page' })
  })

  it('puts children above the card, and fits the viewport', () => {
    const { container } = render(<AdminPageLayout hero={<h1>T</h1>} sections={sections}><p>Phase clock</p></AdminPageLayout>)
    const clock = screen.getByText('Phase clock')
    const card = container.querySelector('[data-section-card]')
    expect(clock.compareDocumentPosition(card) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(card.contains(clock)).toBe(false)
    expect(container.querySelector('[data-layout]')).toHaveAttribute('data-layout', 'fill')
  })

  it('keeps the switcher on phones even when the page also passes a panel that has none (found in GenAlpha)', () => {
    const { container } = render(<AdminPageLayout hero={<h1>T</h1>} sections={sections} sectionsTitle="Team session" panel={{ id: 'pages', title: 'Pages', mobile: false, desktopOnly: true }} />)
    const chips = container.querySelector('.lg\\:hidden [role="navigation"]')
    expect(chips).not.toBeNull()
    expect(within(chips).getByRole('button', { name: /Lines/ })).toBeInTheDocument()
    expect(aside()).toBeInTheDocument()
  })

  it('works in the bold look too', () => {
    render(<AdminPageLayout variant="bold" hero={<h1>T</h1>} sections={sections} sectionsTitle="Team session" />)
    expect(screen.getByRole('region', { name: 'Workspace' })).toBeInTheDocument()
    fireEvent.click(within(aside()).getByRole('button', { name: /Lines/ }))
    expect(screen.getByRole('region', { name: 'Lines' })).toBeInTheDocument()
  })

  it('compact: the section links show names only, and the card keeps the description', () => {
    const described = [{ id: 'a', label: 'Brief', description: 'What the work is for', content: <p>One</p> }, { id: 'b', label: 'Usage', content: <p>Two</p> }]
    const { unmount } = render(<AdminPageLayout hero={<h1>T</h1>} sections={described} sectionsTitle="Job" />)
    expect(screen.getAllByText('What the work is for')).toHaveLength(2)
    unmount()
    render(<AdminPageLayout compact hero={<h1>T</h1>} sections={described} sectionsTitle="Job" />)
    expect(screen.getAllByText('What the work is for')).toHaveLength(1)
  })

  it('changes nothing for pages without sections (same markup as before the option existed)', () => {
    const page = (props) => renderToStaticMarkup(<AdminPageLayout hero={<h1>T</h1>} {...props}><p>Body</p></AdminPageLayout>)
    // Calibration: the comparison does see a change when there is one.
    expect(page({ sections })).not.toBe(page({}))
    expect(page({})).toMatchSnapshot()
    expect(page({ fill: true })).toMatchSnapshot()
    expect(page({ panel: { id: 'p', title: 'Help', content: <p>Help</p> } })).toMatchSnapshot()
  })

  it('lets a site with a taller shell set the fitted height with chromeHeight', () => {
    const { container } = render(<AdminPageLayout hero={<h1>T</h1>} fill chromeHeight="9rem"><p>Body</p></AdminPageLayout>)
    const layout = container.querySelector('[data-layout]')
    expect(layout.className).toContain('fit:h-[calc(100dvh-var(--okjt-chrome-h))]')
    expect(layout.style.getPropertyValue('--okjt-chrome-h')).toBe('9rem')
    const bold = render(<AdminPageLayout variant="bold" hero={<h1>T</h1>} fill chromeHeight="9rem"><p>Body</p></AdminPageLayout>)
    expect(bold.container.querySelector('[data-layout]').style.getPropertyValue('--okjt-chrome-h')).toBe('9rem')
    // Without it, the old fixed heights, so other sites' tests and pages see the same markup.
    const plain = render(<AdminPageLayout variant="bold" hero={<h1>T</h1>} fill><p>Body</p></AdminPageLayout>)
    expect(plain.container.querySelector('[data-layout]').className).toContain('fit:h-[calc(100dvh-12rem)]')
  })
})

describe('useSection', () => {
  it('can be used without the address', () => {
    const { result } = renderHook(() => useSection(['a', 'b'], { param: false }))
    act(() => result.current[1]('b'))
    expect(result.current[0]).toBe('b')
    expect(window.location.search).toBe('')
  })
})

describe('expectFitsViewport', () => {
  it('passes a page that fits and explains one that does not', async () => {
    const page = (height) => ({ evaluate: async () => (height > 900 ? { over: height - 900, height, viewport: 900, culprits: ['section.card'] } : null) })
    await expect(expectFitsViewport(page(900))).resolves.toBeUndefined()
    await expect(expectFitsViewport(page(3810))).rejects.toThrow('2910px taller than the window')
  })
})
