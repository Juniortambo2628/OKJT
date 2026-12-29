import { useState } from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { Link, MemoryRouter } from 'react-router-dom'
import { DetailDialog, FolderCard, ScrollBody, ShowcaseTabs, SiteProvider } from '../dist/index.js'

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
  it('opens on the first item until someone picks, also when it arrives after the others', () => {
    const page = (list) => <SiteProvider site={{ media: { a: { src: '/a.png', alt: '', phone: true } } }}><ShowcaseTabs label="Clients" items={list} /></SiteProvider>
    const { rerender } = render(page([items[1]]))
    rerender(page(items))
    expect(screen.getByRole('tab', { name: /Example House/ })).toHaveAttribute('aria-selected', 'true')
    fireEvent.click(screen.getByRole('tab', { name: /Example Café/ }))
    rerender(page([{ id: 'zero', name: 'Example Inn', render: () => <p>New</p> }, ...items]))
    expect(screen.getByRole('tab', { name: /Example Café/ })).toHaveAttribute('aria-selected', 'true')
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
  it('an address with #item opens that item, and the mark to scroll to is on the page', () => {
    render(<MemoryRouter initialEntries={['/clients#two']}><Link to="#one">House</Link><Link to="#other">Other</Link><SiteProvider site={{ media: { a: { src: '/a.png', alt: '', phone: true } } }}><ShowcaseTabs hash label="Clients" items={items} /></SiteProvider></MemoryRouter>)
    expect(screen.getByRole('tabpanel')).toHaveTextContent('A summary')
    expect(document.getElementById('one')).toBeInTheDocument()
    fireEvent.click(screen.getByText('House'))
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Once Online')
    fireEvent.click(screen.getByRole('tab', { name: /Example Café/ }))
    fireEvent.click(screen.getByText('House'))
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Once Online')
    fireEvent.click(screen.getByText('Other'))
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Once Online')
  })
  it('keep: the other panels stay on the page, hidden, each named by its own tab', () => {
    inSite(<ShowcaseTabs keep label="Notes" items={[{ id: 'one', name: 'First', render: () => <input aria-label="Note" /> }, { id: 'two', name: 'Second', render: () => <a href="/two">Read it</a> }]} />)
    expect(screen.getAllByRole('tabpanel')).toHaveLength(1)
    expect(document.querySelector('a[href="/two"]')).not.toBeVisible()
    fireEvent.change(screen.getByLabelText('Note'), { target: { value: 'kept' } })
    fireEvent.click(screen.getByRole('tab', { name: 'Second' }))
    expect(screen.getByRole('tabpanel', { name: 'Second' })).toHaveTextContent('Read it')
    expect(screen.getByRole('tab', { name: 'Second' })).toHaveAttribute('aria-controls', screen.getByRole('tabpanel').id)
    fireEvent.click(screen.getByRole('tab', { name: 'First' }))
    expect(screen.getByLabelText('Note')).toHaveValue('kept')
  })
  it('fit: the card is no taller than the screen, and the panels nobody chose are out of reach', () => {
    const two = [{ id: 'one', name: 'First', render: () => <input aria-label="Note" /> }, { id: 'two', name: 'Second', render: () => <a href="/two">Read it</a> }]
    const { container, unmount } = inSite(<ShowcaseTabs keep fit label="Notes" items={two} />)
    const card = container.querySelector('.okjt-showcase').lastElementChild
    expect(card.className).toContain('max-h-[calc(100svh-8rem)]')
    expect(screen.getAllByRole('tabpanel')).toHaveLength(1)
    expect(document.querySelector('a[href="/two"]').closest('[role=tabpanel]').className).toMatch(/invisible hidden/)
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByRole('tabpanel', { name: 'Second' }).className).not.toMatch(/invisible|hidden/)
    unmount()
    inSite(<ShowcaseTabs keep label="Notes" items={two} />)
    expect(document.querySelector('.okjt-showcase').innerHTML).not.toMatch(/100svh/)
  })
  it('ScrollBody: takes the focus and fades at the edge only while there is more to read', () => {
    const size = (name, value) => vi.spyOn(Element.prototype, name, 'get').mockReturnValue(value)
    const tall = size('scrollHeight', 500), seen = size('clientHeight', 200)
    const { unmount } = render(<ScrollBody label="Scale">Words</ScrollBody>)
    const body = screen.getByRole('group', { name: 'Scale' })
    expect(body).toHaveAttribute('tabindex', '0')
    body.scrollTop = 300
    fireEvent.scroll(body)
    expect(screen.getByRole('group', { name: 'Scale' })).toBe(body)
    unmount()
    tall.mockReturnValue(200)
    render(<ScrollBody label="Scale">Words</ScrollBody>)
    expect(screen.queryByRole('group')).toBeNull()
    tall.mockRestore(); seen.mockRestore()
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
  it('has no page banner or footer of its own', () => {
    render(<DetailDialog open onClose={() => {}} title="A look" items={[{ id: 'a', label: 'a', content: 'A' }, { id: 'b', label: 'b', content: 'B' }]} />)
    expect(document.querySelector('dialog header, dialog footer')).toBeNull()
  })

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
  it('gives focus back to the button that opened it, also when the page drops the dialog', () => {
    function Drops() {
      const [open, setOpen] = useState(false)
      return <><button onClick={() => setOpen(true)}>Look</button>{open && <DetailDialog open onClose={() => setOpen(false)} title="A look" items={[{ id: 'a', label: 'a', content: 'A', action: <a href="/a">Read A</a> }, { id: 'b', label: 'b', content: 'B' }]} action={<i>General</i>} />}</>
    }
    inSite(<Drops />)
    const look = screen.getByRole('button', { name: 'Look' })
    look.focus()
    fireEvent.click(look)
    expect(screen.getByRole('link', { name: 'Read A' })).toBeInTheDocument()
    expect(screen.queryByText('General')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('General')).toBeInTheDocument()
    screen.getByRole('button', { name: 'Close' }).focus()
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(look).toHaveFocus()
  })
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
