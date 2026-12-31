import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { DashboardProvider, QuickActionCards } from '../dist/index.js'

const actions = [{ label: 'Add expense', description: 'Record a cost', href: '/expenses/new' }, { label: 'Export', onClick: vi.fn() }]

describe('QuickActionCards', () => {
  it('are links and buttons in the opposite colours', () => {
    render(<MemoryRouter><QuickActionCards actions={actions} /></MemoryRouter>)
    const link = screen.getByRole('link', { name: /Add expense/ })
    expect(link).toHaveAttribute('href', '/expenses/new')
    expect(link).toHaveClass('okjt-contrast')
    fireEvent.click(screen.getByRole('button', { name: 'Export' }))
    expect(actions[1].onClick).toHaveBeenCalled()
  })

  it('a project can keep them in the colours of the card', () => {
    render(<MemoryRouter><DashboardProvider dashboard={{ componentDefaults: { QuickActionCards: { contrast: false } } }}><QuickActionCards actions={actions} /></DashboardProvider></MemoryRouter>)
    expect(screen.getByRole('button', { name: 'Export' })).not.toHaveClass('okjt-contrast')
  })
})
