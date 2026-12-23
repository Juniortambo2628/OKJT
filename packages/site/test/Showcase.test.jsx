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
  it('keeps the chosen name in view when the row scrolls and the choice comes from outside', () => {
    const wide = vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(900)
    const box = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function () {
      if (this.getAttribute('role') === 'tablist') return { left: 0, width: 300 }
      return { left: this.id.endsWith('two') || /Café/.test(this.textContent) ? 500 : 0, width: 100 }
    })
    const page = (value) => <SiteProvider site={{ media: { a: { src: '/a.png', alt: '', phone: true } } }}><ShowcaseTabs label="Clients" items={items} value={value} onChange={() => {}} /></SiteProvider>
    const { rerender } = render(page('one'))
    const row = screen.getByRole('tablist')
    row.scrollLeft = 0
    rerender(page('two'))
    expect(row.scrollLeft).toBe(400)
    wide.mockRestore(); box.mockRestore()
  })
  it('holds the phones straight for people who ask for less motion', () => {
    inSite(<ShowcaseTabs label="Clients" items={items} />)
    // Tailwind 4 leans with `rotate` and moves with `translate`, which transform: none leaves alone.
    const phone = screen.getByAltText('Sign-up page').closest('[class*="motion-reduce"]')
    expect(phone.className).toMatch(/motion-reduce:!\[rotate:none\]/)
    expect(phone.className).toMatch(/motion-reduce:!\[translate:none\]/)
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
  it('puts its title in Title Case', () => {
    inSite(<Page />)
    expect(screen.getByRole('button', { name: /Set up the Job/ })).toHaveTextContent('Read More')
  })
  it('opens on the first topic, steps to a live phone, and closes', () => {
    inSite(<Page />)
    expect(screen.queryByRole('dialog')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /Set up the job/i }))
    expect(screen.getByRole('dialog', { name: 'Set up the job' })).toHaveTextContent('Because')
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByRole('tab', { name: 'Try It' })).toHaveAttribute('aria-selected', 'true')
    // As tall as the dialog has room for, not a phone's full height.
    expect(screen.getByRole('group', { name: 'Example: signing' }).className).toMatch(/!aspect-auto h-\[min\(/)
    expect(screen.getByRole('group', { name: 'Example: signing' })).toContainElement(screen.getByRole('button', { name: 'Sign' }))
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.body.style.overflow).toBe('')
  })
})
