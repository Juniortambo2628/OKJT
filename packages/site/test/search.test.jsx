import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { SiteNav, SiteProvider } from '../dist/index.js'
import { indexItems, pagesOf, searchItems } from '../dist/searchItems.js'

const Leaf = () => null
const site = {
  brand: { name: 'Acme', logo: { light: '/l.svg', dark: '/d.svg' } },
  nav: [{ to: '/work', label: 'Work' }],
  accountLinks: { home: { to: '/app', label: 'Dashboard' }, signIn: { to: '/login', label: 'Sign in' }, signUp: { to: '/join', label: 'Join' } },
  useAccount: () => ({ signedIn: false }),
  seo: { pages: { '/': { title: 'Acme — Things' }, '/about': { title: 'About | Acme', description: 'Who we are' }, '/hidden': { title: 'Hidden', indexable: false } } },
}
const articles = Array.from({ length: 8 }, (_, i) => ({ to: `/notes/${i}`, title: `Clinic note ${i}`, group: 'articles' }))
const items = [
  { to: '/services/pay', title: 'M-Pesa payments', text: 'Collect by phone', keywords: 'lipa till', group: 'services', icon: Leaf },
  { to: '/work/house', title: 'Example House', text: 'A clinic in Nairobi', group: 'projects' },
  ...articles,
]
const Where = () => { const { pathname } = useLocation(); return <i>{pathname}</i> }
const open = (search) => {
  render(<MemoryRouter><SiteProvider site={{ ...site, search }}><SiteNav /><Where /></SiteProvider></MemoryRouter>)
  const button = screen.getAllByRole('button', { name: 'Search' })[0]
  button.focus()
  fireEvent.click(button)
  return button
}
const box = () => screen.getByRole('combobox')
const type = (value) => fireEvent.change(box(), { target: { value } })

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
  it('lists the site\'s own pages by name, without those kept from search engines', () => {
    expect(pagesOf(site.seo).map((p) => p.title)).toEqual(['Home', 'About'])
  })
})

describe('site.search', () => {
  it('off (the default): no button, and its keys do nothing', () => {
    render(<MemoryRouter><SiteProvider site={site}><SiteNav /></SiteProvider></MemoryRouter>)
    expect(screen.queryByRole('button', { name: 'Search' })).toBeNull()
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
    expect(screen.queryByRole('combobox')).toBeNull()
  })
  it('true: a button on both bars, over the site\'s pages', () => {
    open(true)
    expect(screen.getAllByRole('button', { name: 'Search', hidden: true })).toHaveLength(2)
    type('who we')
    expect(screen.getByRole('option', { name: /About/ })).toHaveAttribute('href', '/about')
  })
  it('moves with the arrows, opens with Enter and closes', () => {
    open({ useItems: () => items })
    type('clinic')
    expect(box()).toHaveAttribute('aria-activedescendant', screen.getAllByRole('option')[0].id)
    fireEvent.keyDown(box(), { key: 'ArrowDown' })
    expect(screen.getAllByRole('option')[1]).toHaveAttribute('aria-selected', 'true')
    fireEvent.keyDown(box(), { key: 'Enter' })
    expect(screen.getByText('/notes/1')).toBeInTheDocument()
    expect(screen.queryByRole('combobox')).toBeNull()
    expect(document.body.style.overflow).toBe('')
  })
  it('shows a few of a long group, then all of it', () => {
    open({ useItems: () => items })
    type('clinic note')
    const group = screen.getByRole('group', { name: 'Articles' })
    expect(within(group).getAllByRole('option')).toHaveLength(6)
    fireEvent.click(within(group).getByRole('option', { name: 'Show all 8' }))
    expect(within(group).getAllByRole('option')).toHaveLength(8)
    expect(screen.getByRole('status')).toHaveTextContent('8 results')
  })
  it('suggests before anyone types, waits for content, and helps when nothing is found', () => {
    let list
    const search = { useItems: () => list, suggestions: [{ to: '/start', title: 'Start here' }], help: { to: '/contact', label: 'ask us' } }
    const page = () => <MemoryRouter><SiteProvider site={{ ...site, search }}><SiteNav /></SiteProvider></MemoryRouter>
    const { rerender } = render(page())
    fireEvent.keyDown(window, { key: '/' })
    expect(screen.getByRole('option', { name: 'Start here' })).toBeInTheDocument()
    type('zzz')
    expect(screen.getByText('Searching…')).toBeInTheDocument()
    list = items
    rerender(page())
    expect(screen.getByText(/Nothing found for “zzz”/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ask Us' })).toHaveAttribute('href', '/contact')
  })
  it('gives focus back to its button; "/" is left alone while someone types', () => {
    const button = open(true)
    fireEvent.click(screen.getByRole('button', { name: 'Close search' }))
    expect(button).toHaveFocus()
    const field = document.body.appendChild(document.createElement('input'))
    fireEvent.keyDown(field, { key: '/' })
    expect(screen.queryByRole('combobox')).toBeNull()
    field.remove()
  })
})
