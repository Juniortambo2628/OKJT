import { render, screen } from '@testing-library/react'
import { Badge } from '../dist/index.js'

describe('Badge', () => {
  it('says the status in Title Case, with a hidden coloured line', () => {
    render(<Badge tone="ok">all clear</Badge>)
    const badge = screen.getByText('All Clear')
    expect(badge).toHaveAttribute('data-tone', 'ok')
    expect(badge.querySelector('[aria-hidden]').style.background).toContain('--color-positive')
  })
  it('can leave the line out', () => {
    render(<Badge mark={false}>tag</Badge>)
    expect(screen.getByText('Tag').querySelector('[aria-hidden]')).toBeNull()
  })
})
