import { act, render, screen } from '@testing-library/react'
import { SidePanelAside } from '../dist/AdminSidePanel.js'

it('a side panel with more than fits can be scrolled with the keyboard', () => {
  const observers = []
  const real = globalThis.ResizeObserver
  globalThis.ResizeObserver = class { constructor(cb) { this.cb = cb; observers.push(this) } observe() {} disconnect() {} }
  try {
    const { unmount } = render(<SidePanelAside panel={{ id: 'facts', title: 'About this expense', content: <p>Paid in cash</p> }} />)
    const body = screen.getByText('Paid in cash').parentElement.parentElement
    expect(body).not.toHaveAttribute('tabindex')
    Object.defineProperty(body, 'scrollHeight', { configurable: true, value: 900 })
    Object.defineProperty(body, 'clientHeight', { configurable: true, value: 400 })
    act(() => observers.forEach((o) => o.cb()))
    expect(screen.getByRole('group', { name: 'About this expense' })).toHaveAttribute('tabindex', '0')
    unmount()
  } finally {
    globalThis.ResizeObserver = real
  }
})
