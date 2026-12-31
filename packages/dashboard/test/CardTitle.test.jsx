import { render, screen } from '@testing-library/react'
import { AdminSectionCard, CardTitle, DashboardProvider } from '../dist/index.js'

const plain = { componentDefaults: { CardTitle: { variant: 'plain' } } }

describe('CardTitle', () => {
  it('is a heading in a pill, in Title Case, with a line that is only drawn', () => {
    render(<CardTitle as="h3">at a glance</CardTitle>)
    const heading = screen.getByRole('heading', { level: 3, name: 'At a Glance' })
    expect(heading).toHaveAttribute('data-card-title')
    expect(heading.querySelector('[aria-hidden]')).toHaveClass('bg-accent')
  })

  it('leaves a question as it was written', () => {
    render(<CardTitle>Whose traditions are you following?</CardTitle>)
    expect(screen.getByRole('heading', { name: 'Whose traditions are you following?' })).toBeInTheDocument()
  })

  it('heads the section card, which has no line under it', () => {
    const { container } = render(<AdminSectionCard title="Budget" description="What is left">Body</AdminSectionCard>)
    expect(screen.getByRole('heading', { name: 'Budget' })).toHaveAttribute('data-card-title')
    expect(screen.getByRole('region', { name: 'Budget' })).toHaveTextContent('Body')
    expect(container.querySelector('[class*="border-b"]')).toBeNull()
  })

  it('goes back to plain words for the whole dashboard', () => {
    render(<DashboardProvider dashboard={plain}><AdminSectionCard title="Budget">Body</AdminSectionCard></DashboardProvider>)
    expect(screen.getByRole('heading', { name: 'Budget' })).not.toHaveAttribute('data-card-title')
  })
})
