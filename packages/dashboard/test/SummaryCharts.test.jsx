import { useState } from 'react'
import { act, render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AdminSummaryCards, DashboardProvider, MiniChart, StatCard } from '../dist/index.js'

const show = (ui) => render(<MemoryRouter><DashboardProvider dashboard={{}}>{ui}</DashboardProvider></MemoryRouter>)
const money = (n) => `KES ${n.toLocaleString('en-US')}`

describe('MiniChart', () => {
  it('says what it shows in words', () => {
    render(<MiniChart label="Income" values={[120, 90, 180]} format={money} />)
    expect(screen.getByRole('img', { name: 'Income: 3 points, KES 120 to KES 180; lowest KES 90, highest KES 180' })).toBeInTheDocument()
  })
  it('breaks the line at a gap, and ends its dot on the last number', () => {
    const { container } = render(<MiniChart values={[1, 2, null, 4, 3]} />)
    const lines = [...container.querySelectorAll('path[fill=none]')].map((p) => p.getAttribute('d'))
    expect(lines).toHaveLength(2)
    expect(lines.join()).not.toMatch(/NaN/)
    expect(container.querySelector('span[style]')).toHaveStyle({ left: '100%' })
  })
  it('draws a flat line through the middle', () => {
    const { container } = render(<MiniChart values={[5, 5, 5]} />)
    expect(container.querySelector('path[fill=none]')).toHaveAttribute('d', 'M0.00 50.00L50.00 50.00L100.00 50.00')
  })
  it('hangs bars below zero from the zero line', () => {
    const { container } = render(<MiniChart kind="bars" values={[30, -10]} labels={['May', 'Jun']} />)
    const [up, down] = container.querySelectorAll('span[style]')
    expect(up.style.bottom).toBe('25%')
    expect(up.style.height).toBe('75%')
    expect(down.style.bottom).toBe('0%')
    expect(up.parentElement).toHaveAttribute('title', 'May: 30')
  })
  it('draws nothing without enough numbers', () => {
    const { container } = render(<><MiniChart values={[]} /><MiniChart values={[3]} /><MiniChart kind="bars" values={[null]} /></>)
    expect(container).toBeEmptyDOMElement()
  })
})

describe('AdminSummaryCards: charts, periods and trends', () => {
  const card = { label: 'Expenses', value: 1200, format: money }

  it.each(['plain', 'bold'])('draws a card’s chart under its figure, named by the card (%s)', (variant) => {
    show(<AdminSummaryCards variant={variant} cards={[{ ...card, chart: { values: [1, 2, 3] } }]} />)
    expect(screen.getByText('KES 1,200')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /^Expenses: 3 points, KES 1 to KES 3/ })).toBeInTheDocument()
  })

  it.each(['plain', 'bold'])('has no icon, with a chart or without, and puts the trend on the label’s line (%s)', (variant) => {
    const Icon = () => <svg data-testid="icon" />
    for (const chart of [undefined, { values: [1, 2, 3] }]) {
      const cards = [{ ...card, icon: Icon, color: '#A67B5B', trend: -8, goodWhen: 'down', trendLabel: 'vs. last week', chart }]
      const { unmount } = show(<AdminSummaryCards variant={variant} cards={cards} />)
      expect(screen.queryByTestId('icon')).toBeNull()
      const trend = screen.getByText('8%')
      expect(trend.closest('div')).toContainElement(screen.getByText('Expenses'))
      expect(trend.className).toMatch(/--color-positive/)
      unmount()
    }
  })

  it('StatCard has the same layout: no icon, on the theme’s surface', () => {
    const { container } = show(<StatCard icon={<svg data-testid="icon" />} label="Guests" value={248} trend={4} color="#8B5E3C" />)
    expect(container.firstChild).toHaveClass('bg-surface')
    expect(container.firstChild.style.background).toBe('')
    expect(screen.queryByTestId('icon')).toBeNull()
    expect(screen.getByText('4%').closest('div')).toContainElement(screen.getByText('Guests'))
  })

  it.each(['plain', 'bold'])('has no chart, switch or extra wrapper unless asked (%s)', (variant) => {
    const { container } = show(<AdminSummaryCards variant={variant} cards={[{ label: 'Guests', value: 12 }]} />)
    expect(container.querySelector('[data-mini-chart]')).toBeNull()
    expect(screen.queryByRole('radiogroup')).toBeNull()
    expect(container.firstChild).toHaveClass('grid')
    expect(screen.getByText('12').tagName).toBe('P')
  })

  it('switches the period', () => {
    const onChange = vi.fn()
    const period = { value: '30', options: [{ value: '7', label: '7 Days' }, { value: '30', label: '30 Days' }], onChange }
    show(<AdminSummaryCards cards={[card]} period={period} />)
    expect(screen.getByRole('radiogroup', { name: 'Period' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: '7 Days' }))
    expect(onChange).toHaveBeenCalledWith('7')
  })

  it('says what the trend compares with, and gives a fall the good colour where a fall is good', () => {
    const colour = () => screen.getByText('12%').className
    const { unmount } = show(<AdminSummaryCards variant="bold" cards={[{ ...card, trend: -12 }]} />)
    expect(screen.getByText('vs. last month')).toBeInTheDocument()
    expect(colour()).toMatch(/text-accent-dark/)
    unmount()
    show(<AdminSummaryCards variant="bold" cards={[{ ...card, trend: -12, trendLabel: 'vs. last week', goodWhen: 'down' }]} />)
    expect(screen.getByText('vs. last week')).toBeInTheDocument()
    expect(colour()).toMatch(/--color-positive/)
  })
})

describe('AdminSummaryCards countUp', () => {
  let frames
  const tick = (time) => act(() => { const due = frames; frames = []; due.forEach((f) => f(time)) })
  beforeEach(() => {
    frames = []
    vi.stubGlobal('requestAnimationFrame', (f) => { frames.push(f); return frames.length })
    vi.stubGlobal('cancelAnimationFrame', () => { frames = [] })
  })
  afterEach(() => vi.unstubAllGlobals())
  let set
  function Page() {
    const [value, setValue] = useState(100)
    set = setValue
    return <AdminSummaryCards cards={[{ label: 'Income', value, format: money }]} />
  }
  const seen = (c) => (c.querySelector('.tabular-nums [aria-hidden]') ?? c.querySelector('p.font-semibold')).textContent

  it('counts to the new number, goes on from what is showing when it changes again, and tells screen readers at once', () => {
    const { container } = show(<Page />)
    expect(seen(container)).toBe('KES 100')
    expect(container.querySelector('.sr-only'), 'one text while it rests').toBeNull()
    act(() => set(200))
    expect(container.querySelector('.sr-only')).toHaveTextContent('KES 200')
    tick(0); tick(300)
    expect(seen(container)).toBe('KES 188')
    act(() => set(100))
    tick(1000)
    expect(seen(container)).toBe('KES 188')
    tick(1600)
    expect(seen(container)).toBe('KES 100')
  })

  it('changes at once for people who ask for less motion', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
    const { container } = show(<Page />)
    act(() => set(200))
    expect(seen(container)).toBe('KES 200')
  })
})
