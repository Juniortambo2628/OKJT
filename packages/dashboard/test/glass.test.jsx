import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { render, screen } from '@testing-library/react'
import { AdminSectionCard, TwoPaneDialog } from '../dist/index.js'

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
    expect(selectors).toHaveLength(2)
    expect(document.querySelector('[data-section-card]').matches(selectors[0])).toBe(true)
    expect(screen.getByRole('dialog').matches(selectors[1])).toBe(true)
    document.documentElement.classList.remove('admin-theme')
  })
  it('a long form opened from a card is not held inside its glass', () => {
    render(<AdminSectionCard title="Places"><TwoPaneDialog open title="Edit" sections={[{ id: 'a', label: 'A' }]} active="a" onSelect={() => {}} onClose={() => {}}>Form</TwoPaneDialog></AdminSectionCard>)
    expect(document.querySelector('[data-section-card]').contains(screen.getByRole('dialog'))).toBe(false)
  })
})
