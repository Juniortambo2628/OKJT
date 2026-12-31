import { useState } from 'react'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { AdminSectionCard, FormGrid, FormSections } from '../dist/index.js'

// Kevin, 31 December 2026: "better section forms in card to prevent the information overflowing … perhaps use tabs for longer forms".

const field = (name, props) => <label key={name}>{name}<input name={name} {...props} /></label>
const sections = [
  { id: 'what', label: 'The details', fields: ['title'], content: <FormGrid>{field('title', { required: true })}</FormGrid> },
  { id: 'when', label: 'Dates', fields: ['start'], content: <FormGrid>{field('start', { required: true })}</FormGrid> },
  { id: 'pay', label: 'Payment', fields: ['amount'], render: () => field('amount') },
]
const part = (id) => document.querySelector(`[data-form-part="${id}"]`)
const showing = () => ['what', 'when', 'pay'].filter((id) => !part(id).hidden)

describe('FormSections', () => {
  it('shows every part, each under its name, while they fit', () => {
    render(<FormSections sections={sections} />)
    expect(showing()).toEqual(['what', 'when', 'pay'])
    expect(screen.queryByRole('radiogroup')).toBeNull()
    expect(screen.getByRole('group', { name: 'The Details' })).toBeInTheDocument()
  })

  it('shows one part at a time when they are more than the card has room for, and all again when they fit', () => {
    let room = 300
    const height = vi.spyOn(Element.prototype, 'clientHeight', 'get').mockImplementation(() => room)
    const content = vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockImplementation(function h() {
      return [...this.querySelectorAll('[data-form-part]')].filter((el) => !el.hidden).length * 200
    })
    const { unmount } = render(<div style={{ overflowY: 'auto' }}><FormSections sections={sections} /></div>)
    expect(showing()).toEqual(['what'])
    room = 700
    act(() => { window.dispatchEvent(new Event('resize')) })
    expect(showing()).toEqual(['what', 'when', 'pay'])
    unmount(); height.mockRestore(); content.mockRestore()
  })

  it('puts its switch in the header of the card it is in', () => {
    render(<AdminSectionCard title="Milestone" actions={<button type="button">Help</button>}><form><FormSections tabs="always" sections={sections} /></form></AdminSectionCard>)
    const group = screen.getByRole('radiogroup', { name: 'Parts of the form' })
    expect(within(screen.getByRole('region', { name: 'Milestone' })).queryByRole('radiogroup')).toBeNull()
    fireEvent.click(within(group).getByRole('radio', { name: 'Dates' }))
    expect(showing()).toEqual(['when'])
    fireEvent.click(screen.getByRole('button', { name: 'Next: Payment' }))
    expect(showing()).toEqual(['pay'])
    expect(screen.queryByRole('button', { name: /^Next/ })).toBeNull()
  })

  it('keeps and sends what was typed in a part that is not showing', () => {
    render(<form data-testid="form"><FormSections tabs="always" sections={sections} /></form>)
    fireEvent.change(screen.getByLabelText('title'), { target: { value: 'Roof' } })
    fireEvent.click(screen.getByRole('radio', { name: 'Payment' }))
    expect(new FormData(screen.getByTestId('form')).get('title')).toBe('Roof')
  })

  it('brings forward the part with a field that stops the form being sent', async () => {
    render(<form data-testid="form"><FormSections tabs="always" sections={sections} /></form>)
    fireEvent.change(screen.getByLabelText('title'), { target: { value: 'Roof' } })
    act(() => { screen.getByTestId('form').reportValidity() })
    expect(showing()).toEqual(['when'])
  })

  it('brings forward the part the server found something wrong in, and marks it', async () => {
    function Form() {
      const [errors, setErrors] = useState({})
      return <><FormSections tabs="always" sections={sections} errors={errors} /><button type="button" onClick={() => setErrors({ amount: 'Too much' })}>Save</button></>
    }
    render(<Form />)
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(showing()).toEqual(['pay']))
    expect(screen.getByRole('radio', { name: 'Payment, has something to fix' })).toBeInTheDocument()
  })
})
