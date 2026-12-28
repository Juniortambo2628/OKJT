import { useState } from 'react'
import { act, render, screen, fireEvent, within } from '@testing-library/react'
import { AdminRecordTable, columnsThatFit, AdminFloatingToolbar, AdminSummaryCards, useRowSelection } from '../dist/index.js'

const ROWS = [{ id: 1, name: 'Example House', status: 'Chosen', note: 'Good light' }, { id: 2, name: 'Example Beach', status: 'Option', note: '' }]
const COLUMNS = [
  { id: 'name', label: 'place' },
  { id: 'status', label: 'status', phone: true },
  { id: 'note', label: 'your note', detailOnly: true },
]

function Page({ onChoose = () => {} }) {
  const [rows, setRows] = useState(ROWS)
  const pick = useRowSelection(rows, (row) => ({ label: row.name, actions: [{ id: 'choose', label: 'Choose', onClick: () => onChoose(row.id) }] }))
  return (
    <>
      <AdminRecordTable label="Places" columns={COLUMNS} rows={rows} {...pick.table} empty={<p>None yet</p>} />
      <button onClick={() => setRows([])}>Empty it</button>
      <AdminFloatingToolbar actions={[{ id: 'add', label: 'Add a place', onClick() {} }]} selection={pick.selection} />
    </>
  )
}

describe('AdminRecordTable', () => {
  it('shows the columns that matter and keeps the rest for the dialog', () => {
    render(<Page />)
    expect(screen.getByRole('columnheader', { name: 'Place' })).toHaveClass('sticky')
    expect(screen.queryByText('Your Note')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'More about Example House' }))
    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveTextContent('Your NoteGood light')
    expect(dialog).toHaveTextContent('StatusChosen')
  })

  it('picking a row puts its actions on the toolbar in place of the page\'s', () => {
    const onChoose = vi.fn()
    render(<Page onChoose={onChoose} />)
    expect(screen.getByRole('button', { name: 'Add a place' })).toBeInTheDocument()
    const row = screen.getByRole('button', { name: 'Example Beach' })
    fireEvent.click(row)
    expect(row).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByRole('button', { name: 'Add a place' })).toBeNull()
    fireEvent.click(within(screen.getByRole('group', { name: 'Actions for Example Beach' })).getByRole('button', { name: 'Choose' }))
    expect(onChoose).toHaveBeenCalledWith(2)
    fireEvent.click(screen.getByRole('button', { name: 'Clear selection' }))
    expect(screen.getByRole('button', { name: 'Add a place' })).toBeInTheDocument()
  })

  it('opening a row\'s details does not pick it, and a row that goes away is let go', () => {
    render(<Page />)
    fireEvent.click(screen.getByRole('button', { name: 'More about Example House' }))
    expect(screen.queryByRole('group', { name: /Actions for/ })).toBeNull()
    fireEvent.keyDown(document, { key: 'Escape' })
    fireEvent.click(screen.getByRole('button', { name: 'Example House' }))
    fireEvent.click(screen.getByRole('button', { name: 'Empty it' }))
    expect(screen.getByText('None yet')).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: /Actions for/ })).toBeNull()
  })
})

describe('AdminSummaryCards variant="stats"', () => {
  it('on phones breaks a label before it drops a figure to another row', () => {
    const { container } = render(<AdminSummaryCards variant="stats" cards={[{ label: 'Still to sign', value: 3 }]} />)
    expect(container.querySelector('[data-summary=stats] > *')).toHaveClass('basis-[min-content]', 'max-w-max', 'sm:basis-auto', 'sm:max-w-none')
  })
  it('shows figures without cards; one with onClick is a button', () => {
    const onClick = vi.fn()
    const { container } = render(<AdminSummaryCards variant="stats" cards={[{ label: 'Places', value: 3 }, { label: 'Chosen', value: 1, onClick, active: true }]} />)
    expect(container.querySelector('[data-summary=stats]')).toHaveTextContent('3Places1Chosen')
    const button = screen.getByRole('button', { name: /Chosen/ })
    expect(button).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(button)
    expect(onClick).toHaveBeenCalled()
  })
  it('a chosen card has the accent ring, not the hairline', () => {
    render(<AdminSummaryCards cards={[{ label: 'Places', value: 3, onClick() {}, active: true }, { label: 'People', value: 1 }]} />)
    expect(screen.getByRole('button', { name: /Places/ }).className).toMatch(/ring-accent\/50/)
    expect(screen.getByRole('button', { name: /Places/ }).className).not.toMatch(/ring-tone-100/)
  })
  it('no summary card has a shadow', () => {
    const { container } = render(<AdminSummaryCards cards={[{ label: 'Places', value: 3 }]} />)
    expect(container.innerHTML).not.toMatch(/box-shadow|shadow-sm/)
  })
})

// From TFE: at 1280px the fixed columns left the name three letters.
describe('AdminRecordTable dropColumns', () => {
  const wide = [
    { id: 'name', label: 'Name' },
    { id: 'when', label: 'When', width: '10rem' },
    { id: 'status', label: 'Status', width: '9rem', phone: true },
    { id: 'who', label: 'Who' },
    { id: 'note', label: 'Note', detailOnly: true },
  ]
  const ids = (width) => columnsThatFit(wide, width).map((c) => c.id)

  it('keeps every column until it is measured and when there is room', () => {
    expect(ids(null)).toEqual(['name', 'when', 'status', 'who', 'note'])
    expect(ids(41)).toEqual(['name', 'when', 'status', 'who'])
  })
  it('drops the last ones first, the phone ones never', () => {
    expect(ids(40)).toEqual(['name', 'when', 'status'])
    expect(ids(30)).toEqual(['name', 'status'])
    expect(ids(10)).toEqual(['name', 'status'])
  })
  it('measures its card only when asked, and "More" still has every value', () => {
    let tell
    const observe = vi.fn()
    vi.stubGlobal('ResizeObserver', class { constructor(cb) { tell = cb } observe = observe; disconnect() {} })
    const rows = [{ id: 1, name: 'A', when: 'Today', status: 'New', who: 'Amina' }]
    const { unmount } = render(<AdminRecordTable label="T" rows={rows} columns={wide} />)
    expect(observe).not.toHaveBeenCalled()
    unmount()
    render(<AdminRecordTable label="T" rows={rows} columns={wide} dropColumns />)
    act(() => tell([{ contentRect: { width: 480 } }]))
    expect(screen.queryByRole('columnheader', { name: 'Who' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'More about A' }))
    expect(screen.getByRole('dialog')).toHaveTextContent('WhoAmina')
    vi.unstubAllGlobals()
  })
})
