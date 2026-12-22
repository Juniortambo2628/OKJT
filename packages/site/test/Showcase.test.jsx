import { useState } from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { DetailDialog, FolderCard, ShowcaseTabs, SiteProvider } from '../dist/index.js'

const inSite = (node) => render(<SiteProvider site={{ media: { a: { src: '/a.png', alt: 'Sign-up page', phone: true } } }}>{node}</SiteProvider>)

describe('ShowcaseTabs (lifted from TenaFi\'s "Trusted by")', () => {
  const items = [
    { id: 'one', name: 'Example House', note: 'Guest house', screens: [{ media: 'a', caption: 'once online' }] },
    { id: 'two', name: 'Example Café', render: () => <p>A summary</p> },
  ]
  it('shows the chosen one, by tab, arrow key and arrows', () => {
    inSite(<ShowcaseTabs label="Clients" items={items} />)
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Once Online')
    expect(screen.getByAltText('Sign-up page')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('tab', { name: /Example Café/ }))
    expect(screen.getByRole('tabpanel')).toHaveTextContent('A summary')
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    const first = screen.getByRole('tab', { name: /Example House/ })
    expect(first).toHaveAttribute('aria-selected', 'true')
    fireEvent.keyDown(first, { key: 'ArrowDown' })
    expect(screen.getByRole('tab', { name: /Example Café/ })).toHaveFocus()
  })
  it('can be controlled', () => {
    const onChange = vi.fn()
    inSite(<ShowcaseTabs label="Clients" items={items} value="two" onChange={onChange} />)
    fireEvent.click(screen.getByRole('button', { name: 'Previous' }))
    expect(onChange).toHaveBeenCalledWith('one')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('A summary')
  })
})

describe('DetailDialog, opened from a FolderCard', () => {
  function Page() {
    const [open, setOpen] = useState(false)
    return (
      <>
        <FolderCard number="01" title="Set up the job" text="Who and where" onOpen={() => setOpen(true)} />
        <DetailDialog open={open} onClose={() => setOpen(false)} eyebrow="how it works" title="Set up the job" items={[
          { id: 'why', label: 'why', content: <p>Because</p> },
          { id: 'try', label: 'try it', content: <p>Have a go</p>, phone: { content: <button>Sign</button>, label: 'Example: signing' } },
        ]} />
      </>
    )
  }
  it('opens on the first topic, steps to a live phone, and closes', () => {
    inSite(<Page />)
    expect(screen.queryByRole('dialog')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /Set up the job/ }))
    expect(screen.getByRole('dialog', { name: 'Set up the job' })).toHaveTextContent('Because')
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByRole('tab', { name: 'Try It' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('group', { name: 'Example: signing' })).toContainElement(screen.getByRole('button', { name: 'Sign' }))
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.body.style.overflow).toBe('')
  })
})
