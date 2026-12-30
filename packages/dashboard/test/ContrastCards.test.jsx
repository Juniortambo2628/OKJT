import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { AdminCard, AdminSummaryCards, DashboardProvider, StatCard } from '../dist/index.js'

const show = (ui) => render(<DashboardProvider dashboard={{}}>{ui}</DashboardProvider>)

describe('contrast cards', () => {
  it.each(['plain', 'bold'])('only the summary card that asks for it has the opposite colours (%s)', (variant) => {
    const { container } = show(<AdminSummaryCards variant={variant} cards={[
      { label: 'Income', value: 1, contrast: true }, { label: 'Guests', value: 2 },
    ]} />)
    const marked = container.querySelectorAll('.okjt-contrast')
    expect(marked).toHaveLength(1)
    expect(marked[0]).toContainElement(screen.getByText('Income'))
    expect(marked[0]).toHaveClass('bg-surface')
  })

  it('AdminCard and StatCard take it too, and have it only when asked', () => {
    show(<><AdminCard contrast>Overdue</AdminCard><AdminCard>Calm</AdminCard><StatCard contrast label="Due" value={3} /><StatCard label="Paid" value={4} /></>)
    expect(screen.getByText('Overdue')).toHaveClass('okjt-contrast')
    expect(screen.getByText('Calm')).not.toHaveClass('okjt-contrast')
    expect(screen.getByText('Due').closest('.okjt-contrast')).not.toBeNull()
    expect(screen.getByText('Paid').closest('.okjt-contrast')).toBeNull()
  })
})
