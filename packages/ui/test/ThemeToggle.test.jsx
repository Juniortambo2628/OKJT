import { render, screen, fireEvent, act } from '@testing-library/react'
import { ThemeToggle, useColorMode, setColorMode, COLOR_MODE_KEY } from '../dist/index.js'

const root = document.documentElement

function systemDark(dark) {
  const listeners = new Set()
  const media = {
    matches: dark,
    addEventListener: (_, fn) => listeners.add(fn),
    removeEventListener: (_, fn) => listeners.delete(fn),
  }
  window.matchMedia = () => media
  return { set: (value) => { media.matches = value; listeners.forEach((fn) => fn()) } }
}

function Shown() {
  const { mode, choice } = useColorMode()
  return <output>{mode}/{choice ?? 'none'}</output>
}

afterEach(() => {
  root.removeAttribute('data-theme')
  root.style.removeProperty('--okjt-color-mode')
  localStorage.clear()
  delete window.matchMedia
})

describe('ThemeToggle', () => {
  it('follows the device until the visitor chooses, then remembers the choice', () => {
    const device = systemDark(true)
    render(<><ThemeToggle /><Shown /></>)
    expect(screen.getByRole('status')).toHaveTextContent('dark/none')
    const button = screen.getByRole('button', { name: 'Switch to light mode' })

    fireEvent.click(button)
    expect(root).toHaveAttribute('data-theme', 'light')
    expect(localStorage.getItem(COLOR_MODE_KEY)).toBe('light')
    expect(screen.getByRole('status')).toHaveTextContent('light/light')
    expect(screen.getByRole('button', { name: 'Switch to dark mode' })).toBeInTheDocument()

    // The device changing doesn't undo the visitor's choice.
    act(() => device.set(false))
    act(() => device.set(true))
    expect(screen.getByRole('status')).toHaveTextContent('light/light')
  })

  it("reads the mode from the theme's CSS when it has one", () => {
    systemDark(true)
    root.style.setProperty('--okjt-color-mode', 'light') // e.g. followSystem: false
    render(<ThemeToggle />)
    expect(screen.getByRole('button', { name: 'Switch to dark mode' })).toBeInTheDocument()
  })

  it('keeps every toggle on the page in step, and forgets the choice with null', () => {
    systemDark(false)
    render(<><ThemeToggle data-testid="a" /><ThemeToggle data-testid="b" labels={{ light: 'Light', dark: 'Dark' }} /></>)
    fireEvent.click(screen.getByTestId('a'))
    expect(screen.getByTestId('b')).toHaveAccessibleName('Light')
    act(() => setColorMode(null))
    expect(root).not.toHaveAttribute('data-theme')
    expect(localStorage.getItem(COLOR_MODE_KEY)).toBeNull()
    expect(screen.getByTestId('b')).toHaveAccessibleName('Dark')
  })

  it('follows a choice made in another tab', () => {
    systemDark(false)
    render(<Shown />)
    act(() => { window.dispatchEvent(new StorageEvent('storage', { key: COLOR_MODE_KEY, newValue: 'dark' })) })
    expect(screen.getByRole('status')).toHaveTextContent('dark/dark')
  })

  it('takes classes and other button props', () => {
    systemDark(false)
    render(<ThemeToggle className="my-toggle" iconClassName="h-4 w-4" id="mode" />)
    const button = screen.getByRole('button')
    expect(button).toHaveClass('my-toggle')
    expect(button).toHaveAttribute('id', 'mode')
    expect(button.querySelector('svg')).toHaveClass('h-4', 'w-4')
  })
})
