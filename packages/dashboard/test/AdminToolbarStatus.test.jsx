import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { AdminFloatingToolbar, AdminPageLayout } from '../dist/index.js'
import { RefreshCw } from 'lucide-react'

// GenAlpha, 7 Dec: "the workspace area is too small. Move the info blocks (the paused status
// message), the phase information and the timer onto the floating toolbar".

const refresh = [{ id: 'refresh', label: 'Refresh', icon: RefreshCw, onClick: () => {} }]
const teams = [{ value: 1, label: 'Team 1' }]
const clock = <span>Ideas sprint · 14:31</span>

describe('toolbar status', () => {
  it('sits first on the bar, before the picker, and is never in the phone-only Tools drawer', () => {
    render(<AdminFloatingToolbar actions={refresh} status={clock} picker={{ label: 'Team', value: 1, options: teams }}><span>Custom</span></AdminFloatingToolbar>)
    const status = screen.getByText('Ideas sprint · 14:31').closest('[data-toolbar-status]')
    const bar = status.closest('.admin-floating-toolbar')
    expect(bar.firstElementChild).toBe(status)
    expect(status.closest('.sm\\:contents, .hidden')).toBeNull()
    // Phones: its own row at the top of the bar.
    expect(status).toHaveClass('basis-full', 'sm:basis-auto')
  })

  it('names the status, then the picker, on the button that brings a hidden bar back', async () => {
    render(<AdminFloatingToolbar actions={refresh} status={clock} statusLabel="Paused: Ideas sprint" picker={{ label: 'Team', value: 1, options: teams }} />)
    fireEvent.click(screen.getByTitle('Hide toolbar'))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Show toolbar (Paused: Ideas sprint, Team: Team 1)' })).toBeInTheDocument())
  })

  it('shows the bar on its own, and the bold look takes it too', () => {
    const { unmount } = render(<AdminPageLayout status={clock} statusLabel="Ideas sprint"><p>Body</p></AdminPageLayout>)
    expect(document.querySelector('[data-toolbar-status]')).not.toBeNull()
    unmount()
    render(<AdminFloatingToolbar variant="bold" status={clock} actions={refresh} />)
    expect(document.querySelector('[data-toolbar-status]')).not.toBeNull()
  })

  it('changes nothing when it is not given', () => {
    const { container } = render(<AdminFloatingToolbar actions={refresh} />)
    expect(document.querySelector('[data-toolbar-status]')).toBeNull()
    render(<AdminPageLayout><p>Body</p></AdminPageLayout>)
    expect(document.querySelectorAll('.admin-floating-toolbar')).toHaveLength(1)
    expect(container).toBeTruthy()
  })
})
