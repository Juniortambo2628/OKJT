import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { TwoPaneDialog, TwoPaneForm, FieldError, AdminInput } from '../dist/index.js'

const sections = [
  {
    id: 'who', label: 'Who', fields: ['name'],
    render: ({ field, error }) => (<><AdminInput label="Name" {...field('name')} /><FieldError message={error('name')} /></>),
    summary: (v) => [['Name', v.name]],
  },
  { id: 'notes', label: 'Notes', fields: ['notes'], render: ({ field }) => <AdminInput label="Notes" {...field('notes')} />, summary: (v) => [['Notes', v.notes]] },
]
const form = (props = {}) => (
  <TwoPaneForm open title="Add" sections={sections} initial={{ name: '', notes: '' }} onClose={vi.fn()} onSubmit={vi.fn(() => Promise.resolve())}
    validate={(v) => ({ name: v.name ? null : 'Add a name' })} {...props} />
)

describe('TwoPaneForm', () => {
  beforeEach(() => localStorage.clear())

  it('checks a field when it loses focus and lists what is missing before saving', async () => {
    const onSubmit = vi.fn(() => Promise.resolve())
    render(form({ onSubmit }))
    expect(screen.queryByText('Add a name')).not.toBeInTheDocument()
    fireEvent.blur(screen.getByLabelText('Name'))
    expect(screen.getByText('Add a name')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(screen.getByRole('heading', { name: 'Who' })).toBeInTheDocument() // the Check details summary
    expect(screen.getByRole('button', { name: 'Add a name' })).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Add a name' }))
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Akinyi' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ name: 'Akinyi', notes: '' }))
  })

  it('keeps a draft of a new entry until it is saved', async () => {
    const { unmount } = render(form({ draftKey: 'test-new' }))
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Joy' } })
    unmount()

    const onSubmit = vi.fn(() => Promise.resolve())
    render(form({ draftKey: 'test-new', onSubmit }))
    expect(screen.getByLabelText('Name')).toHaveValue('Joy')
    expect(screen.getByText('We kept what you’d typed last time.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(onSubmit).toHaveBeenCalled())
    expect(localStorage.getItem('draft:test-new')).toBeNull()
  })
})

describe('TwoPaneDialog', () => {
  it('goes through its parts with back and next, which a dialog with one part does not have', () => {
    const onSelect = vi.fn()
    const parts = [{ id: 'a', label: 'Who it is' }, { id: 'b', label: 'Fees', done: true }]
    const { rerender } = render(<TwoPaneDialog open title="Add" sections={parts} active="a" onSelect={onSelect} onClose={() => {}}>Form</TwoPaneDialog>)
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()
    expect(screen.getByRole('button', { name: /Who it is/ })).toHaveAttribute('aria-current', 'step')
    expect(screen.getByRole('button', { name: /Fees ?\(done\)/ })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(onSelect).toHaveBeenCalledWith('b')
    rerender(<TwoPaneDialog open title="Add" sections={parts.slice(0, 1)} active="a" onSelect={onSelect} onClose={() => {}}>Form</TwoPaneDialog>)
    expect(screen.queryByRole('button', { name: 'Next' })).toBeNull()
    expect(screen.queryByRole('navigation')).toBeNull()
  })

  it('marks a part with something to fix in words that phones show too', () => {
    const parts = [{ id: 'a', label: 'Who', hint: 'Name and phone' }, { id: 'b', label: 'Fees', done: true, wrong: true, hint: 'Pay' }, { id: 'c', label: 'Release', wrong: 'Needs a look' }]
    render(<TwoPaneDialog open title="Add" sections={parts} active="a" onSelect={() => {}} onClose={() => {}}>Form</TwoPaneDialog>)
    expect(screen.getByRole('button', { name: /^Fees ?Something to fix$/ })).toBeInTheDocument() // not "done", not its hint
    expect(screen.getByText('Something to fix').className).not.toMatch(/hidden/)
    expect(screen.getByText('Needs a look')).toBeInTheDocument()
    expect(screen.getByText('Name and phone')).toBeInTheDocument()
  })

  it('has no page landmarks of its own: it is drawn on the body', () => {
    render(<TwoPaneDialog open title="Add" sections={[{ id: 'a', label: 'Who' }]} active="a" onSelect={() => {}} onClose={() => {}} footer={<button type="button">Save</button>}>Form</TwoPaneDialog>)
    expect(screen.queryByRole('banner')).toBeNull()
    expect(screen.queryByRole('contentinfo')).toBeNull()
  })

  it('keeps Tab inside, and leaves a box opened over it its own', () => {
    render(<>
      <button type="button">Behind</button>
      <TwoPaneDialog open title="Add" sections={[{ id: 'a', label: 'Who' }]} active="a" onSelect={() => {}} onClose={() => {}} footer={<button type="button">Save</button>}><input aria-label="Name" /></TwoPaneDialog>
      <div role="alertdialog" aria-modal="true"><button type="button">Delete</button></div>
    </>)
    const tab = (shiftKey = false) => fireEvent.keyDown(document.activeElement, { key: 'Tab', shiftKey })
    tab(true) // from the dialog itself, as it opens
    expect(screen.getByRole('button', { name: 'Save' })).toHaveFocus()
    tab()
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus()
    tab(true)
    expect(screen.getByRole('button', { name: 'Save' })).toHaveFocus()
    screen.getByRole('button', { name: 'Delete' }).focus()
    expect(tab()).toBe(true) // left to the browser
    expect(screen.getByRole('button', { name: 'Delete' })).toHaveFocus()
  })

  const dialog = (onClose) => (
    <TwoPaneDialog open title="Add" sections={[{ id: 'a', label: 'Who' }]} active="a" onSelect={() => {}} onClose={onClose}><input aria-label="Name" /></TwoPaneDialog>
  )
  it('stays open when Escape closes a box opened over it', () => {
    const onClose = vi.fn()
    render(<>{dialog(onClose)}<div role="alertdialog"><button type="button">Delete</button></div></>)
    screen.getByRole('button', { name: 'Delete' }).focus()
    fireEvent.keyDown(document.activeElement, { key: 'Escape' })
    expect(onClose).not.toHaveBeenCalled()
  })
  it('leaves the focus in the field when the page passes a new onClose', () => {
    const latest = vi.fn()
    const { rerender } = render(dialog(() => {}))
    screen.getByLabelText('Name').focus()
    rerender(dialog(latest))
    expect(screen.getByLabelText('Name')).toHaveFocus()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(latest).toHaveBeenCalledTimes(1)
  })
})
