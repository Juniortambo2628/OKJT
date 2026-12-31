import { render as mount, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import * as main from '../dist/index.js'
import { CARD_SCREEN, SCENE_CARD, CardDeck, CardRail, ExpandCard, FlyThrough, HugeCard, ShowcaseCard, StackCards, StatRow, StudioHero, TallPairs } from '../dist/studio.js'

const render = (node) => mount(<MemoryRouter>{node}</MemoryRouter>)
const cards = [
  { title: 'Hospitals', text: 'One record', image: '/a.jpg', more: { label: 'See the work', about: 'Hospitals', to: '/projects' } },
  { title: 'Law firms', text: 'Client portals', frame: { src: '/b.png', alt: 'A client portal' }, more: { label: 'Read more', about: 'Law firms', onClick: vi.fn() } },
]

describe('@okjt/site/studio (lifted from Mkreativity)', () => {
  beforeEach(() => {
    globalThis.IntersectionObserver ??= class { observe() {} unobserve() {} disconnect() {} }
    globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} }
    Element.prototype.scrollTo ??= () => {}
    window.scrollTo = vi.fn()
  })
  it('is its own entry: the main one doesn\'t carry it', () => {
    expect(main.StudioHero).toBeUndefined()
    expect(main.CardDeck).toBeUndefined()
  })
  it('hero: one heading with both lines, a clip instead of a photo, buttons and figures', () => {
    render(<StudioHero media={<video data-testid="clip" />} eyebrow="our studio" title="The systems" accent="people use." actions={<a href="/x">Start</a>} stats={[{ value: '20+', label: 'projects' }]} />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('The systems')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('people use.')
    expect(screen.getByTestId('clip')).toBeInTheDocument()
    expect(screen.getByText('Our Studio')).toBeInTheDocument()
    expect(screen.getByText('20+')).toBeInTheDocument()
  })
  it('hero: breadcrumbs or a note can sit over the small line', () => {
    render(<StudioHero image="/a.jpg" above={<nav aria-label="Breadcrumb">Home</nav>} eyebrow="Work" title="Naoa" />)
    const crumbs = screen.getByRole('navigation', { name: 'Breadcrumb' })
    expect(crumbs.compareDocumentPosition(screen.getByText('Work')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
  it('tall pairs: a line of text and a smaller title when the page asks', () => {
    render(<TallPairs titleClass="small-title" cards={cards} />)
    expect(screen.getByText('One record')).toBeInTheDocument()
    expect(screen.getByText('Hospitals')).toHaveClass('small-title')
  })
  it('a card\'s button is a link or opens a dialog, and says what it is about', () => {
    render(<>{cards.map((c) => <HugeCard key={c.title} {...c} />)}</>)
    expect(screen.getByRole('link', { name: 'See the Work: Hospitals' })).toHaveAttribute('href', '/projects')
    fireEvent.click(screen.getByRole('button', { name: 'Read More: Law firms' }))
    expect(cards[1].more.onClick).toHaveBeenCalled()
    expect(screen.getByAltText('A client portal')).toHaveAttribute('src', '/b.png')
  })
  it.each([
    ['StackCards', <StackCards title="Who" cards={cards} />],
    ['CardDeck', <CardDeck line="Products" eyebrow="Ours" cards={cards} />],
    ['CardRail', <CardRail title="How" eyebrow="Approach" items={cards} />],
    ['TallPairs', <TallPairs cards={cards} />],
  ])('%s shows every card', (_, node) => {
    render(node)
    for (const c of cards) expect(screen.getAllByText(c.title).length).toBeGreaterThan(0)
  })
  it('the card of a two-sided row holds a name, what is inside and its actions, with or without a picture', () => {
    const { container } = render(<><ShowcaseCard image="/a.jpg" meta="Health" title="Clinics" tag={<b>Live</b>} actions={<a href="/x">Open</a>}><p>Records</p></ShowcaseCard><ShowcaseCard title="Plain">Words</ShowcaseCard></>)
    expect(screen.getByRole('heading', { name: 'Clinics' })).toBeInTheDocument()
    for (const words of ['Health', 'Live', 'Records', 'Open']) expect(screen.getByText(words)).toBeInTheDocument()
    expect(container.querySelectorAll('[style*="/a.jpg"]')).toHaveLength(1)
    render(<ShowcaseCard frame={{ src: '/s.png', alt: 'The booking screen' }} title="Booking" />)
    expect(screen.getByAltText('The booking screen')).toHaveAttribute('src', '/s.png')
    expect(screen.getByRole('heading', { name: 'Plain' })).toBeInTheDocument()
  })
  it('fit: what is inside the card scrolls, its actions do not', () => {
    render(<ShowcaseCard fit title="Clinics" actions={<a href="/x">Open</a>}><p>Records</p></ShowcaseCard>)
    expect(screen.getByText('Records').closest('.overflow-y-auto')).not.toBeNull()
    expect(screen.getByText('Open').closest('.overflow-y-auto')).toBeNull()
  })
  it('on a phone: sliding and turning cards are as wide as the page, clear of the top bar, and their screenshots keep their shape', () => {
    for (const node of [<CardDeck line="Products" eyebrow="Ours" cards={cards} />, <CardRail title="How" eyebrow="Approach" items={cards} />]) {
      const { unmount } = render(node)
      const picture = screen.getByAltText('A client portal')
      const card = picture.closest('.group')
      expect(card).toHaveClass(SCENE_CARD)
      expect(card.parentElement).toHaveClass('w-[calc(100vw-1.5rem)]', 'sm:w-[46vw]')
      expect(picture).toHaveClass(...CARD_SCREEN.split(' '))
      unmount()
    }
  })
  it('a waiting card can be jumped to', () => {
    render(<StackCards title="Who" cards={cards} />)
    fireEvent.click(screen.getByRole('button', { name: 'Go to Law firms' }))
    expect(window.scrollTo).toHaveBeenCalled()
  })
  it('the words in the fly-through and the closing card are on the page', () => {
    render(<><FlyThrough images={['/a.jpg']}><h2>Ready</h2></FlyThrough><ExpandCard media={<i data-testid="m" />}><h2>Start</h2></ExpandCard></>)
    expect(screen.getByRole('heading', { name: 'Ready' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Start' })).toBeInTheDocument()
    expect(screen.getByTestId('m')).toBeInTheDocument()
  })
  it('a scene takes the scrolling it is given, and its own without', () => {
    const { container } = render(<><FlyThrough images={['/a.jpg']} length="190vh" /><ExpandCard image="/a.jpg" length="160vh" /><CardRail title="Work" items={cards} length="300vh" /><CardRail title="More" items={cards} /><FlyThrough images={['/a.jpg']} /></>)
    expect([...container.querySelectorAll('section')].map((el) => el.style.height)).toEqual(['190vh', '160vh', '300vh', '220vh', ''])
  })
  it('hero: the picture is darkened only when asked', () => {
    const { container, unmount } = render(<StudioHero image="/a.jpg" title="One" />)
    expect(container.querySelector('[data-scrim]')).toBeNull()
    unmount()
    const asked = render(<StudioHero image="/a.jpg" title="One" scrim />)
    expect(asked.container.querySelector('[data-scrim]')).not.toBeNull()
  })
  it('up to three figures share one row on a phone', () => {
    const { container } = render(<StatRow stats={[{ value: '1', label: 'a' }, { value: '2', label: 'b' }]} />)
    expect(container.firstChild.className).toMatch(/grid-flow-col/)
  })
})
