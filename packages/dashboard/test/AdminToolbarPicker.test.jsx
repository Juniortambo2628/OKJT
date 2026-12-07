import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { AdminFloatingToolbar, AdminPageLayout, AdminToolbarPicker, pickerSummary } from '../dist/index.js'
import { RefreshCw } from 'lucide-react'

// GenAlpha, 7 Dec: "move the team filter dropdown from the hero to the shared floating toolbar,
// so it is accessible and it frees space for information in the main area".

const teams = [{ value: 1, label: 'Team 1 · Protect' }, { value: 2, label: 'Team 2 · Include' }]
const refresh = [{ id: 'refresh', label: 'Refresh', icon: RefreshCw, onClick: () => {} }]

describe('AdminToolbarPicker', () => {
  it('is a labelled select that hands back the chosen value', () => {
    const onChange = vi.fn()
    render(<AdminToolbarPicker label="Team" value={1} options={teams} onChange={onChange} />)
    const select = screen.getByRole('combobox', { name: 'Team' })
    expect(select).toHaveValue('1')
    fireEvent.change(select, { target: { value: '2' } })
    expect(onChange).toHaveBeenCalledWith('2')
  })

  it('takes plain strings as options too', () => {
    render(<AdminToolbarPicker label="Day" value="Sat" options={['Fri', 'Sat']} />)
    expect(screen.getByRole('option', { name: 'Sat' }).selected).toBe(true)
  })

  it('sits first on the floating toolbar, outside the phone-only Tools drawer', () => {
    render(<AdminFloatingToolbar actions={refresh} picker={{ label: 'Team', value: 1, options: teams }}><span>Custom</span></AdminFloatingToolbar>)
    const select = screen.getByRole('combobox', { name: 'Team' })
    expect(select.closest('.sm\\:contents, .hidden')).toBeNull()
    const bar = select.closest('.admin-floating-toolbar')
    expect(bar.firstElementChild.contains(select)).toBe(true)
  })

  it('names the current choice on the button that brings a hidden toolbar back', async () => {
    render(<AdminFloatingToolbar actions={refresh} picker={{ label: 'Team', value: 2, options: teams }} />)
    fireEvent.click(screen.getByTitle('Hide toolbar'))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Show toolbar (Team: Team 2 · Include)' })).toBeInTheDocument())
    expect(pickerSummary({ label: 'Team', value: '9', options: teams })).toBe('')
  })

  it('comes from AdminPageLayout, plain and bold, and alone is enough to show the toolbar', () => {
    const onChange = vi.fn()
    render(<AdminPageLayout hero={<h1>T</h1>} picker={{ label: 'Team', value: 1, options: teams, onChange }}><p>Body</p></AdminPageLayout>)
    fireEvent.change(screen.getByRole('combobox', { name: 'Team' }), { target: { value: '2' } })
    expect(onChange).toHaveBeenCalledWith('2')
  })

  it('works on the bold toolbar', () => {
    render(<AdminPageLayout variant="bold" hero={<h1>T</h1>} toolbar={{ picker: { label: 'Team', value: 1, options: teams } }}><p>Body</p></AdminPageLayout>)
    expect(screen.getByRole('combobox', { name: 'Team' })).toHaveValue('1')
  })

  it('changes nothing on a toolbar without one', () => {
    render(<AdminFloatingToolbar actions={refresh} />)
    expect(document.querySelector('[data-toolbar-picker]')).toBeNull()
    expect(screen.getByTitle('Hide toolbar')).not.toHaveAttribute('aria-label', expect.stringContaining('Team'))
  })
})
