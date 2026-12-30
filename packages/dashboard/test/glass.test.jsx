import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fireEvent, render, screen } from '@testing-library/react'
import { AdminModal, AdminRecordTable, AdminSectionCard, TwoPaneDialog } from '../dist/index.js'

const css = readFileSync(resolve('dist/glass.css'), 'utf8').replace(/@media[\s\S]*$/, '')
const pkg = JSON.parse(readFileSync(resolve('package.json'), 'utf8'))

describe('glass.css (lifted from Mkreativity)', () => {
  it('ships as its own stylesheet', () => {
    expect(pkg.exports['./glass.css']).toBe('./dist/glass.css')
  })
  it('reaches the cards and the long-form dialog as the kit draws them', () => {
    document.documentElement.classList.add('admin-theme')
    render(<><AdminSectionCard title="Places">Rows</AdminSectionCard><TwoPaneDialog open title="Edit" sections={[{ id: 'a', label: 'A' }]} active="a" onSelect={() => {}} onClose={() => {}}>Form</TwoPaneDialog></>)
    const selectors = [...css.matchAll(/^(\.admin-theme [^{]+)\{/gm)].map((m) => m[1].trim())
    expect(selectors).toHaveLength(3)
    expect(document.querySelector('[data-section-card]').matches(selectors[0])).toBe(true)
    expect(screen.getByRole('dialog').matches(selectors[1])).toBe(true)
    // With the theme's soft cards, a card is still glass.
    expect(document.querySelector('[data-section-card]').matches(selectors[2])).toBe(true)
    document.documentElement.classList.remove('admin-theme')
  })
  it('leaves cards the soft shadow, and a chosen figure card its ring', () => {
    const card = /\.okjt-panel\[class~="bg-surface"\] \{([^}]*)\}/.exec(css)[1]
    expect(card).toMatch(/box-shadow: var\(--tw-ring-shadow[^;]*var\(--okjt-card-shadow/)
  })
  it('menus and lists that open over the page are solid, cards stay glass', () => {
    const solid = [...css.matchAll(/^(\.admin-theme [^{]+)\{/gm)].map((m) => m[1].trim())[1]
    document.documentElement.classList.add('admin-theme')
    document.body.innerHTML = '<div id="card" class="bg-surface"></div><div id="menu" role="menu" class="bg-surface"></div><div id="list" class="absolute bg-surface"></div>'
    expect(document.getElementById('menu').matches(solid)).toBe(true)
    expect(document.getElementById('list').matches(solid)).toBe(true)
    expect(document.getElementById('card').matches(solid)).toBe(false)
    document.body.innerHTML = ''
    document.documentElement.classList.remove('admin-theme')
  })
  // TenaFi's row details were see-through: the dialog's role is on the layer around the card.
  it('every dialog is solid, a row\'s details included', () => {
    const solid = [...css.matchAll(/^(\.admin-theme [^{]+)\{/gm)].map((m) => m[1].trim())[1]
    document.documentElement.classList.add('admin-theme')
    render(<><AdminRecordTable label="Users" columns={[{ id: 'name', label: 'Name' }]} rows={[{ id: 1, name: 'Akinyi' }]} /><AdminModal isOpen title="Edit" onClose={() => {}}>Form</AdminModal></>)
    fireEvent.click(screen.getByRole('button', { name: /Akinyi/ }))
    const cards = document.querySelectorAll('.okjt-dialog')
    expect(cards).toHaveLength(2)
    cards.forEach((card) => expect(card.matches(solid)).toBe(true))
    document.documentElement.classList.remove('admin-theme')
  })
  it('a long form opened from a card is not held inside its glass', () => {
    render(<AdminSectionCard title="Places"><TwoPaneDialog open title="Edit" sections={[{ id: 'a', label: 'A' }]} active="a" onSelect={() => {}} onClose={() => {}}>Form</TwoPaneDialog></AdminSectionCard>)
    expect(document.querySelector('[data-section-card]').contains(screen.getByRole('dialog'))).toBe(false)
  })
})
