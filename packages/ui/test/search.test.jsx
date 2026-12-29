import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { indexItems, searchItems, SearchPalette } from '../dist/search.js'

const items = [
  { to: '/services/pay', title: 'M-Pesa payments', text: 'Collect by phone', keywords: 'lipa till', group: 'services' },
  { to: '/work/house', title: 'Example House', text: 'A clinic in Nairobi', group: 'projects' },
  ...Array.from({ length: 8 }, (_, i) => ({ to: `/notes/${i}`, title: `Clinic note ${i}`, group: 'articles' })),
]

describe('searchItems', () => {
  const find = (q) => searchItems(indexItems(items), q).map((g) => [g.title, g.items.length])
  it('finds words whatever their capitals, accents and marks', () => {
    for (const q of ['mpesa', 'M-PESA', 'm-pesa pay', 'lipa']) expect(find(q)).toEqual([['services', 1]])
    expect(searchItems(indexItems([{ title: 'Café' }]), 'cafe')).toHaveLength(1)
  })
  it('needs every word, and puts names before the words under them', () => {
    expect(find('clinic nairobi')).toEqual([['projects', 1]])
    expect(find('clin')[0]).toEqual(['articles', 8])
    expect(find('clinic payments')).toEqual([])
    expect(find('  ?')).toEqual([])
  })
  it('up to three letters only start a word, not "nda" in "calendar"', () => {
    expect(find('ho')).toEqual([['projects', 1]])
    for (const q of ['us', 'ous']) expect(find(q)).toEqual([])
  })
})

describe('SearchPalette', () => {
  it('has the dialogs\' look, with no lines inside', () => {
    render(<SearchPalette Link={(p) => <a {...p} />} onClose={() => {}} items={items} />)
    const dialog = screen.getByRole('dialog')
    expect(dialog.closest('.okjt-dialog') ?? dialog.querySelector('.okjt-dialog')).toBeTruthy()
    for (const el of dialog.querySelectorAll('*')) expect(String(el.getAttribute('class'))).not.toMatch(/(^|\s)(border-[tblrxy]|divide-[xy])(\s|$)/)
  })
})

describe('SearchPalette with a server to ask', () => {
  const Link = ({ to, onClick, ...rest }) => <a href={to} onClick={(e) => { e.preventDefault(); onClick(e) }} {...rest} />
  const onClose = vi.fn()
  const open = (props) => render(<SearchPalette Link={Link} onClose={onClose} items={[{ to: '/expenses', title: 'Expenses' }]} {...props} />)
  const type = (value) => fireEvent.change(screen.getByRole('combobox'), { target: { value } })
  const wait = (ms = 250) => act(() => vi.advanceTimersByTimeAsync(ms))
  const names = () => screen.queryAllByRole('option').map((o) => o.textContent)
  beforeEach(() => { vi.useFakeTimers(); sessionStorage.clear(); onClose.mockClear() })
  afterEach(() => vi.useRealTimers())

  it('asks once typing pauses, from two letters, and shows records after the pages', async () => {
    const find = vi.fn(async () => [{ to: '/expenses/1', title: 'Roof expense', group: 'expenses', image: '/r.webp' }])
    open({ find, all: (q) => ({ to: `/search?q=${q}`, label: 'all results' }) })
    type('e')
    await wait()
    expect(find).not.toHaveBeenCalled()
    type('ex')
    type('exp')
    expect(names()).toEqual(['Expenses'])
    await wait()
    expect(find).toHaveBeenCalledTimes(1)
    expect(find.mock.calls[0][0]).toBe('exp')
    expect(names()).toEqual(['Expenses', 'Roof expense', 'All Results'])
    expect(screen.getByRole('option', { name: 'All Results' })).toHaveAttribute('href', '/search?q=exp')
    expect(screen.getByRole('status')).toHaveTextContent('2 results')
  })

  it('says it is still searching under the pages already found, until the server answers', async () => {
    let answer
    open({ find: () => new Promise((done) => { answer = done }) })
    type('exp')
    expect(names()).toEqual(['Expenses'])
    expect(screen.getByText('Searching…')).toBeInTheDocument()
    await wait()
    expect(screen.getByText('Searching…')).toBeInTheDocument()
    await act(async () => answer([]))
    expect(screen.queryByText('Searching…')).toBeNull()
    expect(names()).toEqual(['Expenses'])
  })

  it("draws no focus frame inside the window, whatever the project's own rules", () => {
    open({})
    for (const c of ['!outline-none', '!border-0', '!shadow-none']) expect(screen.getByRole('combobox')).toHaveClass(c)
  })

  it('a late answer to an older query is not shown, nor opened by Enter', async () => {
    const answers = {}
    open({ items: [], find: (q) => new Promise((done) => { answers[q] = done }) })
    type('ann')
    await wait()
    type('ben')
    await wait()
    await act(async () => answers.ben([{ to: '/ben', title: 'Ben' }]))
    await act(async () => answers.ann([{ to: '/ann', title: 'Ann' }]))
    expect(names()).toEqual(['Ben'])
    type('benj')
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter' })
    expect(onClose).not.toHaveBeenCalled()
  })

  it('says so when the server fails, rather than that nothing was found', async () => {
    open({ find: async () => { throw new Error('500') } })
    type('zzz')
    expect(screen.getByText('Searching…')).toBeInTheDocument()
    await wait()
    expect(screen.getByRole('alert')).toHaveTextContent(/isn’t answering/)
    expect(screen.queryByText(/Nothing found/)).toBeNull()
  })

  it('keeps the records picked, for this tab, only when asked to', async () => {
    const find = async () => [{ to: '/guests/1', title: 'Example Guest', text: 'Room 4' }]
    const pick = async (props) => {
      const { unmount } = open({ find, ...props })
      type('guest')
      await wait()
      fireEvent.click(screen.getByRole('option', { name: /Example Guest/ }))
      unmount()
    }
    await pick({})
    expect(sessionStorage).toHaveLength(0)
    await pick({ recentKey: 'recent-7' })
    open({ recentKey: 'recent-7' })
    expect(within(screen.getByRole('group', { name: 'Recent' })).getByRole('option')).toHaveAttribute('href', '/guests/1')
    expect(localStorage).toHaveLength(0)
  })
})
