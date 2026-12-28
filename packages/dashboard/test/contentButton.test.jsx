import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AdminPageHero, AdminPageLayout } from '../dist/index.js'

// From TFE: on a phone, picking a section opened the panel's content (a live
// preview) in a sheet over the very section that was picked.
const small = (matches) => vi.stubGlobal('matchMedia', () => ({ matches, addEventListener() {}, removeEventListener() {} }))
afterEach(() => vi.unstubAllGlobals())

const items = [{ id: 'a', label: 'Section A' }, { id: 'b', label: 'Section B' }]
function page(variant, extra = {}, layout = {}) {
  const onChange = vi.fn()
  render(
    <MemoryRouter>
      <AdminPageLayout variant={variant} hero={<AdminPageHero title="Page" />} panel={{ title: 'Sections', items, activeId: 'a', onChange, content: <p>Live preview</p>, ...extra }} {...layout}><p>Body</p></AdminPageLayout>
    </MemoryRouter>,
  )
  return onChange
}
const chip = () => screen.getAllByRole('button', { name: 'Section B' }).find((b) => b.closest('[role=navigation]'))
const contentButton = { label: 'Preview' }

describe.each(['plain', 'bold'])('panel.contentButton (%s)', (variant) => {
  it('without it a picked chip opens the sheet, as before', () => {
    small(true)
    page(variant)
    fireEvent.click(chip())
    expect(screen.getByRole('dialog')).toHaveTextContent('Live preview')
  })

  it('with it a chip only picks, and the toolbar has the button', async () => {
    small(true)
    const onChange = page(variant, { contentButton })
    fireEvent.click(chip())
    expect(onChange).toHaveBeenCalledWith('b')
    expect(screen.queryByRole('dialog')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Preview' }))
    expect(screen.getByRole('dialog', { name: 'Preview' })).toHaveTextContent('Live preview')
    fireEvent.click(screen.getByRole('button', { name: 'Close panel' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('on a wide screen the panel shows its content and there is no button', () => {
    small(false)
    page(variant, { contentButton })
    expect(screen.queryByRole('button', { name: 'Preview' })).toBeNull()
    expect(screen.getByText('Live preview')).toBeInTheDocument()
  })
})
