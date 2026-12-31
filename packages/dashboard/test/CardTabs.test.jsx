import { useState } from 'react'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { AdminPageLayout, AdminSectionCard, CardTabs } from '../dist/index.js'

// A card with more than fits shows one part at a time (Kevin, 30 December 2026: "Perhaps we can use tabs for cards with a lot of information").

const tabs = [
  { id: 'day', label: 'The big day', content: <p>Saturday</p> },
  { id: 'budget', label: 'Budget', render: () => <p>KES 1.2M</p> },
]
const choose = (name) => fireEvent.click(screen.getByRole('radio', { name }))

beforeEach(() => {
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

describe('AdminSectionCard tabs', () => {
  it('shows one part at a time, chosen in the header, in Title Case', () => {
    render(<AdminSectionCard title="At a Glance" tabs={tabs} actions={<button type="button">See all</button>} />)
    const group = screen.getByRole('radiogroup', { name: 'At a Glance' })
    expect(within(group).getAllByRole('radio').map((b) => b.textContent)).toEqual(['The Big Day', 'Budget'])
    expect(screen.getByText('Saturday')).toBeInTheDocument()
    expect(screen.queryByText('KES 1.2M')).toBeNull()
    choose('Budget')
    expect(within(screen.getByRole('region', { name: 'At a Glance' })).getByText('KES 1.2M')).toBeInTheDocument()
    expect(screen.queryByText('Saturday')).toBeNull()
    expect(screen.getByRole('button', { name: 'See all' })).toBeInTheDocument()
  })

  it('starts a new part at its top', () => {
    render(<AdminSectionCard title="Long" tabs={tabs} />)
    const body = screen.getByRole('region', { name: 'Long' })
    body.scrollTop = 300
    choose('Budget')
    expect(body.scrollTop).toBe(0)
  })

  it('has no switch for one part, and falls back to the first when the chosen one goes', () => {
    const { rerender } = render(<AdminSectionCard title="Card" tabs={tabs} />)
    choose('Budget')
    rerender(<AdminSectionCard title="Card" tabs={[tabs[0], { ...tabs[1], hidden: true }]} />)
    expect(screen.getByText('Saturday')).toBeInTheDocument()
    expect(screen.queryByRole('radiogroup')).toBeNull()
  })

  it('can be kept by the page', () => {
    const seen = []
    const Kept = () => {
      const [tab, setTab] = useState('budget')
      return <AdminSectionCard title="Card" tabs={tabs} tab={tab} onTabChange={(id) => { seen.push(id); setTab(id) }} />
    }
    render(<Kept />)
    expect(screen.getByText('KES 1.2M')).toBeInTheDocument()
    choose('The Big Day')
    expect(seen).toEqual(['day'])
    expect(screen.getByText('Saturday')).toBeInTheDocument()
  })

  it('leaves a card without tabs as it was', () => {
    const { container } = render(<AdminSectionCard title="Card" actions={<b>x</b>}><p>Body</p></AdminSectionCard>)
    expect(container.querySelector('[data-card-tabs]')).toBeNull()
    expect(container.querySelector('b').parentElement.className).toBe('flex flex-wrap items-center gap-2')
  })
})

describe('sections with tabs', () => {
  for (const variant of ['plain', 'bold']) {
    it(`remembers each section's tab (${variant})`, () => {
      const sections = [
        { id: 'glance', label: 'Glance', tabs },
        { id: 'other', label: 'Other', tabs: [{ id: 'a', label: 'First', content: <p>One</p> }, { id: 'b', label: 'Second', content: <p>Two</p> }] },
      ]
      render(<AdminPageLayout variant={variant} hero={<h1>Page</h1>} sections={sections} />)
      const go = (name) => act(() => { fireEvent.click(within(screen.getByRole('complementary')).getByRole('button', { name })) })
      choose('Budget')
      go('Other')
      expect(screen.getByText('One')).toBeInTheDocument()
      go('Glance')
      expect(screen.getByText('KES 1.2M')).toBeInTheDocument()
    })
  }
})

describe('CardTabs', () => {
  it('puts the switch above a card of the project’s own', () => {
    const { container } = render(<CardTabs label="Charts" tabs={tabs} />)
    expect(screen.getByRole('radiogroup', { name: 'Charts' })).toBeInTheDocument()
    choose('Budget')
    expect(container.querySelector('[data-card-tab="budget"]')).toHaveTextContent('KES 1.2M')
  })

  it('draws nothing without parts', () => {
    expect(render(<CardTabs tabs={[]} />).container).toBeEmptyDOMElement()
  })
})
