import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AdminSummaryCards, DashboardProvider, StatCard } from '../dist/index.js'

describe('figures that read in light and dark', () => {
  it('StatCard is the theme’s surface, not always white', () => {
    const { container } = render(<StatCard icon={<svg />} label="Guests" value="248" color="#8B5E3C" />)
    expect(container.firstChild).toHaveClass('bg-surface')
    expect(container.firstChild.style.background).toBe('')
  })

  it('a good trend is the theme’s green mixed with its ink', () => {
    render(<MemoryRouter><DashboardProvider dashboard={{}}><AdminSummaryCards variant="bold" cards={[{ label: 'Income', value: 1, trend: 12 }]} /></DashboardProvider></MemoryRouter>)
    expect(screen.getByText('12%').className).toMatch(/var\(--color-positive\).*var\(--color-ink\)/)
  })
})
